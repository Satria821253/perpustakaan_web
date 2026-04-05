const express = require("express");
const db = require("../config/database");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

/**
 * @swagger
 * /api/points/summary:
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
    const [users] = await db.query(
      "SELECT koin FROM users WHERE id = ?",
      [req.user.id]
    );
    res.json(users[0]);
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

module.exports = router;
