const express = require("express");
const db = require("../config/database");
const { authMiddleware } = require("../middleware/auth");
const { coverUpload, previewUpload } = require("../middleware/upload");
const fs = require('fs');
const pdfParse = require('pdf-parse');
const aiRecommendation = require('../services/aiRecommendation');

const router = express.Router();

/**
 * @swagger
 * /api/books:
 *   post:
 *     summary: Admin - Tambah Buku Baru
 *     tags: [Admin - Books]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - judul
 *               - pengarang
 *               - kategori
 *               - stok
 *             properties:
 *               judul:
 *                 type: string
 *               pengarang:
 *                 type: string
 *               penerbit:
 *                 type: string
 *               tahun_terbit:
 *                 type: integer
 *               isbn:
 *                 type: string
 *               kategori:
 *                 type: string
 *                 enum: [novel, komik, cerpen, majalah, ensiklopedia, buku_pelajaran, biografi]
 *               genre:
 *                 type: string
 *               deskripsi:
 *                 type: string
 *               stok:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Buku berhasil ditambahkan
 *       400:
 *         description: Data tidak valid
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { judul, pengarang, penerbit, tahun_terbit, isbn, category_id, genre_ids, deskripsi, stok, cover_image, preview_pdf, jumlah_halaman } = req.body;
    
    // Validasi
    if (!judul || !pengarang || !category_id || !stok) {
      return res.status(400).json({ message: "Judul, pengarang, kategori, dan stok wajib diisi" });
    }
    
    // Cek role admin/petugas
    if (req.user.role !== 'admin' && req.user.role !== 'petugas') {
      return res.status(403).json({ message: "Akses ditolak" });
    }
    
    // Tentukan status berdasarkan stok
    const status = stok > 0 ? 'tersedia' : 'habis';
    
    const [result] = await db.query(
      "INSERT INTO books (judul, pengarang, penerbit, tahun_terbit, isbn, category_id, deskripsi, stok, status, cover_image, preview_pdf, jumlah_halaman) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [judul, pengarang, penerbit || null, tahun_terbit || null, isbn || null, category_id, deskripsi || null, stok, status, cover_image || null, preview_pdf || null, jumlah_halaman || 0]
    );
    
    const bookId = result.insertId;
    
    // Insert genres if provided
    if (genre_ids && Array.isArray(genre_ids) && genre_ids.length > 0) {
      const genreValues = genre_ids.map(genreId => [bookId, genreId]);
      await db.query(
        "INSERT INTO book_genres (book_id, genre_id) VALUES ?",
        [genreValues]
      );
    }
    
    // Log audit
    try {
      await db.query(
        "INSERT INTO audit_logs (user_id, action, table_name, record_id, description) VALUES (?, 'create', 'books', ?, ?)",
        [req.user.id, result.insertId, judul]
      );
    } catch (logError) {
      console.log('Audit log error:', logError);
    }
    
    res.status(201).json({ 
      message: "Buku berhasil ditambahkan",
      bookId: bookId 
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: "ISBN sudah terdaftar" });
    }
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/books/upload-cover:
 *   post:
 *     summary: Admin - Upload Cover Buku
 *     tags: [Admin - Books]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - cover
 *             properties:
 *               cover:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Cover berhasil diupload
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */


router.post('/upload-cover', authMiddleware, coverUpload.single('cover'), async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'petugas') {
      return res.status(403).json({ message: 'Akses ditolak' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'File cover wajib diupload' });
    }

    const coverUrl = `/uploads/covers/${req.file.filename}`;

    res.json({
      message: 'Cover berhasil diupload',
      coverUrl: `http://localhost:5000${coverUrl}`,
      filename: req.file.filename
    });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
});

/**
 * @swagger
 * /api/books/upload-preview:
 *   post:
 *     summary: Admin - Upload Preview PDF Buku
 *     tags: [Admin - Books]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - preview
 *             properties:
 *               preview:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Preview berhasil diupload
 */


router.post('/upload-preview', authMiddleware, previewUpload.single('preview'), async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'petugas') {
      return res.status(403).json({ message: 'Akses ditolak' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'File PDF wajib diupload' });
    }

    const previewUrl = `/uploads/previews/${req.file.filename}`;
    
    // Baca jumlah halaman PDF
    let numPages = 0;
    try {
      const dataBuffer = fs.readFileSync(req.file.path);
      const pdfData = await pdfParse(dataBuffer);
      numPages = pdfData.numpages;
    } catch (error) {
      console.log('Gagal membaca PDF:', error.message);
    }

    res.json({
      message: 'Preview PDF berhasil diupload',
      previewUrl: `http://localhost:5000${previewUrl}`,
      filename: req.file.filename,
      numPages
    });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
});

/**
 * @swagger
 * /api/books/stats/summary:
 *   get:
 *     summary: Admin - Get Book Statistics
 *     tags: [Admin - Books]
 *     responses:
 *       200:
 *         description: Book statistics
 */
/**
 * @swagger
 * /api/books/analytics:
 *   get:
 *     summary: Admin - Get Book Analytics
 *     tags: [Admin - Books]
 *     responses:
 *       200:
 *         description: Book analytics data
 */
router.get("/analytics", async (req, res) => {
  try {
    // Top rated books
    const [topRated] = await db.query(`
      SELECT id, judul, pengarang, rating, total_rating, cover_image
      FROM books 
      WHERE rating >= 4.0 AND total_rating >= 3
      ORDER BY rating DESC, total_rating DESC 
      LIMIT 10
    `);
    
    // Most popular books
    const [mostPopular] = await db.query(`
      SELECT id, judul, pengarang, total_dipinjam, cover_image
      FROM books 
      WHERE total_dipinjam > 0
      ORDER BY total_dipinjam DESC 
      LIMIT 10
    `);
    
    // Most read books
    const [mostRead] = await db.query(`
      SELECT id, judul, pengarang, total_dibaca, cover_image
      FROM books 
      WHERE total_dibaca > 0
      ORDER BY total_dibaca DESC 
      LIMIT 10
    `);
    
    // Monthly borrowing trend (last 6 months)
    const [monthlyTrend] = await db.query(`
      SELECT 
        DATE_FORMAT(tanggal_pinjam, '%Y-%m') as month,
        COUNT(*) as total_borrowings
      FROM borrowings 
      WHERE tanggal_pinjam >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
      GROUP BY DATE_FORMAT(tanggal_pinjam, '%Y-%m')
      ORDER BY month ASC
    `);
    
    // Category distribution
    const [categoryDistribution] = await db.query(`
      SELECT c.name as category, COUNT(b.id) as count
      FROM books b
      LEFT JOIN categories c ON b.category_id = c.id
      WHERE b.status != 'rusak'
      GROUP BY c.name
      ORDER BY count DESC
    `);
    
    res.json({
      topRated,
      mostPopular,
      mostRead,
      monthlyTrend,
      categoryDistribution
    });
  } catch (error) {
    console.error('Analytics API Error:', error);
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});
router.get("/stats/summary", async (req, res) => {
  try {
    const [totalResult] = await db.query("SELECT COUNT(*) as total FROM books WHERE status != 'rusak'");
    const [tersediaResult] = await db.query("SELECT COUNT(*) as tersedia FROM books WHERE status = 'tersedia'");
    const [dipinjamResult] = await db.query("SELECT SUM(total_dipinjam) as dipinjam FROM books");
    const [kritisResult] = await db.query("SELECT COUNT(*) as kritis FROM books WHERE stok <= 2 AND stok > 0");
    const [categoryResult] = await db.query("SELECT c.name as kategori, COUNT(*) as count FROM books b LEFT JOIN categories c ON b.category_id = c.id WHERE b.status != 'rusak' GROUP BY c.name");
    
    const categoryStats = {};
    categoryResult.forEach(row => {
      categoryStats[row.kategori] = row.count;
    });
    
    res.json({
      total: totalResult[0].total,
      tersedia: tersediaResult[0].tersedia,
      dipinjam: dipinjamResult[0].dipinjam || 0,
      kritis: kritisResult[0].kritis,
      categoryStats
    });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/books:
 *   get:
 *     summary: Mobile - Get Daftar Buku (Katalog Buku Terbaru)
 *     description: |
 *       Ambil daftar buku dengan filter kategori, sort, dan search.
 *       
 *       **Untuk katalog buku terbaru di home mobile:**
 *       - Gunakan parameter `sort=newest&limit=10`
 *       - Contoh: `/api/books?sort=newest&limit=10`
 *       
 *       **Opsi sorting:**
 *       - `newest` = Buku terbaru (berdasarkan created_at)
 *       - `popular` = Buku paling populer (berdasarkan total_dipinjam)
 *       - `rating` = Buku rating tertinggi
 *       - `most_read` = Buku paling banyak dibaca
 *     tags: [Mobile - Books]
 *     parameters:
 *       - in: query
 *         name: kategori
 *         schema:
 *           type: string
 *           enum: [novel, komik, cerpen, majalah, ensiklopedia, buku_pelajaran, biografi]
 *         description: Filter berdasarkan kategori (opsional)
 *         example: novel
 *       - in: query
 *         name: genre
 *         schema:
 *           type: string
 *         description: Filter berdasarkan genre slug (opsional)
 *         example: romance
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [popular, newest, rating, most_read]
 *           default: newest
 *         description: Sorting buku
 *         example: newest
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Cari berdasarkan judul, pengarang, atau ISBN
 *         example: Harry Potter
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [tersedia, dipinjam, habis]
 *         description: Filter berdasarkan status buku
 *         example: tersedia
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Halaman (pagination)
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Jumlah data per halaman
 *         example: 10
 *     responses:
 *       200:
 *         description: Daftar buku berhasil diambil
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 books:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       judul:
 *                         type: string
 *                         example: "Harry Potter and the Philosopher's Stone"
 *                       pengarang:
 *                         type: string
 *                         example: "J.K. Rowling"
 *                       penerbit:
 *                         type: string
 *                         example: "Gramedia Pustaka Utama"
 *                       tahun_terbit:
 *                         type: integer
 *                         example: 2020
 *                       isbn:
 *                         type: string
 *                         example: "978-602-03-1234-5"
 *                       category_name:
 *                         type: string
 *                         example: "Novel"
 *                       genre:
 *                         type: string
 *                         example: "Fantasy, Adventure"
 *                       deskripsi:
 *                         type: string
 *                         example: "Kisah petualangan Harry Potter..."
 *                       stok:
 *                         type: integer
 *                         example: 5
 *                       status:
 *                         type: string
 *                         enum: [tersedia, dipinjam, habis, rusak]
 *                         example: "tersedia"
 *                       rating:
 *                         type: number
 *                         format: float
 *                         example: 4.5
 *                       total_rating:
 *                         type: integer
 *                         example: 120
 *                       total_dipinjam:
 *                         type: integer
 *                         example: 350
 *                       total_dibaca:
 *                         type: integer
 *                         example: 450
 *                       cover_image:
 *                         type: string
 *                         example: "/uploads/covers/harry-potter.jpg"
 *                       preview_pdf:
 *                         type: string
 *                         example: "/uploads/previews/harry-potter-preview.pdf"
 *                       jumlah_halaman:
 *                         type: integer
 *                         example: 320
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-01-15T10:30:00.000Z"
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     limit:
 *                       type: integer
 *                       example: 10
 *                     total:
 *                       type: integer
 *                       example: 150
 *             example:
 *               books:
 *                 - id: 1
 *                   judul: "Harry Potter and the Philosopher's Stone"
 *                   pengarang: "J.K. Rowling"
 *                   penerbit: "Gramedia Pustaka Utama"
 *                   tahun_terbit: 2020
 *                   isbn: "978-602-03-1234-5"
 *                   category_name: "Novel"
 *                   genre: "Fantasy, Adventure"
 *                   deskripsi: "Kisah petualangan Harry Potter di dunia sihir"
 *                   stok: 5
 *                   status: "tersedia"
 *                   rating: 4.5
 *                   total_rating: 120
 *                   total_dipinjam: 350
 *                   total_dibaca: 450
 *                   cover_image: "/uploads/covers/harry-potter.jpg"
 *                   preview_pdf: "/uploads/previews/harry-potter-preview.pdf"
 *                   jumlah_halaman: 320
 *                   created_at: "2024-01-15T10:30:00.000Z"
 *                 - id: 2
 *                   judul: "Laskar Pelangi"
 *                   pengarang: "Andrea Hirata"
 *                   penerbit: "Bentang Pustaka"
 *                   tahun_terbit: 2019
 *                   isbn: "978-602-03-5678-9"
 *                   category_name: "Novel"
 *                   genre: "Fiksi, Inspiratif"
 *                   deskripsi: "Kisah inspiratif anak-anak Belitung"
 *                   stok: 3
 *                   status: "tersedia"
 *                   rating: 4.8
 *                   total_rating: 200
 *                   total_dipinjam: 500
 *                   total_dibaca: 600
 *                   cover_image: "/uploads/covers/laskar-pelangi.jpg"
 *                   preview_pdf: null
 *                   jumlah_halaman: 280
 *                   created_at: "2024-01-14T08:20:00.000Z"
 *               pagination:
 *                 page: 1
 *                 limit: 10
 *                 total: 150
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Terjadi kesalahan"
 *                 error:
 *                   type: string
 *                   example: "Database connection failed"
 */
router.get("/", async (req, res) => {
  try {
    const { kategori, genre, sort = 'newest', search, status, page = 1, limit = 20 } = req.query;
    
    // Check if book has any genre relationships in new table
    let useNewTables = false;
    try {
      const [genreCheck] = await db.query("SELECT COUNT(*) as count FROM book_genres");
      useNewTables = genreCheck[0].count > 0;
    } catch (error) {
      useNewTables = false;
    }
    
    let query, params = [];
    
    if (useNewTables) {
      // Use new table structure
      query = `
        SELECT DISTINCT b.*, c.name as category_name,
          GROUP_CONCAT(DISTINCT g.name SEPARATOR ', ') as genre,
          GROUP_CONCAT(DISTINCT g.id) as genre_ids
        FROM books b 
        LEFT JOIN categories c ON b.category_id = c.id 
        LEFT JOIN book_genres bg ON b.id = bg.book_id
        LEFT JOIN genres g ON bg.genre_id = g.id
        WHERE b.status != 'rusak'
      `;
      
      if (kategori) {
        query += " AND c.slug = ?";
        params.push(kategori);
      }
      
      if (genre) {
        query += " AND EXISTS (SELECT 1 FROM book_genres bg2 JOIN genres g2 ON bg2.genre_id = g2.id WHERE bg2.book_id = b.id AND g2.slug = ?)";
        params.push(genre);
      }
    } else {
      // Fallback to old table structure
      query = `
        SELECT b.*, b.kategori as category_name, b.genre as genre_names
        FROM books b 
        WHERE b.status != 'rusak'
      `;
      
      if (kategori) {
        query += " AND b.kategori = ?";
        params.push(kategori);
      }
      
      if (genre) {
        // Convert genre slug to proper case for matching
        const genreMap = {
          'romance': 'Romance',
          'fiksi': 'Fiksi',
          'fantasy': 'Fantasy',
          'mystery': 'Mystery',
          'thriller': 'Thriller',
          'horror': 'Horror',
          'sci-fi': 'Sci-Fi',
          'remaja': 'Remaja',
          'anak-anak': 'Anak-anak',
          'sejarah': 'Sejarah',
          'pendidikan': 'Pendidikan',
          'agama': 'Agama'
        };
        const genreName = genreMap[genre] || genre;
        query += " AND b.genre LIKE ?";
        params.push(`%${genreName}%`);
      }
    }
    
    if (status) {
      query += " AND b.status = ?";
      params.push(status);
    }
    
    if (search) {
      query += " AND (b.judul LIKE ? OR b.pengarang LIKE ? OR b.isbn LIKE ?)";
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    
    if (useNewTables) {
      query += " GROUP BY b.id";
    }
    
    // Sorting
    if (sort === 'popular') {
      query += " ORDER BY b.total_dipinjam DESC";
    } else if (sort === 'rating') {
      query += " ORDER BY b.rating DESC, b.total_rating DESC";
    } else if (sort === 'most_read') {
      query += " ORDER BY b.total_dibaca DESC";
    } else {
      query += " ORDER BY b.created_at DESC";
    }
    
    // Pagination
    const offset = (page - 1) * limit;
    query += ` LIMIT ${limit} OFFSET ${offset}`;
    
    console.log('Using new tables:', useNewTables);
    console.log('Query:', query);
    console.log('Params:', params);
    
    const [books] = await db.query(query, params);
    
    // Count total
    let countQuery, countParams = [];
    
    if (useNewTables) {
      countQuery = `
        SELECT COUNT(DISTINCT b.id) as total 
        FROM books b 
        LEFT JOIN categories c ON b.category_id = c.id 
        LEFT JOIN book_genres bg ON b.id = bg.book_id
        LEFT JOIN genres g ON bg.genre_id = g.id
        WHERE b.status != 'rusak'
      `;
      
      if (kategori) {
        countQuery += " AND c.slug = ?";
        countParams.push(kategori);
      }
      
      if (genre) {
        countQuery += " AND EXISTS (SELECT 1 FROM book_genres bg2 JOIN genres g2 ON bg2.genre_id = g2.id WHERE bg2.book_id = b.id AND g2.slug = ?)";
        countParams.push(genre);
      }
    } else {
      countQuery = `
        SELECT COUNT(*) as total 
        FROM books b 
        WHERE b.status != 'rusak'
      `;
      
      if (kategori) {
        countQuery += " AND b.kategori = ?";
        countParams.push(kategori);
      }
      
      if (genre) {
        const genreMap = {
          'romance': 'Romance',
          'fiksi': 'Fiksi',
          'fantasy': 'Fantasy',
          'mystery': 'Mystery',
          'thriller': 'Thriller',
          'horror': 'Horror',
          'sci-fi': 'Sci-Fi',
          'remaja': 'Remaja',
          'anak-anak': 'Anak-anak',
          'sejarah': 'Sejarah',
          'pendidikan': 'Pendidikan',
          'agama': 'Agama'
        };
        const genreName = genreMap[genre] || genre;
        countQuery += " AND b.genre LIKE ?";
        countParams.push(`%${genreName}%`);
      }
    }
    
    if (status) {
      countQuery += " AND b.status = ?";
      countParams.push(status);
    }
    
    if (search) {
      countQuery += " AND (b.judul LIKE ? OR b.pengarang LIKE ? OR b.isbn LIKE ?)";
      countParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    
    const [countResult] = await db.query(countQuery, countParams);
    
    res.json({
      books,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult[0].total
      }
    });
  } catch (error) {
    console.error('Books API Error:', error);
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/books/recommendations:
 *   get:
 *     summary: Mobile - Rekomendasi Buku Untukmu
 *     tags: [Mobile - Books]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Buku rekomendasi berdasarkan preferensi user
 */
router.get("/recommendations/for-you", authMiddleware, async (req, res) => {
  try {
    console.log('[REKOMENDASI] user_id:', req.user.id);
    // Ambil preferensi user
    const [prefs] = await db.query(
      "SELECT preference_type, preference_value FROM user_preferences WHERE user_id = ?",
      [req.user.id]
    );

    if (prefs.length === 0) {
      // Jika belum ada preferensi, gunakan AI recommendation
      console.log('[AI RECOMMENDATION] User belum isi preferensi, menggunakan AI...');
      const books = await aiRecommendation.getRecommendationsForUser(req.user.id);
      return res.json({ 
        books, 
        message: books.length > 0 ? "Rekomendasi berdasarkan AI" : "Lengkapi preferensi untuk rekomendasi lebih personal"
      });
    }

    // Kelompokkan preferensi
    const kategoriPrefs = [];
    const genrePrefs = [];
    const pengarangPrefs = [];

    prefs.forEach(p => {
      if (p.preference_type === 'kategori') kategoriPrefs.push(p.preference_value);
      if (p.preference_type === 'genre') genrePrefs.push(p.preference_value);
      if (p.preference_type === 'pengarang') pengarangPrefs.push(p.preference_value);
    });

    // Ambil buku yang sudah pernah dipinjam (exclude)
    const [borrowed] = await db.query(
      `SELECT DISTINCT b.book_id FROM borrowings b
       JOIN anggota a ON b.anggota_id = a.id
       WHERE a.user_id = ?`,
      [req.user.id]
    );
    const borrowedIds = borrowed.map(b => b.book_id);

    // Query rekomendasi
    let scoreParts = [];
    const params = [];

    if (kategoriPrefs.length > 0) {
      scoreParts.push(`CASE WHEN c.slug IN (${kategoriPrefs.map(() => '?').join(',')}) THEN 3 ELSE 0 END`);
      params.push(...kategoriPrefs);
    }

    if (pengarangPrefs.length > 0) {
      scoreParts.push(`CASE WHEN b.pengarang IN (${pengarangPrefs.map(() => '?').join(',')}) THEN 2 ELSE 0 END`);
      params.push(...pengarangPrefs);
    }

    if (genrePrefs.length > 0) {
      scoreParts.push(`CASE WHEN EXISTS (SELECT 1 FROM book_genres bg2 JOIN genres g2 ON bg2.genre_id = g2.id WHERE bg2.book_id = b.id AND g2.slug IN (${genrePrefs.map(() => '?').join(',')})) THEN 2 ELSE 0 END`);
      params.push(...genrePrefs);
    }

    const scoreFormula = scoreParts.length > 0 ? scoreParts.join(' + ') : '0';

    let query = `
      SELECT DISTINCT b.*, c.name as category_name,
        GROUP_CONCAT(DISTINCT g.name SEPARATOR ', ') as genre,
        (${scoreFormula}) as relevance_score
      FROM books b
      LEFT JOIN categories c ON b.category_id = c.id
      LEFT JOIN book_genres bg ON b.id = bg.book_id
      LEFT JOIN genres g ON bg.genre_id = g.id
      WHERE b.status = 'tersedia'
    `;

    if (borrowedIds.length > 0) {
      query += ` AND b.id NOT IN (${borrowedIds.join(',')})`;
    }

    query += ` GROUP BY b.id HAVING relevance_score > 0 ORDER BY relevance_score DESC, b.rating DESC, b.total_dipinjam DESC LIMIT 20`;

    const [books] = await db.query(query, params);

    res.json({ books });
  } catch (error) {
    console.error('Recommendations error:', error);
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/books/{id}:
 *   get:
 *     summary: Mobile - Get Detail Buku
 *     description: Ambil detail lengkap buku berdasarkan ID
 *     tags: [Mobile - Books]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID buku
 *         example: 1
 *     responses:
 *       200:
 *         description: Detail buku berhasil diambil
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 book:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     judul:
 *                       type: string
 *                       example: "Harry Potter and the Philosopher's Stone"
 *                     pengarang:
 *                       type: string
 *                       example: "J.K. Rowling"
 *                     penerbit:
 *                       type: string
 *                       example: "Gramedia Pustaka Utama"
 *                     tahun_terbit:
 *                       type: integer
 *                       example: 2020
 *                     isbn:
 *                       type: string
 *                       example: "978-602-03-1234-5"
 *                     category_id:
 *                       type: integer
 *                       example: 1
 *                     category_name:
 *                       type: string
 *                       example: "Novel"
 *                     genre:
 *                       type: string
 *                       example: "Fantasy, Adventure"
 *                     deskripsi:
 *                       type: string
 *                       example: "Kisah petualangan Harry Potter di dunia sihir"
 *                     stok:
 *                       type: integer
 *                       example: 5
 *                     status:
 *                       type: string
 *                       enum: [tersedia, dipinjam, habis, rusak]
 *                       example: "tersedia"
 *                     rating:
 *                       type: number
 *                       format: float
 *                       example: 4.5
 *                     total_rating:
 *                       type: integer
 *                       example: 120
 *                       description: Jumlah user yang memberikan rating
 *                     total_dipinjam:
 *                       type: integer
 *                       example: 350
 *                       description: Berapa kali buku dipinjam
 *                     total_dibaca:
 *                       type: integer
 *                       example: 450
 *                       description: Berapa kali buku dibaca
 *                     cover_image:
 *                       type: string
 *                       example: "/uploads/covers/harry-potter.jpg"
 *                     preview_pdf:
 *                       type: string
 *                       example: "/uploads/previews/harry-potter-preview.pdf"
 *                     jumlah_halaman:
 *                       type: integer
 *                       example: 320
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-01-15T10:30:00.000Z"
 *                     updated_at:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-01-20T14:25:00.000Z"
 *             example:
 *               book:
 *                 id: 1
 *                 judul: "Harry Potter and the Philosopher's Stone"
 *                 pengarang: "J.K. Rowling"
 *                 penerbit: "Gramedia Pustaka Utama"
 *                 tahun_terbit: 2020
 *                 isbn: "978-602-03-1234-5"
 *                 category_id: 1
 *                 category_name: "Novel"
 *                 genre: "Fantasy, Adventure"
 *                 deskripsi: "Kisah petualangan Harry Potter di dunia sihir. Seorang anak yatim piatu yang tinggal bersama keluarga Dursley yang kejam, hingga suatu hari ia mendapat surat dari Hogwarts School of Witchcraft and Wizardry."
 *                 stok: 5
 *                 status: "tersedia"
 *                 rating: 4.5
 *                 total_rating: 120
 *                 total_dipinjam: 350
 *                 total_dibaca: 450
 *                 cover_image: "/uploads/covers/harry-potter.jpg"
 *                 preview_pdf: "/uploads/previews/harry-potter-preview.pdf"
 *                 jumlah_halaman: 320
 *                 created_at: "2024-01-15T10:30:00.000Z"
 *                 updated_at: "2024-01-20T14:25:00.000Z"
 *       404:
 *         description: Buku tidak ditemukan
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Buku tidak ditemukan"
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Terjadi kesalahan"
 *                 error:
 *                   type: string
 *                   example: "Database connection failed"
 */
router.get("/:id", async (req, res) => {
  try {
    const [books] = await db.query(`
      SELECT b.*, c.name as category_name,
        GROUP_CONCAT(DISTINCT g.name SEPARATOR ', ') as genre
      FROM books b
      LEFT JOIN categories c ON b.category_id = c.id
      LEFT JOIN book_genres bg ON b.id = bg.book_id
      LEFT JOIN genres g ON bg.genre_id = g.id
      WHERE b.id = ?
      GROUP BY b.id
    `, [req.params.id]);
    
    if (books.length === 0) {
      return res.status(404).json({ message: "Buku tidak ditemukan" });
    }
    
    res.json({ book: books[0] });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/books/{id}:
 *   put:
 *     summary: Admin - Update Buku
 *     tags: [Admin - Books]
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
 *               judul:
 *                 type: string
 *               pengarang:
 *                 type: string
 *               penerbit:
 *                 type: string
 *               tahun_terbit:
 *                 type: integer
 *               isbn:
 *                 type: string
 *               kategori:
 *                 type: string
 *               genre:
 *                 type: string
 *               deskripsi:
 *                 type: string
 *               stok:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Buku berhasil diupdate
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Buku tidak ditemukan
 *       500:
 *         description: Server error
 */
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'petugas') {
      return res.status(403).json({ message: "Akses ditolak" });
    }

    const { judul, pengarang, penerbit, tahun_terbit, isbn, category_id, genre_id, deskripsi, stok, cover_image, preview_pdf, jumlah_halaman } = req.body;
    
    const updates = [];
    const values = [];
    
    if (judul) { updates.push("judul = ?"); values.push(judul); }
    if (pengarang) { updates.push("pengarang = ?"); values.push(pengarang); }
    if (penerbit !== undefined) { updates.push("penerbit = ?"); values.push(penerbit); }
    if (tahun_terbit !== undefined) { updates.push("tahun_terbit = ?"); values.push(tahun_terbit); }
    if (isbn !== undefined) { updates.push("isbn = ?"); values.push(isbn); }
    if (category_id !== undefined) { updates.push("category_id = ?"); values.push(category_id); }
    if (genre_id !== undefined) { updates.push("genre_id = ?"); values.push(genre_id); }
    if (deskripsi !== undefined) { updates.push("deskripsi = ?"); values.push(deskripsi); }
    if (cover_image !== undefined) { updates.push("cover_image = ?"); values.push(cover_image); }
    if (preview_pdf !== undefined) { updates.push("preview_pdf = ?"); values.push(preview_pdf); }
    if (jumlah_halaman !== undefined) { updates.push("jumlah_halaman = ?"); values.push(jumlah_halaman); }
    if (stok !== undefined) { 
      updates.push("stok = ?"); 
      values.push(stok);
      updates.push("status = ?");
      values.push(stok > 0 ? 'tersedia' : 'habis');
    }
    
    if (updates.length === 0) {
      return res.status(400).json({ message: "Tidak ada data yang diupdate" });
    }
    
    values.push(req.params.id);
    
    await db.query(`UPDATE books SET ${updates.join(", ")} WHERE id = ?`, values);
    
    // Log audit
    try {
      const [bookData] = await db.query("SELECT judul FROM books WHERE id = ?", [req.params.id]);
      if (bookData.length > 0) {
        await db.query(
          "INSERT INTO audit_logs (user_id, action, table_name, record_id, description) VALUES (?, 'update', 'books', ?, ?)",
          [req.user.id, req.params.id, bookData[0].judul]
        );
      }
    } catch (logError) {
      console.log('Audit log error:', logError);
    }
    
    res.json({ message: "Buku berhasil diupdate" });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/books/{id}:
 *   delete:
 *     summary: Admin - Hapus Buku
 *     tags: [Admin - Books]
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
 *         description: Buku berhasil dihapus
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Buku tidak ditemukan
 *       500:
 *         description: Server error
 */
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'petugas') {
      return res.status(403).json({ message: "Akses ditolak" });
    }

    // Get book title before delete for audit log
    const [bookData] = await db.query("SELECT judul FROM books WHERE id = ?", [req.params.id]);
    
    await db.query("DELETE FROM books WHERE id = ?", [req.params.id]);
    
    // Log audit
    try {
      if (bookData.length > 0) {
        await db.query(
          "INSERT INTO audit_logs (user_id, action, table_name, record_id, description) VALUES (?, 'delete', 'books', ?, ?)",
          [req.user.id, req.params.id, bookData[0].judul]
        );
      }
    } catch (logError) {
      console.log('Audit log error:', logError);
    }
    
    res.json({ message: "Buku berhasil dihapus" });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

module.exports = router;
