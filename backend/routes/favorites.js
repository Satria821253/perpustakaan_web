const express = require("express");
const db = require("../config/database");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

/**
 * @swagger
 * /api/favorites:
 *   get:
 *     summary: Mobile - Get Buku Favorit
 *     tags: [Mobile - Favorites]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Daftar buku favorit
 */
router.get("/", authMiddleware, async (req, res) => {
  try {
    const [favorites] = await db.query(
      `SELECT f.*, b.* FROM favorites f 
       JOIN books b ON f.book_id = b.id 
       WHERE f.user_id = ? ORDER BY f.created_at DESC`,
      [req.user.id]
    );
    res.json({ favorites });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/favorites:
 *   post:
 *     summary: Mobile - Tambah Favorit
 *     tags: [Mobile - Favorites]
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
 *     responses:
 *       201:
 *         description: Berhasil ditambahkan ke favorit
 */
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { book_id } = req.body;
    await db.query(
      "INSERT INTO favorites (user_id, book_id) VALUES (?, ?)",
      [req.user.id, book_id]
    );
    res.status(201).json({ message: "Ditambahkan ke favorit" });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/favorites/{book_id}:
 *   delete:
 *     summary: Mobile - Hapus Favorit
 *     tags: [Mobile - Favorites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: book_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Berhasil dihapus dari favorit
 */
router.delete("/:book_id", authMiddleware, async (req, res) => {
  try {
    await db.query(
      "DELETE FROM favorites WHERE user_id = ? AND book_id = ?",
      [req.user.id, req.params.book_id]
    );
    res.json({ message: "Dihapus dari favorit" });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/favorites/check/{book_id}:
 *   get:
 *     summary: Mobile - Cek Apakah Buku Sudah Difavoritkan
 *     tags: [Mobile - Favorites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: book_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID buku yang ingin dicek
 *     responses:
 *       200:
 *         description: Status favorit buku
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 isFavorite:
 *                   type: boolean
 *       401:
 *         description: Token tidak valid
 *       500:
 *         description: Server error
 */
router.get("/check/:book_id", authMiddleware, async (req, res) => {
  try {
    const [favorites] = await db.query(
      "SELECT id FROM favorites WHERE user_id = ? AND book_id = ?",
      [req.user.id, req.params.book_id]
    );
    res.json({ isFavorite: favorites.length > 0 });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

module.exports = router;
