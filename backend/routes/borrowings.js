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
    const durasi = parseInt(settings[0]?.setting_value || 14);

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
// PINJAM ONLINE (Mobile) - DEPRECATED
// Gunakan /reserve-book untuk peminjaman online
// ============================================
router.post('/borrow-online', authMiddleware, async (req, res) => {
  // Redirect ke reservasi untuk peminjaman online yang benar
  return res.status(400).json({ 
    error: 'Peminjaman online langsung tidak diperbolehkan. Gunakan fitur reservasi.',
    info: 'Silakan gunakan endpoint /reserve-book untuk reservasi buku, lalu ambil di perpustakaan dengan kode yang diberikan.',
    correct_endpoint: '/api/borrowings/reserve-book'
  });
});

// ============================================
// GET LIST RESERVASI (Anggota & Petugas)
// ============================================
/**
 * @swagger
 * /api/borrowings/reservations:
 *   get:
 *     summary: 📱 Mobile - Get List Reservasi
 *     description: Anggota melihat daftar reservasi (kode BRW) yang pernah dibuat
 *     tags: [Mobile - Borrowings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, confirmed, expired, cancelled]
 *         description: Filter by status
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: List reservasi berhasil diambil
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 reservations:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       code:
 *                         type: string
 *                       book_judul:
 *                         type: string
 *                       status:
 *                         type: string
 *                       expires_at:
 *                         type: string
 *                       created_at:
 *                         type: string
 *                 pagination:
 *                   type: object
 *       401:
 *         description: Token tidak valid
 */
router.get('/reservations', authMiddleware, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT rc.*, 
             u.nama as user_nama, u.photo_profile, a.nomor_anggota,
             bk.judul as book_judul, bk.cover_image,
             DATE_FORMAT(rc.created_at, '%Y-%m-%d %H:%i:%s') as created_at_formatted,
             DATE_FORMAT(rc.expires_at, '%Y-%m-%d %H:%i:%s') as expires_at_formatted
      FROM reservation_codes rc
      INNER JOIN users u ON rc.user_id = u.id
      INNER JOIN anggota a ON u.id = a.user_id
      INNER JOIN books bk ON rc.book_id = bk.id
      WHERE 1=1
    `;

    const params = [];

    if (status) {
      query += ' AND rc.status = ?';
      params.push(status);
    }

    // Filter by role
    if (req.user.role === 'anggota') {
      query += ' AND rc.user_id = ?';
      params.push(req.user.id);
    }

    query += ' ORDER BY rc.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [reservations] = await db.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM reservation_codes rc WHERE 1=1';
    const countParams = [];

    if (status) {
      countQuery += ' AND rc.status = ?';
      countParams.push(status);
    }
    if (req.user.role === 'anggota') {
      countQuery += ' AND rc.user_id = ?';
      countParams.push(req.user.id);
    }

    const [countResult] = await db.query(countQuery, countParams);

    res.json({
      reservations,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult[0].total,
        totalPages: Math.ceil(countResult[0].total / limit)
      }
    });

  } catch (error) {
    console.error('Get reservations error:', error);
    res.status(500).json({ error: 'Gagal mengambil data reservasi' });
  }
});

// ============================================
// CANCEL RESERVASI (Anggota)
// ============================================
router.post('/cancel-reservation/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    // Get reservasi data
    const [reservation] = await db.query(
      'SELECT * FROM reservation_codes WHERE id = ?',
      [id]
    );

    if (!reservation[0]) {
      return res.status(404).json({ error: 'Reservasi tidak ditemukan' });
    }

    const r = reservation[0];

    // Validasi ownership
    if (req.user.role === 'anggota' && r.user_id !== user_id) {
      return res.status(403).json({ error: 'Tidak memiliki akses' });
    }

    // Validasi status
    if (r.status !== 'active') {
      return res.status(400).json({ error: 'Reservasi tidak bisa dibatalkan' });
    }

    // Update status
    await db.query(
      'UPDATE reservation_codes SET status = "cancelled" WHERE id = ?',
      [id]
    );

    res.json({ message: 'Reservasi berhasil dibatalkan' });

  } catch (error) {
    console.error('Cancel reservation error:', error);
    res.status(500).json({ error: 'Gagal membatalkan reservasi' });
  }
});

// ============================================
// GET LIST PEMINJAMAN
// ============================================
/**
 * @swagger
 * /api/borrowings/borrowings:
 *   get:
 *     summary: 📱 Mobile - Get List Peminjaman
 *     description: Anggota melihat riwayat peminjaman (aktif & selesai)
 *     tags: [Mobile - Borrowings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [dipinjam, dikembalikan, terlambat]
 *         description: Filter by status
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: List peminjaman berhasil diambil
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 borrowings:
 *                   type: array
 *                   items:
 *                     type: object
 *                 pagination:
 *                   type: object
 *       401:
 *         description: Token tidak valid
 */
router.get('/borrowings', authMiddleware, async (req, res) => {
  try {
    const { status, kanal, user_id, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT b.*, 
             u.nama as user_nama, u.photo_profile, a.nomor_anggota,
             bk.judul as book_judul, bk.cover_image, bk.rating, bk.total_rating, bk.total_dipinjam as book_total_dipinjam,
             p.nama as petugas_nama,
             DATE_FORMAT(b.tanggal_pinjam, '%Y-%m-%d %H:%i:%s') as tanggal_pinjam_formatted,
             DATE_FORMAT(b.tanggal_kembali, '%Y-%m-%d') as tanggal_kembali_formatted,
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
              bk.judul as book_judul, bk.cover_image, bk.pengarang, bk.rating, bk.total_rating, bk.total_dipinjam as book_total_dipinjam,
              p.nama as petugas_nama,
              DATE_FORMAT(b.tanggal_pinjam, '%Y-%m-%d %H:%i:%s') as tanggal_pinjam_formatted,
              DATE_FORMAT(b.tanggal_kembali, '%Y-%m-%d') as tanggal_kembali_formatted,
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

// ============================================
// KEMBALIKAN OFFLINE (Petugas)
// ============================================
router.post('/return-offline', authMiddleware, async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    const { borrowing_id, kondisi_buku } = req.body;
    const petugas_id = req.user.id;

    // Validasi role petugas
    if (req.user.role !== 'petugas' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Hanya petugas yang bisa memproses pengembalian offline' });
    }

    // Validasi input
    if (!borrowing_id) {
      return res.status(400).json({ error: 'borrowing_id harus diisi' });
    }

    // Get borrowing data
    const [borrowing] = await db.query(
      'SELECT * FROM borrowings WHERE id = ? AND status = "dipinjam"',
      [borrowing_id]
    );

    if (!borrowing[0]) {
      return res.status(404).json({ error: 'Peminjaman tidak ditemukan atau sudah dikembalikan' });
    }

    const b = borrowing[0];
    await connection.beginTransaction();

    // Hitung denda keterlambatan menggunakan DATEDIFF (lebih akurat)
    const [dendaCalc] = await connection.query(
      'SELECT GREATEST(0, DATEDIFF(CURDATE(), ?)) as days_late',
      [b.tanggal_kembali]
    );
    const daysLate = dendaCalc[0].days_late;
    
    const [dendaSettings] = await connection.query(
      'SELECT setting_value FROM settings WHERE setting_key = "denda_per_hari"'
    );
    const dendaPerHari = parseInt(dendaSettings[0]?.setting_value || 5000);
    const totalDenda = daysLate * dendaPerHari;

    // Update borrowing
    await connection.query(
      `UPDATE borrowings SET 
       status = "dikembalikan",
       tanggal_dikembalikan = CURDATE(),
       kondisi_buku = ?,
       denda = ?,
       petugas_id = ?
       WHERE id = ?`,
      [kondisi_buku || 'baik', totalDenda, petugas_id, borrowing_id]
    );

    // Update stok buku dan kurangi total_dipinjam
    await connection.query(
      'UPDATE books SET stok = stok + 1, total_dipinjam = total_dipinjam - 1 WHERE id = ?',
      [b.book_id]
    );

    // Insert timeline
    await connection.query(
      'INSERT INTO borrowing_timeline (borrowing_id, activity, description) VALUES (?, "dikembalikan", "Pengembalian offline oleh petugas")',
      [borrowing_id]
    );

    await connection.commit();

    res.json({
      message: 'Pengembalian berhasil',
      denda: totalDenda,
      days_late: daysLate
    });

  } catch (error) {
    await connection.rollback();
    console.error('Return offline error:', error);
    res.status(500).json({ error: 'Gagal memproses pengembalian' });
  } finally {
    connection.release();
  }
});

// ============================================
// DELETE PEMINJAMAN (Admin/Petugas)
// ============================================
router.delete('/borrowings/:id', authMiddleware, async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    const { id } = req.params;

    // Validasi role
    if (req.user.role !== 'petugas' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Hanya petugas/admin yang bisa menghapus peminjaman' });
    }

    // Get borrowing data
    const [borrowing] = await db.query(
      'SELECT * FROM borrowings WHERE id = ?',
      [id]
    );

    if (!borrowing[0]) {
      return res.status(404).json({ error: 'Peminjaman tidak ditemukan' });
    }

    const b = borrowing[0];
    await connection.beginTransaction();

    // Jika status masih dipinjam, kembalikan stok
    if (b.status === 'dipinjam') {
      await connection.query(
        'UPDATE books SET stok = stok + 1, total_dipinjam = total_dipinjam - 1 WHERE id = ?',
        [b.book_id]
      );
    }

    // Delete timeline
    await connection.query(
      'DELETE FROM borrowing_timeline WHERE borrowing_id = ?',
      [id]
    );

    // Delete borrowing
    await connection.query(
      'DELETE FROM borrowings WHERE id = ?',
      [id]
    );

    await connection.commit();

    res.json({ message: 'Peminjaman berhasil dihapus' });

  } catch (error) {
    await connection.rollback();
    console.error('Delete borrowing error:', error);
    res.status(500).json({ error: 'Gagal menghapus peminjaman' });
  } finally {
    connection.release();
  }
});

// ============================================
// REQUEST PERPANJANGAN (Anggota via Mobile)
// ============================================
/**
 * @swagger
 * /api/borrowings/extension-request:
 *   post:
 *     summary: 📱 Mobile - Request Perpanjangan Peminjaman
 *     description: Anggota request perpanjangan 7/14/21 hari (max 3x perpanjangan = 21 hari total)
 *     tags: [Mobile - Borrowings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - borrowing_id
 *               - durasi_hari
 *             properties:
 *               borrowing_id:
 *                 type: integer
 *                 example: 1
 *               durasi_hari:
 *                 type: integer
 *                 enum: [7, 14, 21]
 *                 example: 7
 *                 description: Durasi perpanjangan (7 hari = 1x, 14 hari = 2x, 21 hari = 3x)
 *               reason:
 *                 type: string
 *                 example: Belum selesai baca
 *                 description: Alasan perpanjangan (opsional)
 *     responses:
 *       200:
 *         description: Request perpanjangan berhasil
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 request_id:
 *                   type: integer
 *                 durasi_hari:
 *                   type: integer
 *                 perpanjangan_terpakai:
 *                   type: integer
 *                 sisa_perpanjangan_setelah:
 *                   type: integer
 *       400:
 *         description: Validasi gagal (sudah max perpanjangan, ada denda, dll)
 *       401:
 *         description: Token tidak valid
 *       403:
 *         description: Hanya anggota yang bisa request
 */
router.post('/extension-request', authMiddleware, async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    const { borrowing_id, reason, durasi_hari } = req.body; // durasi_hari: 7, 14, atau 21
    const user_id = req.user.id;

    // Validasi role - HANYA ANGGOTA yang bisa request perpanjangan
    if (req.user.role !== 'anggota') {
      return res.status(403).json({ error: 'Hanya anggota yang bisa request perpanjangan via mobile' });
    }

    if (!borrowing_id) {
      return res.status(400).json({ error: 'borrowing_id harus diisi' });
    }

    if (!durasi_hari || ![7, 14, 21].includes(parseInt(durasi_hari))) {
      return res.status(400).json({ error: 'durasi_hari harus 7, 14, atau 21 hari' });
    }

    const durasi = parseInt(durasi_hari);

    // Get borrowing data
    const [borrowing] = await db.query(
      'SELECT b.*, a.user_id FROM borrowings b JOIN anggota a ON b.anggota_id = a.id WHERE b.id = ?',
      [borrowing_id]
    );

    if (!borrowing[0]) {
      return res.status(404).json({ error: 'Peminjaman tidak ditemukan' });
    }

    const b = borrowing[0];

    // Validasi status
    if (b.status !== 'dipinjam') {
      return res.status(400).json({ error: 'Hanya peminjaman aktif yang bisa diperpanjang' });
    }

    // Hitung berapa kali perpanjangan yang dibutuhkan
    const perpanjanganDibutuhkan = durasi / 7; // 7 hari = 1x, 14 hari = 2x, 21 hari = 3x
    const sisaPerpanjangan = 3 - b.jumlah_perpanjangan;

    if (perpanjanganDibutuhkan > sisaPerpanjangan) {
      return res.status(400).json({ 
        error: `Sisa perpanjangan hanya ${sisaPerpanjangan}x (${sisaPerpanjangan * 7} hari). Anda request ${perpanjanganDibutuhkan}x (${durasi} hari).` 
      });
    }

    // Cek apakah ada denda belum lunas
    if (b.denda > 0 && !b.denda_dibayar) {
      return res.status(400).json({ error: 'Ada denda belum lunas. Bayar denda terlebih dahulu.' });
    }

    // Cek apakah sudah ada request pending
    const [existingRequest] = await db.query(
      'SELECT id FROM extension_requests WHERE borrowing_id = ? AND status = "pending"',
      [borrowing_id]
    );

    if (existingRequest.length > 0) {
      return res.status(400).json({ error: 'Sudah ada request perpanjangan yang menunggu persetujuan' });
    }

    await connection.beginTransaction();

    // Insert request dengan durasi yang dipilih
    const [result] = await connection.query(
      'INSERT INTO extension_requests (borrowing_id, requested_by, reason, status, durasi_hari) VALUES (?, ?, ?, "pending", ?)',
      [borrowing_id, user_id, reason || null, durasi]
    );

    // Insert timeline
    await connection.query(
      'INSERT INTO borrowing_timeline (borrowing_id, activity, description) VALUES (?, "request_perpanjangan", ?)',
      [borrowing_id, `Request perpanjangan ${durasi} hari (${perpanjanganDibutuhkan}x)`]
    );

    await connection.commit();

    res.json({
      message: 'Request perpanjangan berhasil diajukan',
      request_id: result.insertId,
      durasi_hari: durasi,
      perpanjangan_terpakai: perpanjanganDibutuhkan,
      sisa_perpanjangan_setelah: sisaPerpanjangan - perpanjanganDibutuhkan
    });

  } catch (error) {
    await connection.rollback();
    console.error('Extension request error:', error);
    res.status(500).json({ error: 'Gagal mengajukan request perpanjangan' });
  } finally {
    connection.release();
  }
});

// ============================================
// GET LIST REQUEST PERPANJANGAN
// ============================================
router.get('/extension-requests', authMiddleware, async (req, res) => {
  try {
    const { status } = req.query;

    let query = `
      SELECT er.*, 
             b.tanggal_pinjam, b.tanggal_kembali, b.jumlah_perpanjangan, b.denda, b.denda_dibayar,
             u.nama as user_nama, u.photo_profile, a.nomor_anggota,
             bk.judul as book_judul, bk.cover_image,
             p.nama as petugas_nama,
             DATE_FORMAT(er.created_at, '%Y-%m-%d %H:%i:%s') as request_time,
             DATEDIFF(b.tanggal_kembali, CURDATE()) as hari_tersisa
      FROM extension_requests er
      INNER JOIN borrowings b ON er.borrowing_id = b.id
      INNER JOIN anggota a ON b.anggota_id = a.id
      INNER JOIN users u ON a.user_id = u.id
      INNER JOIN books bk ON b.book_id = bk.id
      LEFT JOIN users p ON er.approved_by = p.id
      WHERE 1=1
    `;

    const params = [];

    if (status) {
      query += ' AND er.status = ?';
      params.push(status);
    }

    // Filter by role
    if (req.user.role === 'anggota') {
      query += ' AND u.id = ?';
      params.push(req.user.id);
    }

    query += ' ORDER BY er.created_at DESC';

    const [requests] = await db.query(query, params);

    res.json({ requests });

  } catch (error) {
    console.error('Get extension requests error:', error);
    res.status(500).json({ error: 'Gagal mengambil data request perpanjangan' });
  }
});

// ============================================
// APPROVE/REJECT PERPANJANGAN (Petugas)
// ============================================
router.post('/extension-approve/:id', authMiddleware, async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    const { id } = req.params;
    const { action, rejection_reason } = req.body; // action: 'approve' or 'reject'
    const petugas_id = req.user.id;

    // Validasi role
    if (req.user.role !== 'petugas' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Hanya petugas yang bisa approve/reject perpanjangan' });
    }

    if (!action || !['approve', 'reject'].includes(action)) {
      return res.status(400).json({ error: 'Action harus "approve" atau "reject"' });
    }

    if (action === 'reject' && !rejection_reason) {
      return res.status(400).json({ error: 'Alasan penolakan harus diisi' });
    }

    // Get request data
    const [request] = await db.query(
      'SELECT er.*, b.jumlah_perpanjangan FROM extension_requests er JOIN borrowings b ON er.borrowing_id = b.id WHERE er.id = ?',
      [id]
    );

    if (!request[0]) {
      return res.status(404).json({ error: 'Request tidak ditemukan' });
    }

    const req_data = request[0];

    if (req_data.status !== 'pending') {
      return res.status(400).json({ error: 'Request sudah diproses sebelumnya' });
    }

    await connection.beginTransaction();

    if (action === 'approve') {
      // Get durasi dari request (bukan dari settings)
      const durasi = req_data.durasi_hari || 7;
      const perpanjanganTerpakai = durasi / 7;

      // Update borrowing
      await connection.query(
        `UPDATE borrowings SET 
         tanggal_kembali = DATE_ADD(tanggal_kembali, INTERVAL ? DAY),
         diperpanjang = TRUE,
         jumlah_perpanjangan = jumlah_perpanjangan + ?,
         durasi_perpanjangan = durasi_perpanjangan + ?
         WHERE id = ?`,
        [durasi, perpanjanganTerpakai, durasi, req_data.borrowing_id]
      );

      // Update request
      await connection.query(
        'UPDATE extension_requests SET status = "approved", approved_by = ?, approved_at = NOW() WHERE id = ?',
        [petugas_id, id]
      );

      // Insert timeline
      await connection.query(
        'INSERT INTO borrowing_timeline (borrowing_id, activity, description) VALUES (?, "perpanjangan_disetujui", ?)',
        [req_data.borrowing_id, `Perpanjangan disetujui +${durasi} hari (${perpanjanganTerpakai}x perpanjangan)`]
      );

      await connection.commit();

      res.json({
        message: 'Perpanjangan berhasil disetujui',
        durasi_tambahan: durasi,
        perpanjangan_terpakai: perpanjanganTerpakai
      });

    } else {
      // Reject
      await connection.query(
        'UPDATE extension_requests SET status = "rejected", approved_by = ?, approved_at = NOW(), rejection_reason = ? WHERE id = ?',
        [petugas_id, rejection_reason, id]
      );

      // Insert timeline
      await connection.query(
        'INSERT INTO borrowing_timeline (borrowing_id, activity, description) VALUES (?, "perpanjangan_ditolak", ?)',
        [req_data.borrowing_id, `Perpanjangan ditolak: ${rejection_reason}`]
      );

      await connection.commit();

      res.json({ message: 'Request perpanjangan ditolak' });
    }

  } catch (error) {
    await connection.rollback();
    console.error('Extension approve error:', error);
    res.status(500).json({ error: 'Gagal memproses request perpanjangan' });
  } finally {
    connection.release();
  }
});

// ============================================
// BAYAR DENDA SEBELUM GENERATE KODE (Anggota via Mobile)
// ============================================
/**
 * @swagger
 * /api/borrowings/pay-fine-before-return:
 *   post:
 *     summary: 📱 Mobile - Bayar Denda Sebelum Generate Kode Pengembalian
 *     description: Bayar denda keterlambatan via koin/e-wallet sebelum generate kode pengembalian
 *     tags: [Mobile - Payments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - borrowing_id
 *               - payment_method
 *             properties:
 *               borrowing_id:
 *                 type: integer
 *                 example: 1
 *               payment_method:
 *                 type: string
 *                 enum: [koin, dana, gopay, ovo, shopeepay, qris]
 *                 example: koin
 *                 description: Metode pembayaran
 *     responses:
 *       200:
 *         description: Pembayaran denda berhasil
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 amount:
 *                   type: integer
 *                 days_late:
 *                   type: integer
 *                 payment_method:
 *                   type: string
 *                 book_judul:
 *                   type: string
 *                 transaction_id:
 *                   type: string
 *                   nullable: true
 *                 info:
 *                   type: string
 *                   nullable: true
 *       400:
 *         description: Tidak ada denda atau koin tidak cukup
 *       401:
 *         description: Token tidak valid
 */
router.post('/pay-fine-before-return', authMiddleware, async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    const { borrowing_id, payment_method } = req.body;
    const user_id = req.user.id;
    // payment_method: 'koin', 'dana', 'gopay', 'ovo', 'shopeepay', 'qris'

    if (!borrowing_id || !payment_method) {
      return res.status(400).json({ error: 'borrowing_id dan payment_method harus diisi' });
    }

    // Validasi payment_method
    const validMethods = ['koin', 'dana', 'gopay', 'ovo', 'shopeepay', 'qris'];
    if (!validMethods.includes(payment_method)) {
      return res.status(400).json({ error: 'Metode pembayaran tidak valid' });
    }

    // Get borrowing data
    const [borrowing] = await db.query(
      `SELECT b.*, a.user_id, bk.judul as book_judul,
              GREATEST(0, DATEDIFF(CURDATE(), b.tanggal_kembali)) as days_late
       FROM borrowings b 
       JOIN anggota a ON b.anggota_id = a.id
       JOIN books bk ON b.book_id = bk.id
       WHERE b.id = ?`,
      [borrowing_id]
    );

    if (!borrowing[0]) {
      return res.status(404).json({ error: 'Data peminjaman tidak ditemukan' });
    }

    const b = borrowing[0];

    // Validasi ownership
    if (b.user_id !== user_id) {
      return res.status(403).json({ error: 'Tidak memiliki akses' });
    }

    // Validasi status
    if (b.status !== 'dipinjam') {
      return res.status(400).json({ error: 'Peminjaman sudah dikembalikan' });
    }

    // Hitung denda
    const [dendaSettings] = await db.query(
      'SELECT setting_value FROM settings WHERE setting_key = "denda_per_hari"'
    );
    const dendaPerHari = parseInt(dendaSettings[0]?.setting_value || 1000);
    const totalDenda = b.days_late * dendaPerHari;

    if (totalDenda <= 0) {
      return res.status(400).json({ error: 'Tidak ada denda yang harus dibayar' });
    }

    // Jika bayar dengan koin, cek saldo
    if (payment_method === 'koin') {
      const [anggota] = await db.query('SELECT coins FROM anggota WHERE user_id = ?', [user_id]);
      if (!anggota[0] || anggota[0].coins < totalDenda) {
        return res.status(400).json({ 
          error: `Koin tidak cukup. Saldo: ${anggota[0]?.coins || 0}, Denda: ${totalDenda}` 
        });
      }
    }

    await connection.beginTransaction();

    // Update borrowing - tandai denda sudah dibayar
    await connection.query(
      'UPDATE borrowings SET denda = ?, denda_dibayar = TRUE, metode_bayar_denda = ? WHERE id = ?',
      [totalDenda, payment_method, borrowing_id]
    );

    // Jika bayar dengan koin, kurangi saldo
    if (payment_method === 'koin') {
      await connection.query(
        'UPDATE anggota SET coins = coins - ? WHERE user_id = ?',
        [totalDenda, user_id]
      );
    }

    // Insert payment transaction
    const transactionId = payment_method !== 'koin' ? `TRX-${Date.now()}-${Math.floor(Math.random() * 1000)}` : null;
    
    await connection.query(
      `INSERT INTO payment_transactions 
       (user_id, borrowing_id, amount, payment_method, payment_type, payment_status, description, transaction_id) 
       VALUES (?, ?, ?, ?, 'denda', 'success', ?, ?)`,
      [user_id, borrowing_id, totalDenda, payment_method, `Pembayaran denda keterlambatan ${b.days_late} hari`, transactionId]
    );

    // Insert timeline
    await connection.query(
      'INSERT INTO borrowing_timeline (borrowing_id, activity, description) VALUES (?, "bayar_denda", ?)',
      [borrowing_id, `Pembayaran denda Rp ${totalDenda.toLocaleString('id')} (${b.days_late} hari) via ${payment_method}`]
    );

    // Insert notifikasi
    await connection.query(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, "info")',
      [user_id, 'Pembayaran Denda Berhasil', `Denda Rp ${totalDenda.toLocaleString('id')} berhasil dibayar. Sekarang bisa generate kode pengembalian.`]
    );

    await connection.commit();

    res.json({
      message: 'Pembayaran denda berhasil. Sekarang bisa generate kode pengembalian.',
      amount: totalDenda,
      days_late: b.days_late,
      payment_method,
      book_judul: b.book_judul,
      transaction_id: transactionId,
      info: payment_method !== 'koin' ? 'Pembayaran berhasil (simulasi). Integrasi payment gateway akan ditambahkan di FASE 2.' : null
    });

  } catch (error) {
    await connection.rollback();
    console.error('Pay fine before return error:', error);
    res.status(500).json({ error: 'Gagal memproses pembayaran' });
  } finally {
    connection.release();
  }
});

// ============================================
// GENERATE KODE PENGEMBALIAN (Anggota via Mobile)
// ============================================
/**
 * @swagger
 * /api/borrowings/generate-return-code:
 *   post:
 *     summary: 📱 Mobile - Generate Kode Pengembalian (RTN)
 *     description: Anggota generate kode RTN-YYYYMMDD-XXX untuk pengembalian buku. Jika ada denda, bisa pilih bayar online atau di perpustakaan.
 *     tags: [Mobile - Borrowings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - borrowing_id
 *             properties:
 *               borrowing_id:
 *                 type: integer
 *                 example: 1
 *                 description: ID peminjaman yang akan dikembalikan
 *               payment_preference:
 *                 type: string
 *                 enum: [online, onsite]
 *                 example: onsite
 *                 description: Preferensi pembayaran denda (online=bayar sekarang, onsite=bayar di perpus)
 *     responses:
 *       200:
 *         description: Kode pengembalian berhasil dibuat
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 code:
 *                   type: string
 *                   example: RTN-20260331-456
 *                 expires_at:
 *                   type: string
 *                   format: date-time
 *                 borrowing_id:
 *                   type: integer
 *                 warning:
 *                   type: object
 *                   description: Info denda jika ada
 *                   properties:
 *                     has_unpaid_fine:
 *                       type: boolean
 *                     fine_amount:
 *                       type: integer
 *                     days_late:
 *                       type: integer
 *                     message:
 *                       type: string
 *                     payment_options:
 *                       type: array
 *                       items:
 *                         type: string
 *       400:
 *         description: Validasi gagal atau harus bayar denda dulu
 *       401:
 *         description: Token tidak valid
 */
router.post('/generate-return-code', authMiddleware, async (req, res) => {
  try {
    const { borrowing_id, payment_preference } = req.body;
    // payment_preference: 'online' (bayar sekarang) atau 'onsite' (bayar di perpus)
    
    const user_id = req.user.id;

    if (!borrowing_id) {
      return res.status(400).json({ error: 'borrowing_id harus diisi' });
    }

    // Get borrowing data
    const [borrowing] = await db.query(
      'SELECT b.*, a.user_id FROM borrowings b JOIN anggota a ON b.anggota_id = a.id WHERE b.id = ?',
      [borrowing_id]
    );

    if (!borrowing[0]) {
      return res.status(404).json({ error: 'Peminjaman tidak ditemukan' });
    }

    const b = borrowing[0];

    // Validasi ownership (anggota hanya bisa generate kode untuk peminjamannya sendiri)
    if (req.user.role === 'anggota' && b.user_id !== user_id) {
      return res.status(403).json({ error: 'Tidak memiliki akses' });
    }

    // Validasi status
    if (b.status !== 'dipinjam') {
      return res.status(400).json({ error: 'Hanya peminjaman aktif yang bisa dikembalikan' });
    }

    // Hitung denda jika terlambat
    const [dendaCalc] = await db.query(
      'SELECT GREATEST(0, DATEDIFF(CURDATE(), ?)) as days_late',
      [b.tanggal_kembali]
    );
    const daysLate = dendaCalc[0].days_late;
    const [dendaSettings] = await db.query(
      'SELECT setting_value FROM settings WHERE setting_key = "denda_per_hari"'
    );
    const dendaPerHari = parseInt(dendaSettings[0]?.setting_value || 1000);
    const estimasiDenda = daysLate * dendaPerHari;

    // ✅ LOGIKA BARU: Cek preferensi pembayaran
    if (estimasiDenda > 0 && !b.denda_dibayar) {
      
      if (payment_preference === 'online') {
        // User pilih bayar online, tapi belum bayar
        return res.status(400).json({ 
          error: 'Silakan bayar denda terlebih dahulu',
          estimasi_denda: estimasiDenda,
          hari_terlambat: daysLate,
          denda_per_hari: dendaPerHari,
          payment_methods: ['koin', 'dana', 'gopay', 'ovo', 'shopeepay', 'qris'],
          next_step: 'Gunakan endpoint /pay-fine-before-return untuk bayar denda'
        });
      }
      
      // User pilih bayar di perpus (onsite) atau tidak specify
      // Tetap generate kode, tapi tandai ada denda
    }

    // Cek apakah sudah ada kode aktif
    const [existingCode] = await db.query(
      'SELECT * FROM return_codes WHERE borrowing_id = ? AND status = "active" AND expires_at > NOW()',
      [borrowing_id]
    );

    if (existingCode.length > 0) {
      // Return existing code
      const response = {
        message: 'Kode pengembalian sudah ada',
        code: existingCode[0].code,
        expires_at: existingCode[0].expires_at,
        borrowing_id
      };

      if (estimasiDenda > 0 && !b.denda_dibayar) {
        response.warning = {
          has_unpaid_fine: true,
          fine_amount: estimasiDenda,
          days_late: daysLate,
          message: 'Anda memiliki denda yang harus dibayar saat pengembalian di perpustakaan',
          payment_options: ['cash', 'qris', 'koin']
        };
      }

      return res.json(response);
    }

    // Generate kode unik: RTN-YYYYMMDD-XXX
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0].replace(/-/g, '');
    const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const code = `RTN-${dateStr}-${randomNum}`;

    // Expires in 24 hours
    const expiresAt = new Date(today.getTime() + 24 * 60 * 60 * 1000);

    // Insert kode
    await db.query(
      'INSERT INTO return_codes (borrowing_id, code, status, expires_at) VALUES (?, ?, "active", ?)',
      [borrowing_id, code, expiresAt]
    );

    // Response berbeda tergantung ada denda atau tidak
    const response = {
      message: 'Kode pengembalian berhasil dibuat',
      code,
      expires_at: expiresAt,
      borrowing_id
    };

    if (estimasiDenda > 0 && !b.denda_dibayar) {
      response.warning = {
        has_unpaid_fine: true,
        fine_amount: estimasiDenda,
        days_late: daysLate,
        message: 'Anda memiliki denda yang harus dibayar saat pengembalian di perpustakaan',
        payment_options: ['tunai', 'qris', 'koin']
      };
    }

    res.json(response);

  } catch (error) {
    console.error('Generate return code error:', error);
    res.status(500).json({ error: 'Gagal membuat kode pengembalian' });
  }
});

// ============================================
// VERIFY KODE PENGEMBALIAN (Petugas)
// ============================================
router.get('/verify-return-code/:code', authMiddleware, async (req, res) => {
  try {
    const { code } = req.params;

    // Validasi role
    if (req.user.role !== 'petugas' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Hanya petugas yang bisa verify kode' });
    }

    if (!code) {
      return res.status(400).json({ error: 'Kode harus diisi' });
    }

    // Get kode data
    const [returnCode] = await db.query(
      `SELECT rc.*, b.*, a.user_id, u.photo_profile,
              u.nama as user_nama, a.nomor_anggota,
              bk.judul as book_judul, bk.cover_image,
              DATEDIFF(b.tanggal_kembali, CURDATE()) as hari_tersisa,
              GREATEST(0, DATEDIFF(CURDATE(), b.tanggal_kembali)) as days_late
       FROM return_codes rc
       JOIN borrowings b ON rc.borrowing_id = b.id
       JOIN anggota a ON b.anggota_id = a.id
       JOIN users u ON a.user_id = u.id
       JOIN books bk ON b.book_id = bk.id
       WHERE rc.code = ?`,
      [code]
    );

    if (!returnCode[0]) {
      return res.status(404).json({ message: 'Kode tidak ditemukan' });
    }

    const rc = returnCode[0];

    // Validasi status kode
    if (rc.status === 'used') {
      return res.status(400).json({ message: 'Kode sudah digunakan' });
    }

    if (rc.status === 'expired' || new Date(rc.expires_at) < new Date()) {
      return res.status(400).json({ message: 'Kode sudah kadaluarsa' });
    }

    // Validasi status peminjaman
    if (b.status !== 'dipinjam') {
      return res.status(400).json({ message: 'Peminjaman sudah dikembalikan' });
    }

    // Hitung denda
    const [dendaSettings] = await db.query(
      'SELECT setting_value FROM settings WHERE setting_key = "denda_per_hari"'
    );
    const dendaPerHari = parseInt(dendaSettings[0]?.setting_value || 1000);
    const totalDenda = rc.days_late * dendaPerHari;

    res.json({
      user_nama: rc.user_nama,
      nomor_anggota: rc.nomor_anggota,
      photo_profile: rc.photo_profile,
      book_judul: rc.book_judul,
      book_id: rc.book_id,
      cover_image: rc.cover_image,
      tanggal_pinjam: rc.tanggal_pinjam,
      tanggal_kembali: rc.tanggal_kembali,
      hari_tersisa: rc.hari_tersisa,
      denda: totalDenda,
      denda_dibayar: rc.denda_dibayar
    });

  } catch (error) {
    console.error('Verify return code error:', error);
    res.status(500).json({ message: 'Gagal verify kode' });
  }
});

// ============================================
// FIND ACTIVE BORROWING (Petugas - untuk Walk-in)
// ============================================
router.post('/find-active-borrowing', authMiddleware, async (req, res) => {
  try {
    const { book_id, barcode } = req.body;

    // Validasi role
    if (req.user.role !== 'petugas' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Hanya petugas yang bisa akses endpoint ini' });
    }

    if (!book_id && !barcode) {
      return res.status(400).json({ error: 'book_id atau barcode harus diisi' });
    }

    // Cari peminjaman aktif
    let query = `
      SELECT b.*, 
             u.nama as user_nama, u.email, a.nomor_anggota, a.no_telepon, a.user_id,
             bk.judul as book_judul, bk.cover_image,
             DATEDIFF(CURDATE(), b.tanggal_kembali) as days_late,
             GREATEST(0, DATEDIFF(CURDATE(), b.tanggal_kembali)) as days_late_positive
      FROM borrowings b
      INNER JOIN anggota a ON b.anggota_id = a.id
      INNER JOIN users u ON a.user_id = u.id
      INNER JOIN books bk ON b.book_id = bk.id
      WHERE b.status = 'dipinjam'
    `;

    const params = [];

    if (book_id) {
      query += ' AND b.book_id = ?';
      params.push(book_id);
    } else if (barcode) {
      query += ' AND bk.barcode = ?';
      params.push(barcode);
    }

    query += ' LIMIT 1';

    const [borrowing] = await db.query(query, params);

    if (!borrowing[0]) {
      return res.status(404).json({ 
        error: 'Tidak ada peminjaman aktif untuk buku ini',
        message: 'Buku mungkin tidak sedang dipinjam atau sudah dikembalikan'
      });
    }

    const b = borrowing[0];

    // Hitung denda
    const [dendaSettings] = await db.query(
      'SELECT setting_value FROM settings WHERE setting_key = "denda_per_hari"'
    );
    const dendaPerHari = parseInt(dendaSettings[0]?.setting_value || 1000);
    const totalDenda = b.days_late_positive * dendaPerHari;

    res.json({
      message: 'Peminjaman aktif ditemukan',
      borrowing: {
        id: b.id,
        user_id: b.user_id,
        user_nama: b.user_nama,
        nomor_anggota: b.nomor_anggota,
        email: b.email,
        no_telepon: b.no_telepon,
        book_id: b.book_id,
        book_judul: b.book_judul,
        cover_image: b.cover_image,
        tanggal_pinjam: b.tanggal_pinjam,
        tanggal_kembali: b.tanggal_kembali,
        days_late: b.days_late,
        has_fine: totalDenda > 0,
        fine_amount: totalDenda,
        fine_paid: b.denda_dibayar,
        status: b.status
      }
    });

  } catch (error) {
    console.error('Find active borrowing error:', error);
    res.status(500).json({ error: 'Gagal mencari peminjaman aktif' });
  }
});

// ============================================
// PROSES PENGEMBALIAN DENGAN KODE (Petugas)
// ============================================
router.post('/process-return-code', authMiddleware, async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    const { code, kondisi_buku, payment_method } = req.body;
    // payment_method: 'cash', 'qris', 'koin' (opsional, jika bayar di tempat)
    
    const petugas_id = req.user.id;

    // Validasi role
    if (req.user.role !== 'petugas' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Hanya petugas yang bisa memproses pengembalian' });
    }

    if (!code) {
      return res.status(400).json({ error: 'Kode harus diisi' });
    }

    // Get kode data dengan join ke borrowings dan anggota
    const [returnCode] = await db.query(
      `SELECT rc.*, b.*, a.user_id 
       FROM return_codes rc
       JOIN borrowings b ON rc.borrowing_id = b.id
       JOIN anggota a ON b.anggota_id = a.id
       WHERE rc.code = ?`,
      [code]
    );

    if (!returnCode[0]) {
      return res.status(404).json({ error: 'Kode tidak ditemukan' });
    }

    const rc = returnCode[0];

    // Validasi kode
    if (rc.status === 'used') {
      return res.status(400).json({ error: 'Kode sudah digunakan' });
    }

    if (rc.status === 'expired' || new Date(rc.expires_at) < new Date()) {
      return res.status(400).json({ error: 'Kode sudah kadaluarsa' });
    }

    // Validasi status peminjaman
    if (rc.status !== 'dipinjam') {
      return res.status(400).json({ error: 'Peminjaman tidak valid' });
    }

    await connection.beginTransaction();

    // Hitung denda
    const [dendaCalc] = await connection.query(
      'SELECT GREATEST(0, DATEDIFF(CURDATE(), ?)) as days_late',
      [rc.tanggal_kembali]
    );
    const daysLate = dendaCalc[0].days_late;
    
    const [dendaSettings] = await connection.query(
      'SELECT setting_value FROM settings WHERE setting_key = "denda_per_hari"'
    );
    const dendaPerHari = parseInt(dendaSettings[0]?.setting_value || 1000);
    const totalDenda = daysLate * dendaPerHari;

    // ✅ LOGIKA BARU: Handle pembayaran denda
    let paymentLocation = 'none';
    let actualPaymentMethod = 'none';
    
    if (totalDenda > 0) {
      if (rc.denda_dibayar) {
        // Denda sudah dibayar online sebelumnya
        paymentLocation = 'online';
        actualPaymentMethod = rc.metode_bayar_denda || 'online';
      } else {
        // Denda belum dibayar, harus bayar di tempat
        if (!payment_method) {
          await connection.rollback();
          return res.status(400).json({ 
            error: 'Denda belum dibayar',
            fine_amount: totalDenda,
            days_late: daysLate,
            message: 'Anggota harus bayar denda terlebih dahulu',
            payment_options: ['tunai', 'qris', 'koin']
          });
        }

        // Validasi payment_method
        const validMethods = ['tunai', 'qris', 'koin'];
        if (!validMethods.includes(payment_method)) {
          await connection.rollback();
          return res.status(400).json({ error: 'Metode pembayaran tidak valid. Pilih: tunai, qris, atau koin' });
        }

        // Jika bayar dengan koin, cek saldo
        if (payment_method === 'koin') {
          const [anggota] = await connection.query(
            'SELECT coins FROM anggota WHERE user_id = ?', 
            [rc.user_id]
          );
          
          if (!anggota[0] || anggota[0].coins < totalDenda) {
            await connection.rollback();
            return res.status(400).json({ 
              error: `Koin tidak cukup. Saldo: ${anggota[0]?.coins || 0}, Denda: ${totalDenda}` 
            });
          }

          // Kurangi saldo koin
          await connection.query(
            'UPDATE anggota SET coins = coins - ? WHERE user_id = ?',
            [totalDenda, rc.user_id]
          );
        }

        // Update borrowing - tandai denda sudah dibayar
        await connection.query(
          'UPDATE borrowings SET denda = ?, denda_dibayar = TRUE, metode_bayar_denda = ? WHERE id = ?',
          [totalDenda, payment_method, rc.borrowing_id]
        );

        // Insert payment transaction
        const transactionId = payment_method === 'tunai' ? `TUNAI-${Date.now()}` : 
                             payment_method === 'qris' ? `QRIS-${Date.now()}` : null;
        
        await connection.query(
          `INSERT INTO payment_transactions 
           (user_id, borrowing_id, amount, payment_method, payment_type, payment_status, description, transaction_id) 
           VALUES (?, ?, ?, ?, 'denda', 'success', ?, ?)`,
          [rc.user_id, rc.borrowing_id, totalDenda, payment_method, 
           `Pembayaran denda di perpustakaan (${daysLate} hari)`, transactionId]
        );

        // Insert timeline pembayaran
        await connection.query(
          'INSERT INTO borrowing_timeline (borrowing_id, activity, description) VALUES (?, "bayar_denda", ?)',
          [rc.borrowing_id, `Pembayaran denda Rp ${totalDenda.toLocaleString('id')} (${daysLate} hari) via ${payment_method} di perpustakaan`]
        );

        paymentLocation = 'perpustakaan';
        actualPaymentMethod = payment_method;
      }
    }

    // Update borrowing - status jadi dikembalikan
    await connection.query(
      `UPDATE borrowings SET 
       status = "dikembalikan",
       tanggal_dikembalikan = CURDATE(),
       kondisi_buku = ?,
       denda = ?,
       petugas_id = ?
       WHERE id = ?`,
      [kondisi_buku || 'baik', totalDenda, petugas_id, rc.borrowing_id]
    );

    // Update stok buku
    await connection.query(
      'UPDATE books SET stok = stok + 1, total_dipinjam = total_dipinjam - 1 WHERE id = ?',
      [rc.book_id]
    );

    // Update kode status
    await connection.query(
      'UPDATE return_codes SET status = "used", used_at = NOW() WHERE code = ?',
      [code]
    );

    // Insert timeline pengembalian
    await connection.query(
      'INSERT INTO borrowing_timeline (borrowing_id, activity, description) VALUES (?, "dikembalikan", ?)',
      [rc.borrowing_id, `Pengembalian dengan kode ${code} oleh petugas`]
    );

    await connection.commit();

    res.json({
      message: 'Pengembalian berhasil',
      borrowing_id: rc.borrowing_id,
      denda: totalDenda,
      days_late: daysLate,
      kondisi_buku: kondisi_buku || 'baik',
      payment_info: {
        has_fine: totalDenda > 0,
        fine_amount: totalDenda,
        payment_location: paymentLocation, // 'online', 'perpustakaan', atau 'none'
        payment_method: actualPaymentMethod
      }
    });

  } catch (error) {
    await connection.rollback();
    console.error('Return with code error:', error);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    res.status(500).json({ 
      error: 'Gagal memproses pengembalian',
      detail: error.message 
    });
  } finally {
    connection.release();
  }
});

// ============================================
// RESERVASI BUKU (Anggota via Mobile)
// ============================================
/**
 * @swagger
 * /api/borrowings/reserve-book:
 *   post:
 *     summary: 📱 Mobile - Reservasi Buku (Generate Kode BRW)
 *     description: Anggota reservasi buku via mobile, sistem generate kode BRW-YYYYMMDD-XXX yang berlaku 24 jam
 *     tags: [Mobile - Borrowings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - book_id
 *             properties:
 *               book_id:
 *                 type: integer
 *                 example: 1
 *                 description: ID buku yang akan direservasi
 *     responses:
 *       200:
 *         description: Reservasi berhasil
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Reservasi berhasil
 *                 code:
 *                   type: string
 *                   example: BRW-20260331-123
 *                   description: Kode reservasi untuk ditunjukkan ke petugas
 *                 expires_at:
 *                   type: string
 *                   format: date-time
 *                   description: Waktu kadaluarsa kode (24 jam)
 *                 book_judul:
 *                   type: string
 *       400:
 *         description: Validasi gagal (max 3 buku, ada denda, stok habis, dll)
 *       401:
 *         description: Token tidak valid
 *       403:
 *         description: Hanya anggota yang bisa reservasi
 */
router.post('/reserve-book', authMiddleware, async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    const { book_id } = req.body;
    const user_id = req.user.id;

    // Validasi role - HANYA ANGGOTA
    if (req.user.role !== 'anggota') {
      return res.status(403).json({ error: 'Hanya anggota yang bisa reservasi buku' });
    }

    if (!book_id) {
      return res.status(400).json({ error: 'book_id harus diisi' });
    }

    // Validasi peminjaman
    const validation = await validateBorrow(user_id);
    if (!validation.allowed) {
      return res.status(400).json({ error: validation.reason });
    }

    // Cek stok buku
    const [book] = await db.query('SELECT stok, judul FROM books WHERE id = ?', [book_id]);
    if (!book[0] || book[0].stok <= 0) {
      return res.status(400).json({ error: 'Buku tidak tersedia atau stok habis' });
    }

    // Cek apakah sudah ada reservasi aktif untuk buku ini
    const [existingReservation] = await db.query(
      'SELECT id FROM reservation_codes WHERE user_id = ? AND book_id = ? AND status = "active" AND expires_at > NOW()',
      [user_id, book_id]
    );

    if (existingReservation.length > 0) {
      return res.status(400).json({ error: 'Anda sudah memiliki reservasi aktif untuk buku ini' });
    }

    await connection.beginTransaction();

    // Generate kode unik: BRW-YYYYMMDD-XXX
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0].replace(/-/g, '');
    const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const code = `BRW-${dateStr}-${randomNum}`;

    // Expires in 24 hours
    const expiresAt = new Date(today.getTime() + 24 * 60 * 60 * 1000);

    // Insert reservasi
    await connection.query(
      'INSERT INTO reservation_codes (user_id, book_id, code, status, expires_at) VALUES (?, ?, ?, "active", ?)',
      [user_id, book_id, code, expiresAt]
    );

    // Insert notifikasi
    await connection.query(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, "info")',
      [user_id, 'Reservasi Berhasil', `Buku "${book[0].judul}" berhasil direservasi. Ambil di perpustakaan sebelum ${expiresAt.toLocaleString('id-ID')}`]
    );

    await connection.commit();

    res.json({
      message: 'Reservasi berhasil',
      code,
      expires_at: expiresAt,
      book_judul: book[0].judul
    });

  } catch (error) {
    await connection.rollback();
    console.error('Reserve book error:', error);
    res.status(500).json({ error: 'Gagal reservasi buku' });
  } finally {
    connection.release();
  }
});

// ============================================
// VERIFY KODE RESERVASI (Petugas)
// ============================================
router.post('/verify-reservation', authMiddleware, async (req, res) => {
  try {
    const { code } = req.body;

    // Validasi role
    if (req.user.role !== 'petugas' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Hanya petugas yang bisa verify reservasi' });
    }

    if (!code) {
      return res.status(400).json({ error: 'Kode harus diisi' });
    }

    // Get reservasi data
    const [reservation] = await db.query(
      `SELECT rc.*, 
              u.nama as user_nama, u.email, a.nomor_anggota, a.no_telepon,
              bk.judul as book_judul, bk.cover_image, bk.stok
       FROM reservation_codes rc
       JOIN users u ON rc.user_id = u.id
       JOIN anggota a ON u.id = a.user_id
       JOIN books bk ON rc.book_id = bk.id
       WHERE rc.code = ?`,
      [code]
    );

    if (!reservation[0]) {
      return res.status(404).json({ error: 'Kode reservasi tidak ditemukan' });
    }

    const r = reservation[0];

    // Validasi status
    if (r.status === 'confirmed') {
      return res.status(400).json({ error: 'Reservasi sudah dikonfirmasi' });
    }

    if (r.status === 'expired' || new Date(r.expires_at) < new Date()) {
      return res.status(400).json({ error: 'Reservasi sudah kadaluarsa' });
    }

    if (r.status === 'cancelled') {
      return res.status(400).json({ error: 'Reservasi sudah dibatalkan' });
    }

    // ✅ VALIDASI PEMINJAMAN USER
    const validation = await validateBorrow(r.user_id);
    if (!validation.allowed) {
      return res.status(400).json({ error: validation.reason });
    }

    // Cek stok
    if (r.stok <= 0) {
      return res.status(400).json({ error: 'Stok buku habis' });
    }

    res.json({
      message: 'Kode reservasi valid',
      reservation: {
        id: r.id,
        user_id: r.user_id,
        user_nama: r.user_nama,
        nomor_anggota: r.nomor_anggota,
        email: r.email,
        no_telepon: r.no_telepon,
        book_id: r.book_id,
        book_judul: r.book_judul,
        cover_image: r.cover_image,
        code: r.code,
        expires_at: r.expires_at,
        photo_profile: r.photo_profile
      }
    });

  } catch (error) {
    console.error('Verify reservation error:', error);
    res.status(500).json({ error: 'Gagal verify reservasi' });
  }
});

// ============================================
// KONFIRMASI RESERVASI (Petugas)
// ============================================
router.post('/confirm-reservation', authMiddleware, async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    const { code } = req.body;
    const petugas_id = req.user.id;

    // Validasi role
    if (req.user.role !== 'petugas' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Hanya petugas yang bisa konfirmasi reservasi' });
    }

    if (!code) {
      return res.status(400).json({ error: 'Kode harus diisi' });
    }

    // Get reservasi data
    const [reservation] = await db.query(
      'SELECT * FROM reservation_codes WHERE code = ?',
      [code]
    );

    if (!reservation[0]) {
      return res.status(404).json({ error: 'Kode reservasi tidak ditemukan' });
    }

    const r = reservation[0];

    // Validasi
    if (r.status === 'confirmed') {
      return res.status(400).json({ error: 'Reservasi sudah dikonfirmasi' });
    }

    if (r.status === 'expired' || new Date(r.expires_at) < new Date()) {
      return res.status(400).json({ error: 'Reservasi sudah kadaluarsa' });
    }

    // Cek stok
    const [book] = await db.query('SELECT stok, judul FROM books WHERE id = ?', [r.book_id]);
    if (!book[0] || book[0].stok <= 0) {
      return res.status(400).json({ error: 'Stok buku habis' });
    }

    await connection.beginTransaction();

    // Get anggota_id
    const [anggota] = await connection.query('SELECT id FROM anggota WHERE user_id = ?', [r.user_id]);
    if (!anggota[0]) {
      await connection.rollback();
      return res.status(404).json({ error: 'Data anggota tidak ditemukan' });
    }

    // Get durasi pinjam
    const [settings] = await connection.query(
      'SELECT setting_value FROM settings WHERE setting_key = "durasi_pinjam_default"'
    );
    const durasi = parseInt(settings[0]?.setting_value || 14);

    // Insert peminjaman
    const [result] = await connection.query(
      `INSERT INTO borrowings 
       (anggota_id, book_id, tanggal_pinjam, tanggal_kembali, durasi_pinjam, status, kanal, petugas_id) 
       VALUES (?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL ? DAY), ?, 'dipinjam', 'online', ?)`,
      [anggota[0].id, r.book_id, durasi, durasi, petugas_id]
    );

    const borrowing_id = result.insertId;

    // Update stok buku
    await connection.query(
      'UPDATE books SET stok = stok - 1, total_dipinjam = total_dipinjam + 1 WHERE id = ?',
      [r.book_id]
    );

    // Update reservasi
    await connection.query(
      'UPDATE reservation_codes SET status = "confirmed", confirmed_at = NOW(), borrowing_id = ? WHERE id = ?',
      [borrowing_id, r.id]
    );

    // Insert timeline
    await connection.query(
      'INSERT INTO borrowing_timeline (borrowing_id, activity, description) VALUES (?, "dipinjam", ?)',
      [borrowing_id, `Konfirmasi reservasi ${code} oleh petugas`]
    );

    // Insert notifikasi
    await connection.query(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, "info")',
      [r.user_id, 'Peminjaman Dikonfirmasi', `Buku "${book[0].judul}" berhasil dipinjam. Kembalikan sebelum ${durasi} hari.`]
    );

    // Add points
    const [pointSettings] = await connection.query(
      'SELECT setting_value FROM settings WHERE setting_key = "point_pinjam_buku"'
    );
    const points = parseInt(pointSettings[0]?.setting_value || 2);
    
    await connection.query('UPDATE anggota SET points = points + ? WHERE user_id = ?', [points, r.user_id]);
    await connection.query(
      'INSERT INTO point_history (user_id, points, activity, description) VALUES (?, ?, "Pinjam Buku", ?)',
      [r.user_id, points, `Meminjam buku "${book[0].judul}"`]
    );

    await connection.commit();

    res.json({
      message: 'Reservasi berhasil dikonfirmasi',
      borrowing_id,
      book_judul: book[0].judul,
      tanggal_kembali: `${durasi} hari dari sekarang`,
      points_earned: points
    });

  } catch (error) {
    await connection.rollback();
    console.error('Confirm reservation error:', error);
    console.error('Error stack:', error.stack);
    console.error('Error message:', error.message);
    res.status(500).json({ error: 'Gagal konfirmasi reservasi', detail: error.message });
  } finally {
    connection.release();
  }
});

module.exports = router;
