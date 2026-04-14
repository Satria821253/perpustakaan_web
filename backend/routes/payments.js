const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware } = require('../middleware/auth');
const { sendCompleteNotification } = require('../utils/fcm-universal');

// ============================================
// GET DENDA BELUM LUNAS (Anggota/Petugas)
// ============================================
router.get('/unpaid-fines', authMiddleware, async (req, res) => {
  try {
    const { user_id, search } = req.query;

    let query = `
      SELECT b.id as borrowing_id, b.denda, b.tanggal_dikembalikan, b.kondisi_buku, b.status,
             bk.judul as book_judul, bk.cover_image,
             u.id as user_id, u.nama as user_nama, u.email, a.nomor_anggota, a.coins,
             DATEDIFF(b.tanggal_dikembalikan, b.tanggal_kembali) as hari_terlambat
      FROM borrowings b
      JOIN anggota a ON b.anggota_id = a.id
      JOIN users u ON a.user_id = u.id
      JOIN books bk ON b.book_id = bk.id
      WHERE b.denda > 0 AND b.denda_dibayar = FALSE
    `;

    const params = [];

    // Filter by user_id jika ada
    if (user_id) {
      query += ' AND u.id = ?';
      params.push(user_id);
    }

    // Search by nama atau nomor anggota (untuk petugas)
    if (search && (req.user.role === 'petugas' || req.user.role === 'admin')) {
      query += ' AND (u.nama LIKE ? OR a.nomor_anggota LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    // Filter by role
    if (req.user.role === 'anggota') {
      query += ' AND u.id = ?';
      params.push(req.user.id);
    }

    query += ' ORDER BY b.tanggal_dikembalikan DESC';

    const [fines] = await db.query(query, params);

    res.json({ fines });

  } catch (error) {
    console.error('Get unpaid fines error:', error);
    res.status(500).json({ error: 'Gagal mengambil data denda' });
  }
});

// ============================================
// BAYAR DENDA - TUNAI/KOIN (Petugas di Perpustakaan)
// ============================================
router.post('/pay-fine-offline', authMiddleware, async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    const { borrowing_id, payment_method } = req.body;
    const petugas_id = req.user.id;
    // payment_method: 'tunai' atau 'koin'

    // Validasi role petugas
    if (req.user.role !== 'petugas' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Hanya petugas yang bisa memproses pembayaran offline' });
    }

    if (!borrowing_id || !payment_method) {
      return res.status(400).json({ error: 'borrowing_id dan payment_method harus diisi' });
    }

    // Validasi payment_method
    if (!['tunai', 'koin'].includes(payment_method)) {
      return res.status(400).json({ error: 'Metode pembayaran harus tunai atau koin' });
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

    // Validasi denda
    if (b.denda <= 0) {
      return res.status(400).json({ error: 'Tidak ada denda yang harus dibayar' });
    }

    if (b.denda_dibayar) {
      return res.status(400).json({ error: 'Denda sudah dibayar' });
    }

    // Jika bayar dengan koin, cek saldo koin
    if (payment_method === 'koin') {
      const [anggota] = await db.query('SELECT koin FROM anggota WHERE user_id = ?', [b.user_id]);
      if (!anggota[0] || anggota[0].koin < b.denda) {
        return res.status(400).json({ 
          error: `Koin tidak cukup. Saldo: ${anggota[0]?.koin || 0}, Denda: ${b.denda}` 
        });
      }
    }

    await connection.beginTransaction();

    // Update borrowing
    await connection.query(
      'UPDATE borrowings SET denda_dibayar = TRUE, tanggal_bayar_denda = NOW(), metode_bayar_denda = ?, petugas_id = ? WHERE id = ?',
      [payment_method, petugas_id, borrowing_id]
    );

    // Jika bayar dengan koin, kurangi saldo koin
    if (payment_method === 'koin') {
      await connection.query(
        'UPDATE anggota SET koin = koin - ? WHERE user_id = ?',
        [b.denda, b.user_id]
      );
    }

    // Insert payment transaction
    await connection.query(
      `INSERT INTO payment_transactions 
       (user_id, borrowing_id, amount, payment_method, payment_type, payment_status, description) 
       VALUES (?, ?, ?, ?, 'denda', 'success', ?)`,
      [b.user_id, borrowing_id, b.denda, payment_method, `Pembayaran denda ${payment_method} di perpustakaan`]
    );

    // Insert timeline
    await connection.query(
      'INSERT INTO borrowing_timeline (borrowing_id, activity, description) VALUES (?, "bayar_denda", ?)',
      [borrowing_id, `Pembayaran denda Rp ${b.denda.toLocaleString('id')} via ${payment_method} oleh petugas`]
    );

    await connection.commit();

    // FCM: notifikasi pembayaran denda offline
    await sendCompleteNotification(b.user_id, 'payment_offline_success', {
      borrowing_id: borrowing_id.toString(),
      book_title: b.book_judul,
      amount: b.denda.toString(),
      payment_method
    });

    res.json({
      message: 'Pembayaran denda berhasil',
      amount: b.denda,
      payment_method,
      book_judul: b.book_judul
    });

  } catch (error) {
    await connection.rollback();
    console.error('Pay fine offline error:', error);
    res.status(500).json({ error: 'Gagal memproses pembayaran' });
  } finally {
    connection.release();
  }
});

// ============================================
// BAYAR DENDA - E-WALLET (Anggota via Mobile)
// ============================================
router.post('/pay-fine-online', authMiddleware, async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    const { borrowing_id, payment_method } = req.body;
    const user_id = req.user.id;
    // payment_method: 'koin', 'dana', 'gopay', 'ovo', 'shopeepay', 'qris'

    // Validasi role anggota
    if (req.user.role !== 'anggota') {
      return res.status(403).json({ error: 'Hanya anggota yang bisa bayar online' });
    }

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
      return res.status(403).json({ error: 'Tidak memiliki akses' });
    }

    // Validasi denda
    if (b.denda <= 0) {
      return res.status(400).json({ error: 'Tidak ada denda yang harus dibayar' });
    }

    if (b.denda_dibayar) {
      return res.status(400).json({ error: 'Denda sudah dibayar' });
    }

    // Jika bayar dengan koin, cek saldo koin
    if (payment_method === 'koin') {
      const [anggota] = await db.query('SELECT koin FROM anggota WHERE user_id = ?', [user_id]);
      if (!anggota[0] || anggota[0].koin < b.denda) {
        return res.status(400).json({ 
          error: `Koin tidak cukup. Saldo: ${anggota[0]?.koin || 0}, Denda: ${b.denda}` 
        });
      }
    }

    await connection.beginTransaction();

    // Jika e-wallet (bukan koin), simulasi payment gateway
    if (payment_method !== 'koin') {
      // FASE 1: Simulasi - langsung success
      // FASE 2: Nanti ganti dengan integrasi payment gateway real
      
      // Simulasi: Generate transaction ID
      const transactionId = `TRX-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      
      // Update borrowing
      await connection.query(
        'UPDATE borrowings SET denda_dibayar = TRUE, tanggal_bayar_denda = NOW(), metode_bayar_denda = ? WHERE id = ?',
        [payment_method, borrowing_id]
      );

      // Insert payment transaction
      await connection.query(
        `INSERT INTO payment_transactions 
         (user_id, borrowing_id, amount, payment_method, payment_type, payment_status, description, transaction_id) 
         VALUES (?, ?, ?, ?, 'denda', 'success', ?, ?)`,
        [user_id, borrowing_id, b.denda, payment_method, `Pembayaran denda via ${payment_method} (simulasi)`, transactionId]
      );

      // Insert timeline
      await connection.query(
        'INSERT INTO borrowing_timeline (borrowing_id, activity, description) VALUES (?, "bayar_denda", ?)',
        [borrowing_id, `Pembayaran denda Rp ${b.denda.toLocaleString('id')} via ${payment_method}`]
      );

      // Insert notifikasi
      await connection.query(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, "success")',
        [user_id, 'Pembayaran Berhasil', `Denda Rp ${b.denda.toLocaleString('id')} untuk buku "${b.book_judul}" berhasil dibayar via ${payment_method}`]
      );

      await connection.commit();

      // 🔔 KIRIM FCM NOTIFICATION SETELAH PEMBAYARAN BERHASIL
      await sendCompleteNotification(user_id, 'payment_success', {
        borrowing_id: borrowing_id.toString(),
        book_title: b.book_judul,
        amount: b.denda.toString(),
        payment_method: payment_method,
        transaction_id: transactionId || ''
      });

      return res.json({
        message: 'Pembayaran denda berhasil',
        amount: b.denda,
        payment_method,
        transaction_id: transactionId,
        book_judul: b.book_judul,
        info: 'Pembayaran berhasil (simulasi). Integrasi payment gateway akan ditambahkan di FASE 2.'
      });
    }

    // Jika bayar dengan koin
    await connection.query(
      'UPDATE borrowings SET denda_dibayar = TRUE, tanggal_bayar_denda = NOW(), metode_bayar_denda = ? WHERE id = ?',
      [payment_method, borrowing_id]
    );

    await connection.query(
      'UPDATE anggota SET koin = koin - ? WHERE user_id = ?',
      [b.denda, user_id]
    );

    await connection.query(
      `INSERT INTO payment_transactions 
       (user_id, borrowing_id, amount, payment_method, payment_type, payment_status, description) 
       VALUES (?, ?, ?, ?, 'denda', 'success', ?)`,
      [user_id, borrowing_id, b.denda, payment_method, 'Pembayaran denda via koin']
    );

    await connection.query(
      'INSERT INTO borrowing_timeline (borrowing_id, activity, description) VALUES (?, "bayar_denda", ?)',
      [borrowing_id, `Pembayaran denda Rp ${b.denda.toLocaleString('id')} via koin`]
    );

    await connection.query(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, "success")',
      [user_id, 'Pembayaran Berhasil', `Denda Rp ${b.denda.toLocaleString('id')} untuk buku "${b.book_judul}" berhasil dibayar via koin`]
    );

    await connection.commit();

    // 🔔 KIRIM FCM NOTIFICATION SETELAH PEMBAYARAN KOIN BERHASIL
    await sendCompleteNotification(user_id, 'payment_success', {
      borrowing_id: borrowing_id.toString(),
      book_title: b.book_judul,
      amount: b.denda.toString(),
      payment_method: 'koin'
    });

    res.json({
      message: 'Pembayaran denda berhasil',
      amount: b.denda,
      payment_method,
      book_judul: b.book_judul
    });

  } catch (error) {
    await connection.rollback();
    console.error('Pay fine online error:', error);
    res.status(500).json({ error: 'Gagal memproses pembayaran' });
  } finally {
    connection.release();
  }
});

// ============================================
// GET RIWAYAT PEMBAYARAN
// ============================================
router.get('/payment-history', authMiddleware, async (req, res) => {
  try {
    const { user_id, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT pt.*, 
             u.nama as user_nama, a.nomor_anggota,
             bk.judul as book_judul,
             DATE_FORMAT(pt.created_at, '%Y-%m-%d %H:%i:%s') as payment_time
      FROM payment_transactions pt
      JOIN users u ON pt.user_id = u.id
      LEFT JOIN anggota a ON u.id = a.user_id
      LEFT JOIN borrowings b ON pt.borrowing_id = b.id
      LEFT JOIN books bk ON b.book_id = bk.id
      WHERE 1=1
    `;

    const params = [];

    if (user_id) {
      query += ' AND pt.user_id = ?';
      params.push(user_id);
    }

    if (req.user.role === 'anggota') {
      query += ' AND pt.user_id = ?';
      params.push(req.user.id);
    }

    query += ' ORDER BY pt.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [payments] = await db.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM payment_transactions pt WHERE 1=1';
    const countParams = [];

    if (user_id) {
      countQuery += ' AND pt.user_id = ?';
      countParams.push(user_id);
    }

    if (req.user.role === 'anggota') {
      countQuery += ' AND pt.user_id = ?';
      countParams.push(req.user.id);
    }

    const [countResult] = await db.query(countQuery, countParams);

    res.json({
      payments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult[0].total,
        totalPages: Math.ceil(countResult[0].total / limit)
      }
    });

  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({ error: 'Gagal mengambil riwayat pembayaran' });
  }
});

// GET /api/payments/transactions (alias untuk admin dashboard)
router.get('/transactions', authMiddleware, async (req, res) => {
  try {
    const { payment_method, page = 1, limit = 100 } = req.query;
    const offset = (page - 1) * limit;

    if (req.user.role !== 'admin' && req.user.role !== 'petugas') {
      return res.status(403).json({ error: 'Akses ditolak' });
    }

    let query = `
      SELECT pt.*, 
             u.nama as user_nama, u.photo_profile, a.nomor_anggota,
             bk.judul as book_judul
      FROM payment_transactions pt
      JOIN users u ON pt.user_id = u.id
      LEFT JOIN anggota a ON u.id = a.user_id
      LEFT JOIN borrowings b ON pt.borrowing_id = b.id
      LEFT JOIN books bk ON b.book_id = bk.id
      WHERE 1=1
    `;
    const params = [];

    if (payment_method) {
      query += ' AND pt.payment_method = ?';
      params.push(payment_method);
    }

    query += ' ORDER BY pt.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [transactions] = await db.query(query, params);
    res.json({ transactions });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ error: 'Gagal mengambil data transaksi' });
  }
});

// GET /api/payments/report — laporan keuangan lengkap
router.get('/report', async (req, res) => {
  const { period = '30' } = req.query;
  const p = parseInt(period) || 30;
  try {
    const [[stats]] = await db.query(`
      SELECT
        COALESCE(SUM(CASE WHEN b.denda > 0 THEN b.denda ELSE 0 END), 0) as totalDenda,
        COALESCE(SUM(CASE WHEN b.denda > 0 AND b.denda_dibayar = 1 THEN b.denda ELSE 0 END), 0) as lunas,
        COALESCE(SUM(CASE WHEN b.denda > 0 AND b.denda_dibayar = 0 THEN b.denda ELSE 0 END), 0) as pending,
        COUNT(CASE WHEN b.denda > 0 THEN 1 END) as totalKasus
      FROM borrowings b
      WHERE b.tanggal_pinjam >= DATE_SUB(CURDATE(), INTERVAL ? DAY)`, [p]);

    const [byMethod] = await db.query(`
      SELECT payment_method, SUM(amount) as total, COUNT(*) as count
      FROM payment_transactions
      WHERE payment_status = 'success' AND created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      GROUP BY payment_method ORDER BY total DESC`, [p]);

    const [trend] = await db.query(`
      SELECT DATE_FORMAT(MIN(created_at), '%d %b') as label, SUM(amount) as total
      FROM payment_transactions
      WHERE payment_status = 'success' AND created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      GROUP BY DATE(created_at) ORDER BY DATE(created_at)`, [p]);

    const [recentRows] = await db.query(`
      SELECT pt.id, pt.amount, pt.payment_method, pt.payment_type, pt.payment_status,
             DATE_FORMAT(pt.created_at, '%d %b %Y') as tanggal,
             u.nama as anggota, bk.judul
      FROM payment_transactions pt
      JOIN users u ON pt.user_id = u.id
      LEFT JOIN borrowings b ON pt.borrowing_id = b.id
      LEFT JOIN books bk ON b.book_id = bk.id
      WHERE pt.created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      ORDER BY pt.created_at DESC LIMIT 50`, [p]);

    res.json({ stats, byMethod, trend, recentRows });
  } catch (error) {
    console.error('Payment report error:', error.message);
    res.status(500).json({ error: 'Gagal mengambil laporan keuangan', detail: error.message });
  }
});

// GET /api/payments/stats
router.get('/stats', async (req, res) => {
  const { period = '30' } = req.query;
  
  try {
    // Total denda dalam periode
    const [totalDenda] = await db.execute(`
      SELECT COALESCE(SUM(denda), 0) as total
      FROM borrowings 
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      AND denda > 0
    `, [period]);
    
    // Denda yang sudah lunas
    const [dendaLunas] = await db.execute(`
      SELECT COALESCE(SUM(denda), 0) as total
      FROM borrowings 
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      AND denda > 0 
      AND denda_dibayar = TRUE
    `, [period]);
    
    // Denda yang belum lunas (pending)
    const [dendaPending] = await db.execute(`
      SELECT COALESCE(SUM(denda), 0) as total
      FROM borrowings 
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      AND denda > 0 
      AND denda_dibayar = FALSE
    `, [period]);
    
    // Total pemasukan dari payment_transactions
    const [pemasukan] = await db.execute(`
      SELECT COALESCE(SUM(amount), 0) as total
      FROM payment_transactions 
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      AND payment_status = 'success'
    `, [period]);
    
    res.json({
      totalDenda: totalDenda[0].total,
      lunas: dendaLunas[0].total,
      pending: dendaPending[0].total,
      pemasukan: pemasukan[0].total
    });
  } catch (error) {
    console.error('Payment stats error:', error);
    res.json({
      totalDenda: 0,
      lunas: 0,
      pending: 0,
      pemasukan: 0
    });
  }
});

// TEST: Get payment history without auth
router.get('/test-history/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const [payments] = await db.query(`
      SELECT pt.*, 
             u.nama as user_nama, a.nomor_anggota,
             bk.judul as book_judul,
             DATE_FORMAT(pt.created_at, '%Y-%m-%d %H:%i:%s') as payment_time
      FROM payment_transactions pt
      JOIN users u ON pt.user_id = u.id
      LEFT JOIN anggota a ON u.id = a.user_id
      LEFT JOIN borrowings b ON pt.borrowing_id = b.id
      LEFT JOIN books bk ON b.book_id = bk.id
      WHERE pt.user_id = ?
      ORDER BY pt.created_at DESC
    `, [userId]);
    
    res.json({ payments, total: payments.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
