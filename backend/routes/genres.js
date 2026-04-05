const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware } = require('../middleware/auth');

/**
 * @swagger
 * /api/genres:
 *   get:
 *     summary: 📱 Mobile - Get List Genre
 *     description: Ambil daftar genre buku (Romance, Fantasy, Mystery, dll)
 *     tags: [Mobile - Books]
 *     parameters:
 *       - in: query
 *         name: active_only
 *         schema:
 *           type: string
 *           enum: [true, false]
 *           default: true
 *         description: Hanya tampilkan genre aktif
 *     responses:
 *       200:
 *         description: List genre berhasil diambil
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       name:
 *                         type: string
 *                       slug:
 *                         type: string
 *                       description:
 *                         type: string
 *                       color:
 *                         type: string
 *                       book_count:
 *                         type: integer
 *       500:
 *         description: Server error
 */
// Get all genres
router.get('/', async (req, res) => {
  try {
    const { active_only = 'true' } = req.query;
    
    let query = `
      SELECT g.*, 
        COUNT(bg.book_id) as book_count
      FROM genres g
      LEFT JOIN book_genres bg ON g.id = bg.genre_id
    `;
    
    if (active_only === 'true') {
      query += ' WHERE g.is_active = TRUE';
    }
    
    query += ' GROUP BY g.id ORDER BY g.name ASC';
    
    const [genres] = await db.execute(query);
    
    res.json({
      success: true,
      data: genres
    });
  } catch (error) {
    console.error('Error fetching genres:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil data genre'
    });
  }
});

// Get genre by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const [genres] = await db.execute(
      'SELECT * FROM genres WHERE id = ?',
      [id]
    );
    
    if (genres.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Genre tidak ditemukan'
      });
    }
    
    res.json({
      success: true,
      data: genres[0]
    });
  } catch (error) {
    console.error('Error fetching genre:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil data genre'
    });
  }
});

// Create new genre (admin only)
router.post('/', authMiddleware, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak. Hanya admin yang dapat menambah genre.'
      });
    }
    const { name, description, color } = req.body;
    
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Nama genre wajib diisi'
      });
    }
    
    // Generate slug from name
    const slug = name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
    
    const [result] = await db.execute(
      'INSERT INTO genres (name, slug, description, color) VALUES (?, ?, ?, ?)',
      [name, slug, description || null, color || '#16a34a']
    );
    
    res.status(201).json({
      success: true,
      message: 'Genre berhasil ditambahkan',
      data: {
        id: result.insertId,
        name,
        slug,
        description,
        color: color || '#16a34a'
      }
    });
  } catch (error) {
    console.error('Error creating genre:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        success: false,
        message: 'Nama genre sudah ada'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Gagal menambahkan genre'
    });
  }
});

// Update genre (admin only)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak. Hanya admin yang dapat mengubah genre.'
      });
    }
    const { id } = req.params;
    const { name, description, color, is_active } = req.body;
    
    // Check if genre exists
    const [existing] = await db.execute('SELECT * FROM genres WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Genre tidak ditemukan'
      });
    }
    
    // Generate new slug if name changed
    const slug = name ? name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '') : existing[0].slug;
    
    const [result] = await db.execute(
      'UPDATE genres SET name = ?, slug = ?, description = ?, color = ?, is_active = ? WHERE id = ?',
      [
        name || existing[0].name,
        slug,
        description !== undefined ? description : existing[0].description,
        color || existing[0].color,
        is_active !== undefined ? is_active : existing[0].is_active,
        id
      ]
    );
    
    res.json({
      success: true,
      message: 'Genre berhasil diperbarui'
    });
  } catch (error) {
    console.error('Error updating genre:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        success: false,
        message: 'Nama genre sudah ada'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Gagal memperbarui genre'
    });
  }
});

// Delete genre (admin only)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak. Hanya admin yang dapat menghapus genre.'
      });
    }
    const { id } = req.params;
    
    // Check if genre exists
    const [existing] = await db.execute('SELECT * FROM genres WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Genre tidak ditemukan'
      });
    }
    
    // Check if genre is used by any books
    const [books] = await db.execute('SELECT COUNT(*) as count FROM book_genres WHERE genre_id = ?', [id]);
    if (books[0].count > 0) {
      return res.status(400).json({
        success: false,
        message: `Genre tidak dapat dihapus karena masih digunakan oleh ${books[0].count} buku`
      });
    }
    
    await db.execute('DELETE FROM genres WHERE id = ?', [id]);
    
    res.json({
      success: true,
      message: 'Genre berhasil dihapus'
    });
  } catch (error) {
    console.error('Error deleting genre:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal menghapus genre'
    });
  }
});

// Get genre statistics
router.get('/:id/stats', async (req, res) => {
  try {
    const { id } = req.params;
    
    const [stats] = await db.execute(`
      SELECT 
        COUNT(DISTINCT b.id) as total_books,
        SUM(CASE WHEN b.status = 'tersedia' THEN 1 ELSE 0 END) as available_books,
        SUM(b.total_dipinjam) as total_borrowed,
        AVG(b.rating) as avg_rating
      FROM books b 
      JOIN book_genres bg ON b.id = bg.book_id
      WHERE bg.genre_id = ?
    `, [id]);
    
    res.json({
      success: true,
      data: {
        total_books: stats[0].total_books || 0,
        available_books: stats[0].available_books || 0,
        total_borrowed: stats[0].total_borrowed || 0,
        avg_rating: parseFloat(stats[0].avg_rating || 0).toFixed(2)
      }
    });
  } catch (error) {
    console.error('Error fetching genre stats:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil statistik genre'
    });
  }
});

module.exports = router;