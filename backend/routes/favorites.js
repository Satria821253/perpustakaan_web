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
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [tersedia, dipinjam]
 *         description: Filter berdasarkan ketersediaan stok (tersedia = stok > 0, dipinjam = stok = 0)
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [terbaru, terlama]
 *         description: Urutkan berdasarkan waktu ditambahkan (default = terbaru)
 *     responses:
 *       200:
 *         description: Daftar buku favorit
 *       400:
 *         description: Parameter tidak valid
 */
router.get("/", authMiddleware, async (req, res) => {
  try {
    const { status, sort } = req.query;

    // Validasi parameter status
    if (status && !['tersedia', 'dipinjam'].includes(status)) {
      return res.status(400).json({ error: "Parameter status harus 'tersedia' atau 'dipinjam'" });
    }

    // Validasi parameter sort
    if (sort && !['terbaru', 'terlama'].includes(sort)) {
      return res.status(400).json({ error: "Parameter sort harus 'terbaru' atau 'terlama'" });
    }

    // Build query dengan filter
    let query = `SELECT f.*, b.*,
                   c.name as category_name,
                   GROUP_CONCAT(DISTINCT g.name SEPARATOR ', ') as genre
                 FROM favorites f
                 JOIN books b ON f.book_id = b.id
                 LEFT JOIN categories c ON b.category_id = c.id
                 LEFT JOIN book_genres bg ON b.id = bg.book_id
                 LEFT JOIN genres g ON bg.genre_id = g.id
                 WHERE f.user_id = ?`;

    const params = [req.user.id];

    // Tambahkan filter status
    if (status === 'tersedia') {
      query += ` AND b.stok > 0`;
    } else if (status === 'dipinjam') {
      query += ` AND b.stok = 0`;
    }

    // GROUP BY wajib karena ada GROUP_CONCAT
    query += ` GROUP BY f.id`;

    // Tambahkan sorting setelah GROUP BY
    query += sort === 'terlama' ? ` ORDER BY f.created_at ASC` : ` ORDER BY f.created_at DESC`;

    const [favorites] = await db.query(query, params);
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
