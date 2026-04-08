const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware } = require('../middleware/auth');

// GET /api/users/report — laporan pengguna
router.get('/report', async (req, res) => {
  const { period = '30' } = req.query;
  const p = parseInt(period) || 30;
  try {
    const [[stats]] = await db.query(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role = 'anggota') as totalAnggota,
        (SELECT COUNT(*) FROM anggota WHERE status = 'active') as aktif,
        (SELECT COUNT(*) FROM anggota WHERE status != 'active') as nonAktif,
        (SELECT COUNT(*) FROM users WHERE role = 'anggota' AND created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)) as baru
    `, [p]);

    const [trend] = await db.query(`
      SELECT DATE_FORMAT(MIN(created_at), '%d %b') as label, COUNT(*) as total
      FROM users WHERE role = 'anggota' AND created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      GROUP BY DATE(created_at) ORDER BY DATE(created_at)`, [p]);

    const [topBorrowers] = await db.query(`
      SELECT u.nama, a.nomor_anggota, a.koin, a.status,
             DATE_FORMAT(a.tanggal_daftar, '%d %b %Y') as tanggal_daftar,
             COUNT(b.id) as total_pinjam
      FROM users u
      JOIN anggota a ON u.id = a.user_id
      LEFT JOIN borrowings b ON a.id = b.anggota_id
      GROUP BY u.id, u.nama, a.nomor_anggota, a.koin, a.status, a.tanggal_daftar
      ORDER BY total_pinjam DESC LIMIT 10`);

    const [recentMembers] = await db.query(`
      SELECT u.nama, u.email, a.nomor_anggota, a.koin, a.status,
             DATE_FORMAT(a.tanggal_daftar, '%d %b %Y') as tanggal_daftar,
             (SELECT COUNT(*) FROM borrowings b WHERE b.anggota_id = a.id) as total_pinjam
      FROM users u
      JOIN anggota a ON u.id = a.user_id
      WHERE u.created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      ORDER BY a.tanggal_daftar DESC LIMIT 50`, [p]);

    res.json({ stats, trend, topBorrowers, recentMembers });
  } catch (error) {
    console.error('User report error:', error.message);
    res.status(500).json({ error: 'Gagal mengambil laporan pengguna', detail: error.message });
  }
});

// ============================================
// SEARCH ANGGOTA (untuk peminjaman offline)
// ============================================
router.get('/search-members', authMiddleware, async (req, res) => {
  try {
    const { q } = req.query; // query search

    // Validasi role
    if (req.user.role !== 'petugas' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Hanya petugas/admin yang bisa akses' });
    }

    // If no query, return recent members
    if (!q) {
      const [members] = await db.query(
        `SELECT u.id, u.nama, u.email, u.photo_profile, a.nomor_anggota, a.no_telepon, a.status, a.koin,
                (SELECT COUNT(*) FROM borrowings WHERE anggota_id = a.id AND status = 'dipinjam') as buku_dipinjam,
                (SELECT COUNT(*) FROM borrowings WHERE anggota_id = a.id AND denda > 0 AND denda_dibayar = FALSE) as denda_aktif
         FROM users u
         INNER JOIN anggota a ON u.id = a.user_id
         ORDER BY a.tanggal_daftar DESC
         LIMIT 10`
      );
      return res.json({ members });
    }

    if (q.length < 2) {
      return res.status(400).json({ error: 'Minimal 2 karakter untuk pencarian' });
    }

    // Search by nama, email, atau nomor_anggota
    const [members] = await db.query(
      `SELECT u.id, u.nama, u.email, u.photo_profile, a.nomor_anggota, a.no_telepon, a.status, a.koin,
              (SELECT COUNT(*) FROM borrowings WHERE anggota_id = a.id AND status = 'dipinjam') as buku_dipinjam,
              (SELECT COUNT(*) FROM borrowings WHERE anggota_id = a.id AND denda > 0 AND denda_dibayar = FALSE) as denda_aktif
       FROM users u
       INNER JOIN anggota a ON u.id = a.user_id
       WHERE u.nama LIKE ? OR u.email LIKE ? OR a.nomor_anggota LIKE ?
       LIMIT 10`,
      [`%${q}%`, `%${q}%`, `%${q}%`]  
    );

    res.json({ members });

  } catch (error) {
    console.error('Search members error:', error);
    res.status(500).json({ error: 'Gagal mencari anggota' });
  }
});

// ============================================
// GET DETAIL ANGGOTA (untuk validasi sebelum pinjam)
// ============================================
router.get('/members/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    // Validasi role
    if (req.user.role !== 'petugas' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Hanya petugas/admin yang bisa akses' });
    }

    // Get member info
    const [member] = await db.query(
      `SELECT u.id, u.nama, u.email, u.photo_profile, a.nomor_anggota, a.no_telepon, a.status, a.koin, a.tanggal_daftar
       FROM users u
       INNER JOIN anggota a ON u.id = a.user_id
       WHERE u.id = ?`,
      [id]
    );

    if (!member[0]) {
      return res.status(404).json({ error: 'Anggota tidak ditemukan' });
    }

    // Get borrowing stats
    const [stats] = await db.query(
      `SELECT 
        COUNT(CASE WHEN status = 'dipinjam' THEN 1 END) as buku_dipinjam,
        COUNT(CASE WHEN status = 'terlambat' THEN 1 END) as buku_terlambat,
        COUNT(CASE WHEN denda > 0 AND denda_dibayar = FALSE THEN 1 END) as denda_aktif,
        SUM(CASE WHEN denda > 0 AND denda_dibayar = FALSE THEN denda ELSE 0 END) as total_denda
       FROM borrowings b
       INNER JOIN anggota a ON b.anggota_id = a.id
       WHERE a.user_id = ?`,
      [id]
    );

    // Get active borrowings
    const [activeBorrowings] = await db.query(
      `SELECT b.id, b.tanggal_pinjam, b.tanggal_kembali, b.status, b.denda,
              bk.judul, bk.cover_image,
              DATEDIFF(b.tanggal_kembali, CURDATE()) as hari_tersisa
       FROM borrowings b
       INNER JOIN anggota a ON b.anggota_id = a.id
       INNER JOIN books bk ON b.book_id = bk.id
       WHERE a.user_id = ? AND b.status IN ('dipinjam', 'terlambat')
       ORDER BY b.tanggal_pinjam DESC`,
      [id]
    );

    res.json({
      member: member[0],
      stats: stats[0],
      active_borrowings: activeBorrowings
    });

  } catch (error) {
    console.error('Get member detail error:', error);
    res.status(500).json({ error: 'Gagal mengambil detail anggota' });
  }
});

// ============================================
// GET LIST SEMUA ANGGOTA (untuk admin)
// ============================================
router.get('/members', authMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const offset = (page - 1) * limit;

    // Validasi role
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Hanya admin yang bisa akses' });
    }

    let query = `
      SELECT u.id, u.nama, u.email, u.photo_profile, a.nomor_anggota, a.no_telepon, a.status, a.koin, a.tanggal_daftar,
             (SELECT COUNT(*) FROM borrowings WHERE anggota_id = a.id AND status = 'dipinjam') as buku_dipinjam,
             (SELECT COUNT(*) FROM borrowings WHERE anggota_id = a.id AND denda > 0 AND denda_dibayar = FALSE) as denda_aktif
      FROM users u
      INNER JOIN anggota a ON u.id = a.user_id
      WHERE 1=1
    `;

    const params = [];

    if (status) {
      query += ' AND a.status = ?';
      params.push(status);
    }

    if (search) {
      query += ' AND (u.nama LIKE ? OR u.email LIKE ? OR a.nomor_anggota LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY a.tanggal_daftar DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [members] = await db.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM users u INNER JOIN anggota a ON u.id = a.user_id WHERE 1=1';
    const countParams = [];

    if (status) {
      countQuery += ' AND a.status = ?';
      countParams.push(status);
    }

    if (search) {
      countQuery += ' AND (u.nama LIKE ? OR u.email LIKE ? OR a.nomor_anggota LIKE ?)';
      countParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const [countResult] = await db.query(countQuery, countParams);

    res.json({
      members,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult[0].total,
        totalPages: Math.ceil(countResult[0].total / limit)
      }
    });

  } catch (error) {
    console.error('Get members error:', error);
    res.status(500).json({ error: 'Gagal mengambil data anggota' });
  }
});

// ============================================
// RESET KODE RESERVASI AKTIF (Admin/Petugas)
// ============================================
router.post('/members/:id/reset-reservation', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params; // user_id

    if (req.user.role !== 'petugas' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Hanya petugas/admin yang bisa reset reservasi' });
    }

    const [user] = await db.query('SELECT id FROM users WHERE id = ?', [id]);
    if (!user[0]) {
      return res.status(404).json({ error: 'User tidak ditemukan' });
    }

    const [result] = await db.query(
      'UPDATE reservation_codes SET status = "cancelled" WHERE user_id = ? AND status = "active"',
      [id]
    );

    res.json({
      message: 'Kode reservasi berhasil direset',
      affected: result.affectedRows
    });

  } catch (error) {
    console.error('Reset reservation error:', error);
    res.status(500).json({ error: 'Gagal reset kode reservasi' });
  }
});

// PUT update FCM token
router.put("/fcm-token", authMiddleware, async (req, res) => {
  try {
    const { fcm_token } = req.body;
    await db.query("UPDATE users SET fcm_token = ? WHERE id = ?", [fcm_token, req.user.id]);
    res.json({ message: "FCM token berhasil disimpan" });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

// GET pilihan kategori dan genre untuk onboarding
router.get("/preferences/options", async (req, res) => {
  try {
    const [categories] = await db.query("SELECT id, name, slug FROM categories ORDER BY name");
    const [genres] = await db.query("SELECT id, name, slug FROM genres ORDER BY name");
    
    // Ambil pengarang unik dari buku
    const [pengarang] = await db.query(
      "SELECT DISTINCT pengarang FROM books WHERE pengarang IS NOT NULL AND pengarang != '' ORDER BY pengarang LIMIT 50"
    );
    
    res.json({
      categories,
      genres,
      pengarang: pengarang.map(p => p.pengarang)
    });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

// POST simpan preferensi user (onboarding)
router.post("/preferences", authMiddleware, async (req, res) => {
  try {
    const { kategori, genre, pengarang } = req.body;
    // kategori: ['novel', 'komik'], genre: ['fiksi', 'romance'], pengarang: ['Andrea Hirata']

    // Hapus preferensi lama
    await db.query("DELETE FROM user_preferences WHERE user_id = ?", [req.user.id]);

    // Insert preferensi baru
    const values = [];
    if (kategori && Array.isArray(kategori)) {
      kategori.forEach(k => values.push([req.user.id, 'kategori', k]));
    }
    if (genre && Array.isArray(genre)) {
      genre.forEach(g => values.push([req.user.id, 'genre', g]));
    }
    if (pengarang && Array.isArray(pengarang)) {
      pengarang.forEach(p => values.push([req.user.id, 'pengarang', p]));
    }

    if (values.length > 0) {
      await db.query(
        "INSERT INTO user_preferences (user_id, preference_type, preference_value) VALUES ?",
        [values]
      );
    }

    res.json({ message: "Preferensi berhasil disimpan" });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

// GET preferensi user
router.get("/preferences", authMiddleware, async (req, res) => {
  try {
    const [prefs] = await db.query(
      "SELECT preference_type, preference_value FROM user_preferences WHERE user_id = ?",
      [req.user.id]
    );

    const result = { kategori: [], genre: [], pengarang: [] };
    prefs.forEach(p => {
      result[p.preference_type].push(p.preference_value);
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

module.exports = router;
