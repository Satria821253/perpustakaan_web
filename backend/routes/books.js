const express = require("express");
const db = require("../config/database");
const { authMiddleware } = require("../middleware/auth");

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
    const { judul, pengarang, penerbit, tahun_terbit, isbn, kategori, genre, deskripsi, stok, cover_image, preview_pdf, jumlah_halaman } = req.body;
    
    // Validasi
    if (!judul || !pengarang || !kategori || !stok) {
      return res.status(400).json({ message: "Judul, pengarang, kategori, dan stok wajib diisi" });
    }
    
    // Cek role admin/petugas
    if (req.user.role !== 'admin' && req.user.role !== 'petugas') {
      return res.status(403).json({ message: "Akses ditolak" });
    }
    
    // Tentukan status berdasarkan stok
    const status = stok > 0 ? 'tersedia' : 'habis';
    
    const [result] = await db.query(
      "INSERT INTO books (judul, pengarang, penerbit, tahun_terbit, isbn, kategori, genre, deskripsi, stok, status, cover_image, preview_pdf, jumlah_halaman) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [judul, pengarang, penerbit || null, tahun_terbit || null, isbn || null, kategori, genre || null, deskripsi || null, stok, status, cover_image || null, preview_pdf || null, jumlah_halaman || 0]
    );
    
    res.status(201).json({ 
      message: "Buku berhasil ditambahkan",
      bookId: result.insertId 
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
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pdfParse = require('pdf-parse');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/covers/');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Hanya file JPG, JPEG, dan PNG'));
    }
  }
});

router.post('/upload-cover', authMiddleware, upload.single('cover'), async (req, res) => {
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
const pdfStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/previews/');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}.pdf`;
    cb(null, uniqueName);
  }
});

const uploadPdf = multer({
  storage: pdfStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Hanya file PDF yang diperbolehkan'));
    }
  }
});

router.post('/upload-preview', authMiddleware, uploadPdf.single('preview'), async (req, res) => {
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
router.get("/stats/summary", async (req, res) => {
  try {
    const [totalResult] = await db.query("SELECT COUNT(*) as total FROM books WHERE status != 'rusak'");
    const [tersediaResult] = await db.query("SELECT COUNT(*) as tersedia FROM books WHERE status = 'tersedia'");
    const [dipinjamResult] = await db.query("SELECT SUM(total_dipinjam) as dipinjam FROM books");
    const [kritisResult] = await db.query("SELECT COUNT(*) as kritis FROM books WHERE stok <= 2 AND stok > 0");
    const [categoryResult] = await db.query("SELECT kategori, COUNT(*) as count FROM books WHERE status != 'rusak' GROUP BY kategori");
    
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
 *     summary: Mobile - Get Daftar Buku
 *     description: Ambil daftar buku dengan filter kategori, sort, dan search
 *     tags: [Mobile - Books]
 *     parameters:
 *       - in: query
 *         name: kategori
 *         schema:
 *           type: string
 *           enum: [novel, komik, cerpen, majalah, ensiklopedia, buku_pelajaran, biografi]
 *         description: Filter berdasarkan kategori
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [popular, newest, rating]
 *           default: newest
 *         description: Sorting (popular=total_dipinjam, newest=created_at, rating=rating)
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Cari berdasarkan judul atau pengarang
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Halaman (pagination)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Jumlah data per halaman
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
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     total:
 *                       type: integer
 *       500:
 *         description: Server error
 */
router.get("/", async (req, res) => {
  try {
    const { kategori, genre, sort = 'newest', search, status, page = 1, limit = 20 } = req.query;
    
    let query = "SELECT * FROM books WHERE status != 'rusak'";
    const params = [];
    
    if (kategori) {
      query += " AND kategori = ?";
      params.push(kategori);
    }
    
    if (genre) {
      query += " AND genre LIKE ?";
      params.push(`%${genre}%`);
    }
    
    if (status) {
      query += " AND status = ?";
      params.push(status);
    }
    
    if (search) {
      query += " AND (judul LIKE ? OR pengarang LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }
    
    // Sorting
    if (sort === 'popular') {
      query += " ORDER BY total_dipinjam DESC";
    } else if (sort === 'rating') {
      query += " ORDER BY rating DESC";
    } else {
      query += " ORDER BY created_at DESC";
    }
    
    // Pagination
    const offset = (page - 1) * limit;
    query += ` LIMIT ${limit} OFFSET ${offset}`;
    
    const [books] = await db.query(query, params);
    
    // Count total
    let countQuery = "SELECT COUNT(*) as total FROM books WHERE status != 'rusak'";
    const countParams = [];
    
    if (kategori) {
      countQuery += " AND kategori = ?";
      countParams.push(kategori);
    }
    
    if (genre) {
      countQuery += " AND genre LIKE ?";
      countParams.push(`%${genre}%`);
    }
    
    if (status) {
      countQuery += " AND status = ?";
      countParams.push(status);
    }
    
    if (search) {
      countQuery += " AND (judul LIKE ? OR pengarang LIKE ?)";
      countParams.push(`%${search}%`, `%${search}%`);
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
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/books/{id}:
 *   get:
 *     summary: Mobile - Get Detail Buku
 *     tags: [Mobile - Books]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID buku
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
 *                     judul:
 *                       type: string
 *                     pengarang:
 *                       type: string
 *                     penerbit:
 *                       type: string
 *                     tahun_terbit:
 *                       type: integer
 *                     isbn:
 *                       type: string
 *                     kategori:
 *                       type: string
 *                     genre:
 *                       type: string
 *                     deskripsi:
 *                       type: string
 *                     stok:
 *                       type: integer
 *                     status:
 *                       type: string
 *                     rating:
 *                       type: number
 *                     total_dipinjam:
 *                       type: integer
 *       404:
 *         description: Buku tidak ditemukan
 *       500:
 *         description: Server error
 */
router.get("/:id", async (req, res) => {
  try {
    const [books] = await db.query("SELECT * FROM books WHERE id = ?", [req.params.id]);
    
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

    const { judul, pengarang, penerbit, tahun_terbit, isbn, kategori, genre, deskripsi, stok, cover_image, preview_pdf, jumlah_halaman } = req.body;
    
    const updates = [];
    const values = [];
    
    if (judul) { updates.push("judul = ?"); values.push(judul); }
    if (pengarang) { updates.push("pengarang = ?"); values.push(pengarang); }
    if (penerbit !== undefined) { updates.push("penerbit = ?"); values.push(penerbit); }
    if (tahun_terbit !== undefined) { updates.push("tahun_terbit = ?"); values.push(tahun_terbit); }
    if (isbn !== undefined) { updates.push("isbn = ?"); values.push(isbn); }
    if (kategori) { updates.push("kategori = ?"); values.push(kategori); }
    if (genre !== undefined) { updates.push("genre = ?"); values.push(genre); }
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

    await db.query("DELETE FROM books WHERE id = ?", [req.params.id]);
    
    res.json({ message: "Buku berhasil dihapus" });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

module.exports = router;
