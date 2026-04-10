const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware } = require('../middleware/auth');

/**
 * @swagger
 * /api/categories:
 *   get:
 *     summary: 📱 Mobile - Get List Kategori
 *     description: Ambil daftar kategori buku (Novel, Komik, Cerpen, dll)
 *     tags: [Mobile - Books]
 *     parameters:
 *       - in: query
 *         name: active_only
 *         schema:
 *           type: string
 *           enum: [true, false]
 *           default: true
 *         description: Hanya tampilkan kategori aktif
 *     responses:
 *       200:
 *         description: List kategori berhasil diambil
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
// Get all categories
router.get('/', async (req, res) => {
  try {
    const { active_only = 'true' } = req.query;
    
    let query = `
      SELECT c.*, 
        COUNT(b.id) as book_count
      FROM categories c
      LEFT JOIN books b ON c.id = b.category_id
    `;
    
    if (active_only === 'true') {
      query += ' WHERE c.is_active = TRUE';
    }
    
    query += ' GROUP BY c.id ORDER BY c.name ASC';
    
    const [categories] = await db.execute(query);
    
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil data kategori'
    });
  }
});

// Get category by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const [categories] = await db.execute(
      'SELECT * FROM categories WHERE id = ?',
      [id]
    );
    
    if (categories.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Kategori tidak ditemukan'
      });
    }
    
    res.json({
      success: true,
      data: categories[0]
    });
  } catch (error) {
    console.error('Error fetching category:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil data kategori'
    });
  }
});

// Create new category (admin only)
router.post('/', authMiddleware, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak. Hanya admin yang dapat menambah kategori.'
      });
    }
    
    const { name, description, color } = req.body;
    
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Nama kategori wajib diisi'
      });
    }
    
    // Generate slug from name
    const slug = name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
    
    const [result] = await db.execute(
      'INSERT INTO categories (name, slug, description, color) VALUES (?, ?, ?, ?)',
      [name, slug, description || null, color || '#2563eb']
    );
    
    res.status(201).json({
      success: true,
      message: 'Kategori berhasil ditambahkan',
      data: {
        id: result.insertId,
        name,
        slug,
        description,
        color: color || '#2563eb'
      }
    });
  } catch (error) {
    console.error('Error creating category:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        success: false,
        message: 'Nama kategori sudah ada'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Gagal menambahkan kategori'
    });
  }
});


// Update category (admin only)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak. Hanya admin yang dapat mengubah kategori.'
      });
    }
    
    const { id } = req.params;
    const { name, description, color, is_active } = req.body;
    
    // Check if category exists
    const [existing] = await db.execute('SELECT * FROM categories WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Kategori tidak ditemukan'
      });
    }
    
    // Generate new slug if name changed
    const slug = name ? name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '') : existing[0].slug;
    
    const [result] = await db.execute(
      'UPDATE categories SET name = ?, slug = ?, description = ?, color = ?, is_active = ? WHERE id = ?',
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
      message: 'Kategori berhasil diperbarui'
    });
  } catch (error) {
    console.error('Error updating category:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        success: false,
        message: 'Nama kategori sudah ada'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Gagal memperbarui kategori'
    });
  }
});

// Delete category (admin only)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak. Hanya admin yang dapat menghapus kategori.'
      });
    }
    
    const { id } = req.params;
    
    // Check if category exists
    const [existing] = await db.execute('SELECT * FROM categories WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Kategori tidak ditemukan'
      });
    }
    
    // Check if category is used by any books
    const [books] = await db.execute('SELECT COUNT(*) as count FROM books WHERE category_id = ?', [id]);
    if (books[0].count > 0) {
      return res.status(400).json({
        success: false,
        message: `Kategori tidak dapat dihapus karena masih digunakan oleh ${books[0].count} buku`
      });
    }
    
    await db.execute('DELETE FROM categories WHERE id = ?', [id]);
    
    res.json({
      success: true,
      message: 'Kategori berhasil dihapus'
    });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal menghapus kategori'
    });
  }
});

// Get category statistics
router.get('/:id/stats', async (req, res) => {
  try {
    const { id } = req.params;
    
    const [stats] = await db.execute(`
      SELECT 
        COUNT(*) as total_books,
        SUM(CASE WHEN status = 'tersedia' THEN 1 ELSE 0 END) as available_books,
        SUM(total_dipinjam) as total_borrowed,
        AVG(rating) as avg_rating
      FROM books 
      WHERE category_id = ?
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
    console.error('Error fetching category stats:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil statistik kategori'
    });
  }
});

module.exports = router;