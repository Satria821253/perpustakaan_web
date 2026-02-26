const express = require("express");
const db = require("../config/database");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

/**
 * @swagger
 * /api/payments/denda:
 *   post:
 *     summary: Web/Mobile - Bayar Denda
 *     tags: [Payments]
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
 *               payment_method:
 *                 type: string
 *                 enum: [koin, dana, gopay, ovo, shopeepay, e-wallet]
 *     responses:
 *       200:
 *         description: Pembayaran berhasil
 */
router.post("/denda", authMiddleware, async (req, res) => {
  try {
    const { borrowing_id, payment_method } = req.body;
    
    const [borrowings] = await db.query(
      `SELECT b.*, u.koin, u.nama
       FROM borrowings b
       JOIN users u ON b.user_id = u.id
       WHERE b.id = ? AND b.user_id = ?`,
      [borrowing_id, req.user.id]
    );
    
    if (borrowings.length === 0) {
      return res.status(404).json({ message: "Peminjaman tidak ditemukan" });
    }
    
    const borrowing = borrowings[0];
    const denda = borrowing.denda;
    
    if (denda === 0) {
      return res.status(400).json({ message: "Tidak ada denda yang perlu dibayar" });
    }
    
    if (borrowing.denda_dibayar) {
      return res.status(400).json({ message: "Denda sudah dibayar" });
    }
    
    // Generate payment code untuk bayar di perpustakaan
    const paymentCode = `PAY${Date.now().toString().slice(-8)}`;
    const transactionId = `OFFLINE-${Date.now()}`;
    
    // Insert payment transaction (pending, menunggu konfirmasi petugas)
    await db.query(
      `INSERT INTO payment_transactions 
       (borrowing_id, user_id, amount, payment_method, payment_type, payment_status, transaction_id, payment_code)
       VALUES (?, ?, ?, 'perpustakaan', 'offline', 'pending', ?, ?)`,
      [borrowing_id, req.user.id, denda, transactionId, paymentCode]
    );
    
    res.json({ 
      message: "Kode pembayaran berhasil dibuat. Tunjukkan ke petugas perpustakaan.",
      payment_code: paymentCode,
      amount: denda,
      transaction_id: transactionId
    });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/payments/callback:
 *   post:
 *     summary: Payment Gateway Callback
 *     tags: [Payments]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               transaction_id:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [success, failed]
 *     responses:
 *       200:
 *         description: Callback processed
 */
router.post("/callback", async (req, res) => {
  try {
    const { transaction_id, status } = req.body;
    
    // Get payment transaction
    const [payments] = await db.query(
      "SELECT * FROM payment_transactions WHERE transaction_id = ?",
      [transaction_id]
    );
    
    if (payments.length === 0) {
      return res.status(404).json({ message: "Transaksi tidak ditemukan" });
    }
    
    const payment = payments[0];
    
    if (status === 'success') {
      // Update payment status
      await db.query(
        "UPDATE payment_transactions SET payment_status = 'success' WHERE id = ?",
        [payment.id]
      );
      
      // Update borrowing
      await db.query(
        `UPDATE borrowings 
         SET denda_dibayar = TRUE, metode_bayar_denda = ? 
         WHERE id = ?`,
        [payment.payment_method, payment.borrowing_id]
      );
      
      // Log timeline
      await db.query(
        `INSERT INTO borrowing_timeline (borrowing_id, activity, description) 
         VALUES (?, 'denda_dibayar', ?)`,
        [payment.borrowing_id, `Denda Rp ${payment.amount.toLocaleString()} dibayar via ${payment.payment_method}`]
      );
    } else {
      // Update payment status to failed
      await db.query(
        "UPDATE payment_transactions SET payment_status = 'failed' WHERE id = ?",
        [payment.id]
      );
    }
    
    res.json({ message: "Callback processed" });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/payments/history:
 *   get:
 *     summary: Mobile - Riwayat Pembayaran
 *     tags: [Mobile - Payments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Riwayat pembayaran denda
 */
router.get("/history", authMiddleware, async (req, res) => {
  try {
    const [payments] = await db.query(
      "SELECT * FROM payment_transactions WHERE user_id = ? ORDER BY created_at DESC",
      [req.user.id]
    );
    res.json({ payments });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/payments/denda/verify:
 *   post:
 *     summary: Web - Verify & Process Payment Code (Petugas)
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - payment_code
 *               - payment_method
 *             properties:
 *               payment_code:
 *                 type: string
 *               payment_method:
 *                 type: string
 *                 enum: [tunai, transfer]
 *     responses:
 *       200:
 *         description: Pembayaran berhasil
 */
router.post("/denda/verify", authMiddleware, async (req, res) => {
  try {
    const { payment_code } = req.body;
    
    const [payments] = await db.query(
      `SELECT pt.*, b.user_id, b.denda, u.nama as user_name, bk.judul as book_title
       FROM payment_transactions pt
       JOIN borrowings b ON pt.borrowing_id = b.id
       JOIN users u ON b.user_id = u.id
       JOIN books bk ON b.book_id = bk.id
       WHERE pt.payment_code = ? AND pt.payment_status = 'pending'`,
      [payment_code]
    );
    
    if (payments.length === 0) {
      return res.status(404).json({ message: "Kode pembayaran tidak valid atau sudah diproses" });
    }
    
    const payment = payments[0];
    
    // Update payment transaction (tunai di perpustakaan)
    await db.query(
      `UPDATE payment_transactions 
       SET payment_status = 'success', 
           payment_method = 'tunai',
           petugas_id = ?,
           updated_at = NOW()
       WHERE id = ?`,
      [req.user.id, payment.id]
    );
    
    // Update borrowing
    await db.query(
      "UPDATE borrowings SET denda_dibayar = TRUE, metode_bayar_denda = 'tunai' WHERE id = ?",
      [payment.borrowing_id]
    );
    
    // Log timeline
    await db.query(
      `INSERT INTO borrowing_timeline (borrowing_id, activity, description) 
       VALUES (?, 'denda_dibayar', ?)`,
      [payment.borrowing_id, `Denda Rp ${payment.amount.toLocaleString()} dibayar tunai di perpustakaan`]
    );
    
    res.json({ 
      message: "Pembayaran berhasil diverifikasi",
      amount: payment.amount,
      user_name: payment.user_name,
      book_title: payment.book_title
    });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

module.exports = router;
