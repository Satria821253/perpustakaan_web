const express = require("express");
const db = require("../config/database");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

/**
 * @swagger
 * /api/points/history:
 *   get:
 *     summary: Mobile - Riwayat Poin & Koin
 *     tags: [Mobile - Points]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Riwayat poin user
 */
router.get("/history", authMiddleware, async (req, res) => {
  try {
    const [history] = await db.query(
      "SELECT * FROM point_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 50",
      [req.user.id]
    );
    res.json({ history });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/points/summary:
 *   get:
 *     summary: Mobile - Summary Poin & Koin
 *     tags: [Mobile - Points]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Total poin dan koin user
 */
router.get("/summary", authMiddleware, async (req, res) => {
  try {
    const [users] = await db.query(
      "SELECT points, koin FROM users WHERE id = ?",
      [req.user.id]
    );
    res.json(users[0]);
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

module.exports = router;
