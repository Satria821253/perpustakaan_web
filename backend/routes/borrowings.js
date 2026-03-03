const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware } = require('../middleware/auth');

// ============================================
// VALIDASI PEMINJAMAN
// ============================================
const validateBorrow = async (userId) => {
  try {
    // 1. Cek status anggota
    const [anggota] = await db.query(
      'SELECT a.id, a.status FROM anggota a WHERE a.user_id = ?',
      [userId]
    );
    if (!anggota[0] || anggota[0].status !== 'active') {
      return { allowed: false, reason: 'Akun tidak aktif atau tidak ditemukan' };
    }

    const anggota_id = anggota[0].id;

    // 2. Cek jumlah buku aktif (max 3)
    const [activeBorrows] = await db.query(
      'SELECT COUNT(*) as total FROM borrowings WHERE anggota_id = ? AND status = "dipinjam"',
      [anggota_id]
    );
    if (activeBorrows[0].total >= 3) {
      return { allowed: false, reason: 'Maksimal 3 buku bersamaan. Kembalikan buku terlebih dahulu.' };
    }

    // 3. Cek buku terlambat
    const [overdue] = await db.query(
      'SELECT COUNT(*) as total FROM borrowings WHERE anggota_id = ? AND status = "terlambat"',
      [anggota_id]
    );
    if (overdue[0].total > 0) {
      return { allowed: false, reason: 'Ada buku terlambat. Kembalikan buku terlebih dahulu.' };
    }

    // 4. Cek denda belum lunas
    const [unpaidFines] = await db.query(
      'SELECT COUNT(*) as total FROM borrowings WHERE anggota_id = ? AND denda > 0 AND denda_dibayar = FALSE',
      [anggota_id]
    );
    if (unpaidFines[0].total > 0) {
      return { allowed: false, reason: 'Ada denda belum lunas. Bayar denda terlebih dahulu.' };
    }

    return { allowed: true, anggota_id };
  } catch (error) {
    console.error('Validation error:', error);
    return { allowed: false, reason: 'Terjadi kesalahan sistem' };
  }
};

// ============================================
// PINJAM OFFLINE (Petugas)
// ============================================
router.post('/borrow-offline', authMiddleware, async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    const { user_id, book_id } = req.body;
    const petugas_id = req.user.id;

    // Validasi role petugas
    if (req.user.role !== 'petugas' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Hanya petugas yang bisa memproses peminjaman offline' });
    }

    // Validasi input
    if (!user_id || !book_id) {
      return res.status(400).json({ error: 'user_id dan book_id harus diisi' });
    }

    // Validasi peminjaman
    const validation = await validateBorrow(user_id);
    if (!validation.allowed) {
      return res.status(400).json({ error: validation.reason });
    }

    const anggota_id = validation.anggota_id;

    // Cek stok buku
    const [book] = await db.query('SELECT stok, judul FROM books WHERE id = ?', [book_id]);
    if (!book[0] || book[0].stok <= 0) {
      return res.status(400).json({ error: 'Buku tidak tersedia atau stok habis' });
    }

    await connection.beginTransaction();

    // Get durasi pinjam dari settings
    const [settings] = await connection.query(
      'SELECT setting_value FROM settings WHERE setting_key = "durasi_pinjam_default"'
    );
    const durasi = parseInt(settings[0]?.setting_value || 7);

    // Insert peminjaman
    const [result] = await connection.query(
      `INSERT INTO borrowings 
       (anggota_id, book_id, tanggal_pinjam, tanggal_kembali, durasi_pinjam, status, kanal, petugas_id) 
       VALUES (?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL ? DAY), ?, 'dipinjam', 'offline', ?)`,
      [anggota_id, book_id, durasi, durasi, petugas_id]
    );

    const borrowing_id = result.insertId;

    // Update stok buku
    await connection.query('UPDATE books SET stok = stok - 1, total_dipinjam = total_dipinjam + 1 WHERE id = ?', [book_id]);

    // Insert timeline
    await connection.query(
      'INSERT INTO borrowing_timeline (borrowing_id, activity, description) VALUES (?, "dipinjam", "Peminjaman offline oleh petugas")',
      [borrowing_id]
    );

    // Insert notifikasi
    await connection.query(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, "info")',
      [user_id, 'Peminjaman Berhasil', `Buku "${book[0].judul}" berhasil dipinjam. Kembalikan sebelum ${durasi} hari.`]
    );

    await connection.commit();

    res.json({
      message: 'Peminjaman berhasil',
      borrowing_id,
      tanggal_kembali: `${durasi} hari dari sekarang`
    });

  } catch (error) {
    await connection.rollback();
    console.error('Borrow offline error:', error);
    res.status(500).json({ error: 'Gagal memproses peminjaman' });
  } finally {
    connection.release();
  }
});

// ============================================
// PINJAM ONLINE (Mobile)
// ============================================
router.post('/borrow-online', authMiddleware, async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    const { book_id } = req.body;
    const user_id = req.user.id;

    // Validasi role anggota
    if (req.user.role !== 'anggota') {
      return res.status(403).json({ error: 'Hanya anggota yang bisa pinjam online' });
    }

    // Validasi input
    if (!book_id) {
      return res.status(400).json({ error: 'book_id harus diisi' });
    }

    // Validasi peminjaman
    const validation = await validateBorrow(user_id);
    if (!validation.allowed) {
      return res.status(400).json({ error: validation.reason });
    }

    const anggota_id = validation.anggota_id;

    // Cek stok buku
    const [book] = await db.query('SELECT stok, judul FROM books WHERE id = ?', [book_id]);
    if (!book[0] || book[0].stok <= 0) {
      return res.status(400).json({ error: 'Buku tidak tersedia atau stok habis' });
    }

    await connection.beginTransaction();

    // Get durasi pinjam dari settings
    const [settings] = await connection.query(
      'SELECT setting_value FROM settings WHERE setting_key = "durasi_pinjam_default"'
    );
    const durasi = parseInt(settings[0]?.setting_value || 7);

    // Insert peminjaman
    const [result] = await connection.query(
      `INSERT INTO borrowings 
       (anggota_id, book_id, tanggal_pinjam, tanggal_kembali, durasi_pinjam, status, kanal) 
       VALUES (?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL ? DAY), ?, 'dipinjam', 'online')`,
      [anggota_id, book_id, durasi, durasi]
    );

    const borrowing_id = result.insertId;

    // Update stok buku
    await connection.query('UPDATE books SET stok = stok - 1, total_dipinjam = total_dipinjam + 1 WHERE id = ?', [book_id]);

    // Insert timeline
    await connection.query(
      'INSERT INTO borrowing_timeline (borrowing_id, activity, description) VALUES (?, "dipinjam", "Peminjaman online via mobile app")',
      [borrowing_id]
    );

    // Insert notifikasi
    await connection.query(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, "info")',
      [user_id, 'Peminjaman Berhasil', `Buku "${book[0].judul}" berhasil dipinjam. Kembalikan sebelum ${durasi} hari.`]
    );

    // Add points
    const [pointSettings] = await connection.query(
      'SELECT setting_value FROM settings WHERE setting_key = "point_pinjam_buku"'
    );
    const points = parseInt(pointSettings[0]?.setting_value || 2);
    
    await connection.query('UPDATE anggota SET points = points + ? WHERE user_id = ?', [points, user_id]);
    await connection.query(
      'INSERT INTO point_history (user_id, points, activity, description) VALUES (?, ?, "Pinjam Buku", ?)',
      [user_id, points, `Meminjam buku "${book[0].judul}"`]
    );

    await connection.commit();

    res.json({
      message: 'Peminjaman berhasil',
      borrowing_id,
      tanggal_kembali: `${durasi} hari dari sekarang`,
      points_earned: points
    });

  } catch (error) {
    await connection.rollback();
    console.error('Borrow online error:', error);
    res.status(500).json({ error: 'Gagal memproses peminjaman' });
  } finally {
    connection.release();
  }
});

// ============================================
// GET LIST PEMINJAMAN
// ============================================
router.get('/borrowings', authMiddleware, async (req, res) => {
  try {
    const { status, kanal, user_id, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT b.*, 
             u.nama as user_nama, a.nomor_anggota,
             bk.judul as book_judul, bk.cover_image,
             p.nama as petugas_nama,
             DATEDIFF(b.tanggal_kembali, CURDATE()) as hari_tersisa
      FROM borrowings b
      INNER JOIN anggota a ON b.anggota_id = a.id
      INNER JOIN users u ON a.user_id = u.id
      INNER JOIN books bk ON b.book_id = bk.id
      LEFT JOIN users p ON b.petugas_id = p.id
      WHERE 1=1
    `;

    const params = [];

    if (status) {
      query += ' AND b.status = ?';
      params.push(status);
    }

    if (kanal) {
      query += ' AND b.kanal = ?';
      params.push(kanal);
    }

    if (user_id) {
      query += ' AND a.user_id = ?';
      params.push(user_id);
    }

    // Filter by role
    if (req.user.role === 'anggota') {
      query += ' AND u.id = ?';
      params.push(req.user.id);
    }

    query += ' ORDER BY b.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [borrowings] = await db.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM borrowings b INNER JOIN anggota a ON b.anggota_id = a.id WHERE 1=1';
    const countParams = [];

    if (status) {
      countQuery += ' AND b.status = ?';
      countParams.push(status);
    }
    if (kanal) {
      countQuery += ' AND b.kanal = ?';
      countParams.push(kanal);
    }
    if (user_id) {
      countQuery += ' AND a.user_id = ?';
      countParams.push(user_id);
    }
    if (req.user.role === 'anggota') {
      countQuery += ' AND a.user_id = ?';
      countParams.push(req.user.id);
    }

    const [countResult] = await db.query(countQuery, countParams);

    res.json({
      borrowings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult[0].total,
        totalPages: Math.ceil(countResult[0].total / limit)
      }
    });

  } catch (error) {
    console.error('Get borrowings error:', error);
    res.status(500).json({ error: 'Gagal mengambil data peminjaman' });
  }
});

// ============================================
// GET DETAIL PEMINJAMAN
// ============================================
router.get('/borrowings/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const [borrowing] = await db.query(
      `SELECT b.*, 
              u.nama as user_nama, a.nomor_anggota, u.email, a.no_telepon,
              bk.judul as book_judul, bk.cover_image, bk.pengarang,
              p.nama as petugas_nama,
              DATEDIFF(b.tanggal_kembali, CURDATE()) as hari_tersisa
       FROM borrowings b
       INNER JOIN anggota a ON b.anggota_id = a.id
       INNER JOIN users u ON a.user_id = u.id
       INNER JOIN books bk ON b.book_id = bk.id
       LEFT JOIN users p ON b.petugas_id = p.id
       WHERE b.id = ?`,
      [id]
    );

    if (!borrowing[0]) {
      return res.status(404).json({ error: 'Peminjaman tidak ditemukan' });
    }

    // Check authorization
    const [anggotaCheck] = await db.query('SELECT user_id FROM anggota WHERE id = ?', [borrowing[0].anggota_id]);
    if (req.user.role === 'anggota' && anggotaCheck[0].user_id !== req.user.id) {
      return res.status(403).json({ error: 'Tidak memiliki akses' });
    }

    // Get timeline
    const [timeline] = await db.query(
      'SELECT * FROM borrowing_timeline WHERE borrowing_id = ? ORDER BY created_at DESC',
      [id]
    );

    res.json({
      borrowing: borrowing[0],
      timeline
    });

  } catch (error) {
    console.error('Get borrowing detail error:', error);
    res.status(500).json({ error: 'Gagal mengambil detail peminjaman' });
  }
});

module.exports = router;
