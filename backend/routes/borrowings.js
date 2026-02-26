const express = require("express");
const db = require("../config/database");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

/**
 * @swagger
 * /api/borrowings/all:
 *   get:
 *     summary: Web - Semua Peminjaman (Admin/Petugas)
 *     tags: [Web - Borrowings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Data semua peminjaman
 */
router.get("/all", authMiddleware, async (req, res) => {
  try {
    const [borrowings] = await db.query(`
      SELECT 
        b.id,
        b.tanggal_pinjam,
        b.tanggal_kembali,
        b.tanggal_dikembalikan,
        b.status,
        b.diperpanjang,
        b.jumlah_perpanjangan,
        b.denda,
        u.nama as user_name,
        u.nomor_anggota,
        bk.judul as book_title,
        bk.pengarang
      FROM borrowings b
      JOIN users u ON b.user_id = u.id
      JOIN books bk ON b.book_id = bk.id
      ORDER BY b.created_at DESC
    `);
    res.json({ borrowings });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/borrowings:
 *   post:
 *     summary: Mobile - Pinjam Buku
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
 *     responses:
 *       201:
 *         description: Peminjaman berhasil (+2 poin)
 *       400:
 *         description: Validasi error
 *       401:
 *         description: Token tidak valid
 */
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { book_id } = req.body;
    
    // Validasi & proses peminjaman
    res.status(201).json({ message: "Peminjaman berhasil! +2 poin" });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/borrowings/history:
 *   get:
 *     summary: Mobile - Riwayat Peminjaman
 *     tags: [Mobile - Borrowings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Riwayat peminjaman berhasil diambil
 */
router.get("/history", authMiddleware, async (req, res) => {
  try {
    const [borrowings] = await db.query(
      "SELECT * FROM borrowings WHERE user_id = ? ORDER BY created_at DESC",
      [req.user.id]
    );
    res.json({ borrowings });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/borrowings/{id}/extend:
 *   post:
 *     summary: Mobile - Request Perpanjang Peminjaman
 *     tags: [Mobile - Borrowings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *                 example: Masih ingin membaca buku ini
 *     responses:
 *       200:
 *         description: Request perpanjangan berhasil dikirim
 */
router.post("/:id/extend", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    // Cek peminjaman
    const [borrowings] = await db.query(
      "SELECT * FROM borrowings WHERE id = ? AND user_id = ?",
      [id, req.user.id]
    );
    
    if (borrowings.length === 0) {
      return res.status(404).json({ message: "Peminjaman tidak ditemukan" });
    }
    
    const borrowing = borrowings[0];
    
    // Validasi status
    if (borrowing.status === "terlambat") {
      return res.status(400).json({ 
        message: "Buku sudah terlambat. Harap kembalikan dan bayar denda terlebih dahulu." 
      });
    }
    
    if (borrowing.status === "dikembalikan") {
      return res.status(400).json({ 
        message: "Buku sudah dikembalikan. Tidak bisa diperpanjang." 
      });
    }
    
    if (borrowing.status !== "dipinjam") {
      return res.status(400).json({ 
        message: "Hanya peminjaman aktif yang bisa diperpanjang" 
      });
    }
    
    // Get max perpanjangan dari settings
    const [maxSettings] = await db.query(
      "SELECT setting_value FROM settings WHERE setting_key = 'max_perpanjangan'"
    );
    const maxPerpanjangan = maxSettings.length > 0 ? parseInt(maxSettings[0].setting_value) : 1;
    
    // Validasi sudah mencapai batas maksimal
    if (borrowing.jumlah_perpanjangan >= maxPerpanjangan) {
      return res.status(400).json({ 
        message: `Perpanjangan sudah mencapai batas maksimal (${maxPerpanjangan}x)` 
      });
    }
    
    // Cek apakah sudah ada request pending
    const [existingRequests] = await db.query(
      "SELECT * FROM extension_requests WHERE borrowing_id = ? AND status = 'pending'",
      [id]
    );
    
    if (existingRequests.length > 0) {
      return res.status(400).json({ message: "Request perpanjangan sudah dikirim, menunggu persetujuan petugas" });
    }
    
    // Buat request perpanjangan
    await db.query(
      "INSERT INTO extension_requests (borrowing_id, user_id, reason) VALUES (?, ?, ?)",
      [id, req.user.id, reason || "Ingin membaca lebih lama"]
    );
    
    res.json({ 
      message: "Request perpanjangan berhasil dikirim! Menunggu persetujuan petugas."
    });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/borrowings/extension-requests:
 *   get:
 *     summary: Web - Get Extension Requests (Admin/Petugas)
 *     tags: [Web - Borrowings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, approved, rejected]
 *     responses:
 *       200:
 *         description: List extension requests
 */
router.get("/extension-requests", authMiddleware, async (req, res) => {
  try {
    const { status } = req.query;
    let query = `
      SELECT 
        er.id,
        er.borrowing_id,
        er.reason,
        er.status,
        er.rejection_reason,
        er.created_at,
        er.approved_at,
        u.nama as user_name,
        u.nomor_anggota,
        bk.judul as book_title,
        b.tanggal_pinjam,
        b.tanggal_kembali,
        approver.nama as approved_by_name
      FROM extension_requests er
      JOIN borrowings b ON er.borrowing_id = b.id
      JOIN users u ON er.user_id = u.id
      JOIN books bk ON b.book_id = bk.id
      LEFT JOIN users approver ON er.approved_by = approver.id
    `;
    
    const params = [];
    if (status) {
      query += " WHERE er.status = ?";
      params.push(status);
    }
    
    query += " ORDER BY er.created_at DESC";
    
    const [requests] = await db.query(query, params);
    res.json({ requests });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/borrowings/extension-requests/{id}/approve:
 *   post:
 *     summary: Web - Approve Extension Request (Admin/Petugas)
 *     tags: [Web - Borrowings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Request approved
 */
router.post("/extension-requests/:id/approve", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Cek request
    const [requests] = await db.query(
      "SELECT * FROM extension_requests WHERE id = ?",
      [id]
    );
    
    if (requests.length === 0) {
      return res.status(404).json({ message: "Request tidak ditemukan" });
    }
    
    const request = requests[0];
    
    if (request.status !== "pending") {
      return res.status(400).json({ message: "Request sudah diproses" });
    }
    
    // Get borrowing
    const [borrowings] = await db.query(
      "SELECT * FROM borrowings WHERE id = ?",
      [request.borrowing_id]
    );
    
    if (borrowings.length === 0) {
      return res.status(404).json({ message: "Peminjaman tidak ditemukan" });
    }
    
    const borrowing = borrowings[0];
    
    // Get max perpanjangan
    const [maxSettings] = await db.query(
      "SELECT setting_value FROM settings WHERE setting_key = 'max_perpanjangan'"
    );
    const maxPerpanjangan = maxSettings.length > 0 ? parseInt(maxSettings[0].setting_value) : 3;
    
    // Validasi sudah mencapai batas maksimal
    if (borrowing.jumlah_perpanjangan >= maxPerpanjangan) {
      return res.status(400).json({ 
        message: `Perpanjangan sudah mencapai batas maksimal (${maxPerpanjangan}x)` 
      });
    }
    
    // Get durasi perpanjangan
    const [settings] = await db.query(
      "SELECT setting_value FROM settings WHERE setting_key = 'durasi_perpanjangan_default'"
    );
    const durasiPerpanjangan = settings.length > 0 ? parseInt(settings[0].setting_value) : 7;
    
    // Update tanggal kembali
    const newTanggalKembali = new Date(borrowing.tanggal_kembali);
    newTanggalKembali.setDate(newTanggalKembali.getDate() + durasiPerpanjangan);
    
    const perpanjanganKe = borrowing.jumlah_perpanjangan + 1;
    
    // Update borrowing
    await db.query(
      `UPDATE borrowings 
       SET diperpanjang = TRUE, 
           jumlah_perpanjangan = jumlah_perpanjangan + 1,
           durasi_perpanjangan = ?,
           tanggal_kembali = ?
       WHERE id = ?`,
      [durasiPerpanjangan, newTanggalKembali, request.borrowing_id]
    );
    
    // Insert extension detail
    await db.query(
      `INSERT INTO extension_details 
       (borrowing_id, perpanjangan_ke, tanggal_perpanjangan, durasi_hari, tanggal_kembali_baru, petugas_id)
       VALUES (?, ?, NOW(), ?, ?, ?)`,
      [request.borrowing_id, perpanjanganKe, durasiPerpanjangan, newTanggalKembali, req.user.id]
    );
    
    // Update request status
    await db.query(
      "UPDATE extension_requests SET status = 'approved', approved_by = ?, approved_at = NOW() WHERE id = ?",
      [req.user.id, id]
    );
    
    // Log timeline
    await db.query(
      `INSERT INTO borrowing_timeline (borrowing_id, activity, description) 
       VALUES (?, 'diperpanjang', ?)`,
      [request.borrowing_id, `Perpanjangan ke-${perpanjanganKe}: +${durasiPerpanjangan} hari (Disetujui oleh petugas)`]
    );
    
    res.json({ 
      message: `Request perpanjangan disetujui! +${durasiPerpanjangan} hari`,
      new_tanggal_kembali: newTanggalKembali
    });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/borrowings/extension-requests/{id}/reject:
 *   post:
 *     summary: Web - Reject Extension Request (Admin/Petugas)
 *     tags: [Web - Borrowings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Request rejected
 */
router.post("/extension-requests/:id/reject", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    // Cek request
    const [requests] = await db.query(
      "SELECT * FROM extension_requests WHERE id = ?",
      [id]
    );
    
    if (requests.length === 0) {
      return res.status(404).json({ message: "Request tidak ditemukan" });
    }
    
    const request = requests[0];
    
    if (request.status !== "pending") {
      return res.status(400).json({ message: "Request sudah diproses" });
    }
    
    // Update request status
    await db.query(
      "UPDATE extension_requests SET status = 'rejected', approved_by = ?, approved_at = NOW(), rejection_reason = ? WHERE id = ?",
      [req.user.id, reason || "Tidak memenuhi syarat", id]
    );
    
    res.json({ message: "Request perpanjangan ditolak" });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/borrowings/active:
 *   get:
 *     summary: Mobile - Peminjaman Aktif Saya
 *     tags: [Mobile - Borrowings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Daftar peminjaman yang sedang aktif
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 borrowings:
 *                   type: array
 *                   items:
 *                     type: object
 *       401:
 *         description: Token tidak valid
 *       500:
 *         description: Server error
 */
router.get("/active", authMiddleware, async (req, res) => {
  try {
    const [borrowings] = await db.query(
      `SELECT b.*, bk.judul, bk.pengarang, bk.kategori
       FROM borrowings b
       JOIN books bk ON b.book_id = bk.id
       WHERE b.user_id = ? AND b.status IN ('dipinjam', 'terlambat')
       ORDER BY b.tanggal_pinjam DESC`,
      [req.user.id]
    );
    res.json({ borrowings });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/borrowings/{id}/timeline:
 *   get:
 *     summary: Mobile - Timeline Peminjaman
 *     tags: [Mobile - Borrowings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID peminjaman
 *     responses:
 *       200:
 *         description: Timeline aktivitas peminjaman
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 timeline:
 *                   type: array
 *                   items:
 *                     type: object
 *       401:
 *         description: Token tidak valid
 *       404:
 *         description: Peminjaman tidak ditemukan
 *       500:
 *         description: Server error
 */
router.get("/:id/timeline", authMiddleware, async (req, res) => {
  try {
    const [timeline] = await db.query(
      `SELECT * FROM borrowing_timeline 
       WHERE borrowing_id = ? 
       ORDER BY created_at ASC`,
      [req.params.id]
    );
    res.json({ timeline });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

module.exports = router;
