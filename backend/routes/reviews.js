const express = require("express");
const db = require("../config/database");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

/**
 * @swagger
 * /api/reviews:
 *   post:
 *     summary: Mobile - Beri Review & Rating (+10 poin)
 *     tags: [Mobile - Reviews]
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
 *               - rating
 *             properties:
 *               book_id:
 *                 type: integer
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *               review:
 *                 type: string
 *     responses:
 *       201:
 *         description: Review berhasil (+10 poin)
 */
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { book_id, rating, review } = req.body;
    
    await db.query(
      "INSERT INTO book_reviews (book_id, user_id, rating, review) VALUES (?, ?, ?, ?)",
      [book_id, req.user.id, rating, review]
    );
    
    // Update user points
    await db.query("UPDATE users SET points = points + 10 WHERE id = ?", [req.user.id]);
    
    res.status(201).json({ message: "Review berhasil! +10 poin" });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/reviews/book/{book_id}:
 *   get:
 *     summary: Mobile - Get Review Buku
 *     tags: [Mobile - Reviews]
 *     parameters:
 *       - in: path
 *         name: book_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Daftar review buku
 */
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

/**
 * @swagger
 * /api/reviews/my-reviews:
 *   get:
 *     summary: Mobile - Get Review Saya
 *     tags: [Mobile - Reviews]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Daftar review yang sudah saya buat
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 reviews:
 *                   type: array
 *                   items:
 *                     type: object
 *       401:
 *         description: Token tidak valid
 *       500:
 *         description: Server error
 */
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

/**
 * @swagger
 * /api/reviews/book/{book_id}/stats:
 *   get:
 *     summary: Mobile - Get Statistik Rating Buku
 *     tags: [Mobile - Reviews]
 *     parameters:
 *       - in: path
 *         name: book_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID buku
 *     responses:
 *       200:
 *         description: Statistik rating buku
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 average_rating:
 *                   type: number
 *                 total_reviews:
 *                   type: integer
 *                 rating_distribution:
 *                   type: object
 *       500:
 *         description: Server error
 */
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
       FROM book_reviews 
       WHERE book_id = ?`,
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
        1: stats[0].rating_1
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

module.exports = router;
