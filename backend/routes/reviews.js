const express = require("express");
const db = require("../config/database");
const { authMiddleware } = require("../middleware/auth");
const { sendNotification } = require("../config/fcm");

const router = express.Router();

// ===================== ULASAN =====================

router.get("/book/:book_id", async (req, res) => {
  try {
    const [reviews] = await db.query(
      `SELECT r.*, u.nama, u.photo_profile 
       FROM book_reviews r 
       JOIN users u ON r.user_id = u.id 
       WHERE r.book_id = ? ORDER BY r.created_at DESC`,
      [req.params.book_id]
    );
    res.json({ reviews });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

router.get("/book/:book_id/stats", async (req, res) => {
  try {
    const [stats] = await db.query(
      `SELECT 
        COALESCE(AVG(rating), 0) as average_rating,
        COUNT(*) as total_reviews,
        SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) as rating_5,
        SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) as rating_4,
        SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) as rating_3,
        SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END) as rating_2,
        SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END) as rating_1
       FROM book_reviews WHERE book_id = ?`,
      [req.params.book_id]
    );
    res.json({
      average_rating: parseFloat(stats[0].average_rating).toFixed(1),
      total_reviews: stats[0].total_reviews,
      rating_distribution: {
        5: stats[0].rating_5,
        4: stats[0].rating_4,
        3: stats[0].rating_3,
        2: stats[0].rating_2,
        1: stats[0].rating_1,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

router.get("/my-reviews", authMiddleware, async (req, res) => {
  try {
    const [reviews] = await db.query(
      `SELECT r.*, b.judul, b.pengarang, b.kategori 
       FROM book_reviews r 
       JOIN books b ON r.book_id = b.id 
       WHERE r.user_id = ? ORDER BY r.created_at DESC`,
      [req.user.id]
    );
    res.json({ reviews });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

// POST kirim ulasan baru
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { book_id, rating, review } = req.body;

    const [result] = await db.query(
      "INSERT INTO book_reviews (book_id, user_id, rating, review) VALUES (?, ?, ?, ?)",
      [book_id, req.user.id, rating, review]
    );

    await db.query("UPDATE users SET points = points + 10 WHERE id = ?", [req.user.id]);

    // Kirim notifikasi ke admin
    const [book] = await db.query("SELECT judul FROM books WHERE id = ?", [book_id]);
    const [sender] = await db.query("SELECT nama FROM users WHERE id = ?", [req.user.id]);
    const [admins] = await db.query("SELECT id, fcm_token FROM users WHERE role = 'admin'");
    const { sendNotification } = require("../config/fcm");

    for (const admin of admins) {
      const title = `${sender[0].nama} memberikan ulasan`;
      const message = `Buku: ${book[0].judul} - Rating: ${rating} bintang`;

      await db.query(
        "INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)",
        [admin.id, title, message, "info"]
      );

      await sendNotification(
        admin.fcm_token,
        title + " ⭐",
        message,
        { type: "new_review", book_id: String(book_id), review_id: String(result.insertId) }
      );
    }

    res.status(201).json({ message: "Ulasan berhasil dikirim! +10 poin", id: result.insertId });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

// PUT edit ulasan
router.put("/review/:id", authMiddleware, async (req, res) => {
  try {
    const { rating, review } = req.body;

    const [existing] = await db.query(
      "SELECT id FROM book_reviews WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id]
    );

    if (existing.length === 0) {
      return res.status(403).json({ message: "Ulasan tidak ditemukan atau bukan milik kamu" });
    }

    await db.query(
      "UPDATE book_reviews SET rating = ?, review = ?, updated_at = NOW() WHERE id = ?",
      [rating, review, req.params.id]
    );

    res.json({ message: "Ulasan berhasil diperbarui" });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

// DELETE hapus ulasan
router.delete("/review/:id", authMiddleware, async (req, res) => {
  try {
    const [existing] = await db.query(
      "SELECT id FROM book_reviews WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id]
    );

    if (existing.length === 0) {
      return res.status(403).json({ message: "Ulasan tidak ditemukan atau bukan milik kamu" });
    }

    await db.query("DELETE FROM book_reviews WHERE id = ?", [req.params.id]);

    res.json({ message: "Ulasan berhasil dihapus" });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

// ===================== LAPORAN ULASAN =====================

// POST lapor ulasan
router.post("/review/:id/report", authMiddleware, async (req, res) => {
  try {
    const { reason, description } = req.body;

    // Tidak bisa lapor ulasan sendiri
    const [review] = await db.query(
      "SELECT user_id FROM book_reviews WHERE id = ?",
      [req.params.id]
    );

    if (review.length === 0) {
      return res.status(404).json({ message: "Ulasan tidak ditemukan" });
    }

    if (review[0].user_id === req.user.id) {
      return res.status(400).json({ message: "Tidak bisa melaporkan ulasan sendiri" });
    }

    await db.query(
      "INSERT INTO review_reports (review_id, reporter_id, reason, description) VALUES (?, ?, ?, ?)",
      [req.params.id, req.user.id, reason, description]
    );

    res.status(201).json({ message: "Laporan berhasil dikirim" });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ message: "Kamu sudah pernah melaporkan ulasan ini" });
    }
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

// ===================== BALASAN =====================

// GET semua balasan dari 1 ulasan
router.get("/review/:review_id/replies", async (req, res) => {
  try {
    const [replies] = await db.query(
      `SELECT rr.*, u.nama, u.photo_profile
       FROM review_replies rr
       JOIN users u ON rr.user_id = u.id
       WHERE rr.review_id = ? ORDER BY rr.created_at ASC`,
      [req.params.review_id]
    );
    res.json({ replies });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

// POST kirim balasan + notifikasi ke pemilik ulasan
router.post("/review/:review_id/replies", authMiddleware, async (req, res) => {
  try {
    const { reply } = req.body;
    const review_id = req.params.review_id;

    // Ambil pemilik ulasan + book_id
    const [review] = await db.query(
      "SELECT user_id, book_id FROM book_reviews WHERE id = ?",
      [review_id]
    );

    if (review.length === 0) {
      return res.status(404).json({ message: "Ulasan tidak ditemukan" });
    }

    const [result] = await db.query(
      "INSERT INTO review_replies (review_id, user_id, reply) VALUES (?, ?, ?)",
      [review_id, req.user.id, reply]
    );

    // Kirim notifikasi ke pemilik ulasan + semua yang pernah reply (kecuali diri sendiri)
    const ownerUserId = review[0].user_id;
    const [sender] = await db.query("SELECT nama FROM users WHERE id = ?", [req.user.id]);
    
    // Ambil semua user yang pernah reply di ulasan ini (unique)
    const [previousRepliers] = await db.query(
      "SELECT DISTINCT user_id FROM review_replies WHERE review_id = ? AND user_id != ?",
      [review_id, req.user.id]
    );
    
    // Gabungkan owner + previous repliers, exclude diri sendiri
    const notifyUserIds = new Set();
    if (ownerUserId !== req.user.id) {
      notifyUserIds.add(ownerUserId);
    }
    previousRepliers.forEach(r => {
      if (r.user_id !== req.user.id) {
        notifyUserIds.add(r.user_id);
      }
    });
    
    // Kirim notifikasi ke semua user
    for (const userId of notifyUserIds) {
      const [user] = await db.query("SELECT fcm_token FROM users WHERE id = ?", [userId]);
      
      const isOwner = userId === ownerUserId;
      
      // Bersihkan teks reply dari quote (ambil setelah \n)
      let cleanReply = reply;
      if (reply.includes('\n')) {
        const parts = reply.split('\n');
        cleanReply = parts[parts.length - 1].trim();
      }
      
      const title = isOwner 
        ? `${sender[0].nama} membalas ulasanmu 💬` 
        : `${sender[0].nama} membalas komentarmu 💬`;
      const shortReply = cleanReply.substring(0, 50) + (cleanReply.length > 50 ? "..." : "");
      const message = shortReply;
      
      await db.query(
        "INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)",
        [userId, title, message, "info"]
      );
      
      const fcmMessage = cleanReply.substring(0, 80) + (cleanReply.length > 80 ? "..." : "");
      await sendNotification(
        user[0]?.fcm_token,
        title,
        fcmMessage,
        { type: "reply", review_id: String(review_id), book_id: String(review[0].book_id) }
      );
    }

    res.status(201).json({ message: "Balasan berhasil dikirim", id: result.insertId });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

// PUT edit balasan
router.put("/reply/:id", authMiddleware, async (req, res) => {
  try {
    const { reply } = req.body;

    const [existing] = await db.query(
      "SELECT id FROM review_replies WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id]
    );

    if (existing.length === 0) {
      return res.status(403).json({ message: "Balasan tidak ditemukan atau bukan milik kamu" });
    }

    await db.query(
      "UPDATE review_replies SET reply = ?, updated_at = NOW() WHERE id = ?",
      [reply, req.params.id]
    );

    res.json({ message: "Balasan berhasil diperbarui" });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

// DELETE hapus balasan
router.delete("/reply/:id", authMiddleware, async (req, res) => {
  try {
    const [existing] = await db.query(
      "SELECT id FROM review_replies WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id]
    );

    if (existing.length === 0) {
      return res.status(403).json({ message: "Balasan tidak ditemukan atau bukan milik kamu" });
    }

    await db.query("DELETE FROM review_replies WHERE id = ?", [req.params.id]);

    res.json({ message: "Balasan berhasil dihapus" });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

module.exports = router;
