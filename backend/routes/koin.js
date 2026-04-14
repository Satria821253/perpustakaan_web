const express = require("express");
const db = require("../config/database");
const { authMiddleware } = require("../middleware/auth");
const { sendCompleteNotification } = require('../utils/fcm-universal');

const router = express.Router();

/**
 * @swagger
 * /api/koin/summary:
 *   get:
 *     summary: Mobile - Summary Koin
 *     tags: [Mobile - Koin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Total koin user
 */
router.get("/summary", authMiddleware, async (req, res) => {
  try {
    const [anggota] = await db.query(
      "SELECT koin FROM anggota WHERE user_id = ?",
      [req.user.id]
    );
    if (!anggota[0]) {
      return res.status(404).json({ message: "Data anggota tidak ditemukan" });
    }
    res.json(anggota[0]);
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

// ============================================
 // ADMIN COIN MANAGEMENT - GET NILAI KONFIGURASI
 // ============================================
router.get('/coin-config', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Hanya admin' });
  }

  try {
    const [config] = await db.query('SELECT * FROM coin_config ORDER BY updated_at DESC LIMIT 1');
    if (!config[0]) {
      return res.status(404).json({ error: 'Config tidak ditemukan' });
    }
    res.json(config[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST UPDATE NILAI KOIN
router.post('/coin-config', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Hanya admin' });
  }

  const { nilai_koin_rupiah } = req.body;

  if (!nilai_koin_rupiah || nilai_koin_rupiah <= 0) {
    return res.status(400).json({ error: 'Nilai koin harus > 0' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO coin_config (nilai_koin_rupiah, deskripsi) VALUES (?, ?) ON DUPLICATE KEY UPDATE nilai_koin_rupiah = ?, updated_at = CURRENT_TIMESTAMP',
      [nilai_koin_rupiah, `Update admin: 1 koin = Rp ${nilai_koin_rupiah.toLocaleString('id')}`, nilai_koin_rupiah]
    );

    const [config] = await db.query('SELECT * FROM coin_config ORDER BY id DESC LIMIT 1');
    res.json({
      message: 'Nilai koin berhasil diupdate',
      config: config[0]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST ADMIN TAMBAH KOIN USER
router.post('/admin/add-coins/:userId', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Hanya admin' });
  }

  const { userId } = req.params;
  const { amount, reason } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({ error: 'Jumlah koin harus > 0' });
  }

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // Validasi user dan ambil data anggota
    const [anggota] = await connection.query(
      'SELECT a.id, a.koin, u.nama FROM anggota a JOIN users u ON a.user_id = u.id WHERE a.user_id = ?', 
      [userId]
    );
    if (!anggota[0]) {
      return res.status(404).json({ error: 'Anggota tidak ditemukan' });
    }

    // Tambah koin
    const [result] = await connection.query(
      'UPDATE anggota SET koin = koin + ? WHERE user_id = ?',
      [amount, userId]
    );

    if (result.affectedRows === 0) {
      throw new Error('Gagal update koin');
    }

    // Log transaksi
    await connection.query(
      'INSERT INTO point_history (user_id, points, activity, description) VALUES (?, ?, ?, ?)',
      [userId, amount, 'admin_add', reason || `Admin tambah ${amount} koin`]
    );

    await connection.commit();

    const newBalance = anggota[0].koin + parseInt(amount);
    res.json({
      message: `Berhasil tambah ${amount} koin ke ${anggota[0].nama}`,
      new_balance: newBalance
    });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ error: error.message });
  } finally {
    connection.release();
  }
});

// POST ADMIN KURANGI KOIN USER
router.post('/admin/deduct-coins/:userId', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Hanya admin' });
  }

  const { userId } = req.params;
  const { amount, reason } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({ error: 'Jumlah koin harus > 0' });
  }

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // Cek saldo
    const [anggota] = await connection.query(
      'SELECT a.id, a.koin, u.nama FROM anggota a JOIN users u ON a.user_id = u.id WHERE a.user_id = ?', 
      [userId]
    );
    if (!anggota[0]) {
      return res.status(404).json({ error: 'Anggota tidak ditemukan' });
    }

    if (anggota[0].koin < amount) {
      return res.status(400).json({ error: `Koin tidak cukup. Saldo: ${anggota[0].koin}` });
    }

    // Kurangi koin
    await connection.query(
      'UPDATE anggota SET koin = koin - ? WHERE user_id = ?',
      [amount, userId]
    );

    // Log transaksi
    await connection.query(
      'INSERT INTO point_history (user_id, points, activity, description) VALUES (?, ?, ?, ?)',
      [userId, -amount, 'admin_deduct', reason || `Admin kurangi ${amount} koin`]
    );

    await connection.commit();

    const newBalance = anggota[0].koin - parseInt(amount);
    res.json({
      message: `Berhasil kurangi ${amount} koin dari ${anggota[0].nama}`,
      new_balance: newBalance
    });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ error: error.message });
  } finally {
    connection.release();
  }
});

// GET LIST USER UNTUK ADMIN KOIN MANAGEMENT
router.get('/coin-list', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Hanya admin' });
  }

  const { search, page = 1, limit = 50 } = req.query;
  const offset = (page - 1) * parseInt(limit);

  let query = `
    SELECT u.id, u.nama, u.email, u.photo_profile, u.role,
           a.nomor_anggota, a.koin,
           (SELECT COUNT(*) FROM point_history ph WHERE ph.user_id = u.id) as total_transaksi
    FROM users u
    LEFT JOIN anggota a ON u.id = a.user_id
    WHERE u.role = 'anggota' AND a.id IS NOT NULL
  `;

  const params = [];

  if (search) {
    query += ' AND (u.nama LIKE ? OR u.email LIKE ? OR a.nomor_anggota LIKE ?)';
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  query += ' ORDER BY a.koin DESC, u.created_at DESC LIMIT ? OFFSET ?';
  params.push(parseInt(limit), offset);

  try {
    const [users] = await db.query(query, params);

    // Stats
    const [[totalUsers]] = await db.query('SELECT COUNT(*) as total FROM anggota WHERE koin IS NOT NULL');
    const [[totalKoin]] = await db.query('SELECT SUM(koin) as total FROM anggota WHERE koin IS NOT NULL');
    const topKoin = users[0]?.koin || 0;
    const avgKoin = totalUsers.total > 0 ? Math.round((totalKoin.total || 0) / totalUsers.total) : 0;

    res.json({
      users,
      stats: {
        totalUsers: totalUsers.total,
        totalKoin: totalKoin.total || 0,
        avgKoin,
        topKoinHolder: topKoin
      },
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        offset
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// MOBILE - PEMBAYARAN DENGAN KOIN
// ============================================

/**
 * @swagger
 * /api/koin/test-pay:
 *   post:
 *     summary: Test - Bayar dengan Koin (No Auth)
 *     tags: [Test]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               borrowing_id:
 *                 type: integer
 *               amount:
 *                 type: integer
 *               user_id:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Test pembayaran
 */
router.post('/test-pay', async (req, res) => {
  try {
    const { borrowing_id, amount, user_id } = req.body;
    
    console.log('🧪 TEST PAY - Input:', { borrowing_id, amount, user_id });
    
    // Get borrowing data
    const [borrowing] = await db.query(
      `SELECT b.*, a.user_id, bk.judul as book_judul 
       FROM borrowings b 
       JOIN anggota a ON b.anggota_id = a.id
       JOIN books bk ON b.book_id = bk.id
       WHERE b.id = ?`,
      [borrowing_id]
    );
    
    console.log(' Borrowing data:', borrowing[0]);
    
    if (!borrowing[0]) {
      return res.status(404).json({ error: 'Data peminjaman tidak ditemukan' });
    }
    
    const b = borrowing[0];
    
    // Get coin config
    const [config] = await db.query('SELECT nilai_koin_rupiah FROM coin_config ORDER BY updated_at DESC LIMIT 1');
    const coinValue = config[0]?.nilai_koin_rupiah || 1000;
    
    console.log(' Coin value:', coinValue);
    
    // Calculate required coins
    const koinDibutuhkan = Math.ceil(b.denda / coinValue);
    
    console.log('🧮 Calculation:', {
      denda: b.denda,
      coinValue,
      koinDibutuhkan,
      amountReceived: amount
    });
    
    // Get user balance
    const [anggota] = await db.query('SELECT koin FROM anggota WHERE user_id = ?', [user_id || b.user_id]);
    
    console.log(' User balance:', anggota[0]);
    
    res.json({
      success: true,
      test_data: {
        borrowing: b,
        coin_value: coinValue,
        required_coins: koinDibutuhkan,
        user_balance: anggota[0]?.koin || 0,
        amount_received: amount,
        validation: {
          amount_correct: amount === koinDibutuhkan,
          balance_sufficient: (anggota[0]?.koin || 0) >= amount
        }
      }
    });
    
  } catch (error) {
    console.error('❌ TEST PAY Error:', error);
    res.status(500).json({ error: error.message, stack: error.stack });
  }
});

/**
 * @swagger
 * /api/koin/pay:
 *   post:
 *     summary: Mobile - Bayar dengan Koin
 *     tags: [Mobile - Koin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               borrowing_id:
 *                 type: integer
 *                 description: ID peminjaman untuk pembayaran denda
 *               amount:
 *                 type: integer
 *                 description: Jumlah koin yang akan digunakan
 *               description:
 *                 type: string
 *                 description: Deskripsi pembayaran
 *     responses:
 *       200:
 *         description: Pembayaran berhasil
 */
router.post('/pay', authMiddleware, async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    const { borrowing_id, amount, description } = req.body;
    const user_id = req.user.id;

    if (!borrowing_id || !amount || amount <= 0) {
      return res.status(400).json({ error: 'borrowing_id dan amount harus diisi dengan benar' });
    }

    // Get borrowing data
    const [borrowing] = await db.query(
      `SELECT b.*, a.user_id, bk.judul as book_judul 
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
      return res.status(403).json({ error: 'Tidak memiliki akses ke peminjaman ini' });
    }

    // Validasi denda
    if (b.denda <= 0) {
      return res.status(400).json({ error: 'Tidak ada denda yang harus dibayar' });
    }

    if (b.denda_dibayar) {
      return res.status(400).json({ error: 'Denda sudah dibayar' });
    }

    // Get coin value untuk konversi
    const [config] = await db.query('SELECT nilai_koin_rupiah FROM coin_config ORDER BY updated_at DESC LIMIT 1');
    const coinValue = config[0]?.nilai_koin_rupiah || 1000;
    
    // Hitung koin yang dibutuhkan (denda dalam rupiah / nilai per koin)
    const koinDibutuhkan = Math.ceil(b.denda / coinValue);
    
    // Validasi amount harus sesuai dengan koin yang dibutuhkan
    if (amount !== koinDibutuhkan) {
      return res.status(400).json({ 
        error: `Jumlah koin tidak sesuai. Denda: Rp ${b.denda.toLocaleString('id-ID')}, Dibutuhkan: ${koinDibutuhkan} koin`,
        required_coins: koinDibutuhkan,
        fine_amount: b.denda,
        coin_value: coinValue
      });
    }

    // Cek saldo koin
    const [anggota] = await db.query('SELECT koin FROM anggota WHERE user_id = ?', [user_id]);
    if (!anggota[0] || anggota[0].koin < amount) {
      return res.status(400).json({ 
        error: `Koin tidak cukup. Saldo: ${anggota[0]?.koin || 0}, Dibutuhkan: ${amount}`,
        current_balance: anggota[0]?.koin || 0,
        required_amount: amount
      });
    }

    await connection.beginTransaction();

    // Update borrowing
    await connection.query(
      'UPDATE borrowings SET denda_dibayar = TRUE, tanggal_bayar_denda = NOW(), metode_bayar_denda = "koin" WHERE id = ?',
      [borrowing_id]
    );

    // Kurangi saldo koin
    await connection.query(
      'UPDATE anggota SET koin = koin - ? WHERE user_id = ?',
      [amount, user_id]
    );

    // Log transaksi koin
    await connection.query(
      'INSERT INTO point_history (user_id, points, activity, description) VALUES (?, ?, ?, ?)',
      [user_id, -amount, 'payment', description || `Pembayaran denda buku "${b.book_judul}" - ${amount} koin untuk Rp ${b.denda.toLocaleString('id-ID')}`]
    );

    // Insert payment transaction (simpan dalam rupiah untuk konsistensi)
    await connection.query(
      `INSERT INTO payment_transactions 
       (user_id, borrowing_id, amount, payment_method, payment_type, payment_status, description) 
       VALUES (?, ?, ?, 'koin', 'denda', 'success', ?)`,
      [user_id, borrowing_id, b.denda, description || `Pembayaran denda via ${amount} koin untuk buku "${b.book_judul}"`]
    );

    // Insert timeline
    await connection.query(
      'INSERT INTO borrowing_timeline (borrowing_id, activity, description) VALUES (?, "bayar_denda", ?)',
      [borrowing_id, `Pembayaran denda Rp ${b.denda.toLocaleString('id-ID')} menggunakan ${amount} koin via mobile app`]
    );

    // Insert notifikasi
    await connection.query(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, "info")',
      [user_id, 'Pembayaran Berhasil', `Denda Rp ${b.denda.toLocaleString('id-ID')} untuk buku "${b.book_judul}" berhasil dibayar dengan ${amount} koin`]
    );

    await connection.commit();

    // Get updated balance
    const [updatedAnggota] = await db.query('SELECT koin FROM anggota WHERE user_id = ?', [user_id]);

    // FCM: notifikasi pembayaran berhasil
    await sendCompleteNotification(user_id, 'payment_success', {
      borrowing_id: borrowing_id.toString(),
      book_title: b.book_judul,
      amount: b.denda.toString(),
      payment_method: 'koin',
      coins_used: amount.toString()
    });

    res.json({
      success: true,
      message: 'Pembayaran denda berhasil',
      data: {
        coins_used: amount,
        fine_amount: b.denda,
        book_title: b.book_judul,
        payment_method: 'koin',
        remaining_balance: updatedAnggota[0]?.koin || 0,
        transaction_time: new Date().toISOString()
      }
    });

  } catch (error) {
    await connection.rollback();
    console.error('Coin payment error:', error);
    res.status(500).json({ error: 'Gagal memproses pembayaran koin' });
  } finally {
    connection.release();
  }
});

/**
 * @swagger
 * /api/koin/balance:
 *   get:
 *     summary: Mobile - Cek Saldo Koin
 *     tags: [Mobile - Koin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Saldo koin user
 */
router.get('/balance', authMiddleware, async (req, res) => {
  try {
    const [anggota] = await db.query(
      'SELECT koin FROM anggota WHERE user_id = ?',
      [req.user.id]
    );
    
    if (!anggota[0]) {
      return res.status(404).json({ error: 'Data anggota tidak ditemukan' });
    }

    // Get coin value
    const [config] = await db.query('SELECT nilai_koin_rupiah FROM coin_config ORDER BY updated_at DESC LIMIT 1');
    const coinValue = config[0]?.nilai_koin_rupiah || 1000;

    res.json({
      success: true,
      data: {
        balance: anggota[0].koin,
        coin_value: coinValue,
        rupiah_equivalent: anggota[0].koin * coinValue
      }
    });
  } catch (error) {
    console.error('Get balance error:', error);
    res.status(500).json({ error: 'Gagal mengambil saldo koin' });
  }
});

/**
 * @swagger
 * /api/koin/history:
 *   get:
 *     summary: Mobile - Riwayat Transaksi Koin
 *     tags: [Mobile - Koin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Halaman
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Jumlah data per halaman
 *     responses:
 *       200:
 *         description: Riwayat transaksi koin
 */
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const [history] = await db.query(
      `SELECT points, activity, description, created_at 
       FROM point_history 
       WHERE user_id = ? 
       ORDER BY created_at DESC 
       LIMIT ? OFFSET ?`,
      [req.user.id, parseInt(limit), offset]
    );

    // Get total count
    const [[count]] = await db.query(
      'SELECT COUNT(*) as total FROM point_history WHERE user_id = ?',
      [req.user.id]
    );

    res.json({
      success: true,
      data: {
        transactions: history,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count.total,
          totalPages: Math.ceil(count.total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get coin history error:', error);
    res.status(500).json({ error: 'Gagal mengambil riwayat transaksi' });
  }
});

module.exports = router;

