const express = require("express");
const db = require("../config/database");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

/**
 * @swagger
 * /api/challenges:
 *   get:
 *     summary: Mobile - Get Challenge Aktif
 *     tags: [Mobile - Challenges]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Daftar challenge bulan ini
 */
router.get("/", authMiddleware, async (req, res) => {
  try {
    const [challenges] = await db.query(
      `SELECT c.*, 
       COALESCE(p.books_read, 0) as user_progress,
       COALESCE(p.is_completed, FALSE) as is_completed
       FROM monthly_challenges c
       LEFT JOIN user_challenge_progress p ON c.id = p.challenge_id AND p.user_id = ?
       WHERE c.is_active = TRUE AND c.month = MONTH(CURDATE()) AND c.year = YEAR(CURDATE())`,
      [req.user.id]
    );
    res.json({ challenges });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/challenges/leaderboard:
 *   get:
 *     summary: Mobile - Leaderboard Poin
 *     tags: [Mobile - Challenges]
 *     responses:
 *       200:
 *         description: Top 10 user dengan poin tertinggi
 */
router.get("/leaderboard", async (req, res) => {
  try {
    const [leaderboard] = await db.query(
      `SELECT id, nama, photo_profile, points 
       FROM users 
       WHERE role = 'anggota' 
       ORDER BY points DESC 
       LIMIT 10`
    );
    res.json({ leaderboard });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/challenges/my-progress:
 *   get:
 *     summary: Mobile - Progress Challenge Saya
 *     tags: [Mobile - Challenges]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Progress challenge user
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 progress:
 *                   type: object
 *                   properties:
 *                     books_read:
 *                       type: integer
 *                     target:
 *                       type: integer
 *                     percentage:
 *                       type: number
 *                     is_completed:
 *                       type: boolean
 *       401:
 *         description: Token tidak valid
 *       500:
 *         description: Server error
 */
router.get("/my-progress", authMiddleware, async (req, res) => {
  try {
    const [progress] = await db.query(
      `SELECT 
        COALESCE(p.books_read, 0) as books_read,
        c.target_books as target,
        COALESCE(p.is_completed, FALSE) as is_completed,
        ROUND((COALESCE(p.books_read, 0) / c.target_books) * 100, 2) as percentage
       FROM monthly_challenges c
       LEFT JOIN user_challenge_progress p ON c.id = p.challenge_id AND p.user_id = ?
       WHERE c.is_active = TRUE AND c.month = MONTH(CURDATE()) AND c.year = YEAR(CURDATE())
       LIMIT 1`,
      [req.user.id]
    );
    
    if (progress.length === 0) {
      return res.json({ 
        progress: { books_read: 0, target: 0, percentage: 0, is_completed: false } 
      });
    }
    
    res.json({ progress: progress[0] });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

module.exports = router;
