const express = require("express");
const db = require("../config/database");
const { authMiddleware } = require("../middleware/auth");
const { coverUpload, previewUpload } = require("../middleware/upload");
const fs = require('fs');
const pdfParse = require('pdf-parse');
const aiRecommendation = require('../services/aiRecommendation');
const axios = require('axios');

const router = express.Router();

// Helper function to translate text using MyMemory API
async function translateText(text, sourceLang = 'id', targetLang = 'en') {
  try {
    if (!text || text.trim().length === 0) return text;
    
    // TEMPORARY: Mock translation for testing (remove when MyMemory quota resets)
    const MOCK_MODE = process.env.MOCK_TRANSLATION === 'true';
    if (MOCK_MODE) {
      console.log(`[TRANSLATE MOCK] "${text.substring(0, 50)}..."`);
      return text
        .replace(/Bab/g, 'Chapter')
        .replace(/Bagian/g, 'Part')
        .replace(/Pendahuluan/g, 'Introduction')
        .replace(/oleh/g, 'by')
        .replace(/Halaman/g, 'Page')
        .replace(/Sinopsis/g, 'Synopsis')
        .replace(/Cerita/g, 'Story')
        .replace(/dimulai/g, 'begins')
        .replace(/dengan/g, 'with');
    }
    
    console.log(`[TRANSLATE] Translating: "${text.substring(0, 50)}..." from ${sourceLang} to ${targetLang}`);
    
    const maxLength = 450;
    if (text.length <= maxLength) {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}`;
      const response = await axios.get(url, { timeout: 10000 });
      console.log(`[TRANSLATE] Response status: ${response.data.responseStatus}, translated: "${response.data.responseData.translatedText.substring(0, 50)}..."`);
      return response.data.responseData.translatedText;
    }
    
    // Split long text into chunks
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    const translatedSentences = [];
    
    for (const sentence of sentences) {
      if (sentence.trim().length === 0) continue;
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(sentence.trim())}&langpair=${sourceLang}|${targetLang}`;
      const response = await axios.get(url, { timeout: 10000 });
      translatedSentences.push(response.data.responseData.translatedText);
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    return translatedSentences.join(' ');
  } catch (error) {
    console.error('[TRANSLATE ERROR]', error.message);
    if (error.response) {
      console.error('[TRANSLATE ERROR] Response:', error.response.status, error.response.data);
    }
    return text;
  }
}

// Helper function to translate multiple texts in parallel with batching
async function translateBatch(texts, sourceLang = 'id', targetLang = 'en', batchSize = 3) {
  const results = [];
  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    const batchPromises = batch.map(text => translateText(text, sourceLang, targetLang));
    const batchResults = await Promise.all(batchPromises);
    results.push(...batchResults);
    if (i + batchSize < texts.length) {
      await new Promise(resolve => setTimeout(resolve, 300));
    }
  }
  return results;
}

// Helper function to track book reads
async function trackBookRead(bookId, userId, readType = 'pdf') {
  try {
    const [existing] = await db.query(
      'SELECT id, total_views FROM book_reads WHERE book_id = ? AND user_id = ?',
      [bookId, userId]
    );

    if (existing.length > 0) {
      await db.query(
        'UPDATE book_reads SET total_views = total_views + 1, last_read_at = NOW() WHERE id = ?',
        [existing[0].id]
      );
      await db.query(
        'UPDATE books SET total_dibaca = total_dibaca + 1 WHERE id = ?',
        [bookId]
      );
    } else {
      await db.query(
        'INSERT INTO book_reads (book_id, user_id, read_type) VALUES (?, ?, ?)',
        [bookId, userId, readType]
      );
      await db.query(
        'UPDATE books SET total_dibaca = total_dibaca + 1, unique_readers = unique_readers + 1 WHERE id = ?',
        [bookId]
      );
    }
  } catch (error) {
    console.error('Error tracking book read:', error);
  }
}

// ============================================================
// POST /api/books — Admin: Tambah Buku Baru
// ============================================================
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { judul, pengarang, penerbit, tahun_terbit, isbn, category_id, genre_ids, deskripsi, stok, cover_image, preview_pdf, jumlah_halaman } = req.body;
    
    if (!judul || !pengarang || !category_id || !stok) {
      return res.status(400).json({ message: "Judul, pengarang, kategori, dan stok wajib diisi" });
    }
    
    if (req.user.role !== 'admin' && req.user.role !== 'petugas') {
      return res.status(403).json({ message: "Akses ditolak" });
    }
    
    const status = stok > 0 ? 'tersedia' : 'habis';
    
    const [result] = await db.query(
      "INSERT INTO books (judul, pengarang, penerbit, tahun_terbit, isbn, category_id, deskripsi, stok, status, cover_image, preview_pdf, jumlah_halaman) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [judul, pengarang, penerbit || null, tahun_terbit || null, isbn || null, category_id, deskripsi || null, stok, status, cover_image || null, preview_pdf || null, jumlah_halaman || 0]
    );
    
    const bookId = result.insertId;
    
    if (genre_ids && Array.isArray(genre_ids) && genre_ids.length > 0) {
      const genreValues = genre_ids.map(genreId => [bookId, genreId]);
      await db.query("INSERT INTO book_genres (book_id, genre_id) VALUES ?", [genreValues]);
    }
    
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

// ============================================================
// POST /api/books/upload-cover
// ============================================================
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

// ============================================================
// POST /api/books/upload-preview
// ============================================================
router.post('/upload-preview', authMiddleware, previewUpload.single('preview'), async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'petugas') {
      return res.status(403).json({ message: 'Akses ditolak' });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'File PDF wajib diupload' });
    }
    const previewUrl = `/uploads/previews/${req.file.filename}`;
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

// ============================================================
// GET /api/books/analytics
// ============================================================
router.get("/analytics", async (req, res) => {
  try {
    const [topRated] = await db.query(`
      SELECT id, judul, pengarang, rating, total_rating, cover_image
      FROM books 
      WHERE rating >= 4.0 AND total_rating >= 3
      ORDER BY rating DESC, total_rating DESC 
      LIMIT 10
    `);
    
    const [mostPopular] = await db.query(`
      SELECT id, judul, pengarang, total_dipinjam, cover_image
      FROM books 
      WHERE total_dipinjam > 0
      ORDER BY total_dipinjam DESC 
      LIMIT 10
    `);
    
    const [mostRead] = await db.query(`
      SELECT id, judul, pengarang, total_dibaca, cover_image
      FROM books 
      WHERE total_dibaca > 0
      ORDER BY total_dibaca DESC 
      LIMIT 10
    `);
    
    const [monthlyTrend] = await db.query(`
      SELECT 
        DATE_FORMAT(tanggal_pinjam, '%Y-%m') as month,
        COUNT(*) as total_borrowings
      FROM borrowings 
      WHERE tanggal_pinjam >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
      GROUP BY DATE_FORMAT(tanggal_pinjam, '%Y-%m')
      ORDER BY month ASC
    `);
    
    const [categoryDistribution] = await db.query(`
      SELECT c.name as category, COUNT(b.id) as count
      FROM books b
      LEFT JOIN categories c ON b.category_id = c.id
      WHERE b.status != 'rusak'
      GROUP BY c.name
      ORDER BY count DESC
    `);
    
    res.json({ topRated, mostPopular, mostRead, monthlyTrend, categoryDistribution });
  } catch (error) {
    console.error('Analytics API Error:', error);
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

// ============================================================
// GET /api/books/stats/summary
// ============================================================
router.get("/stats/summary", async (req, res) => {
  try {
    const [totalResult] = await db.query("SELECT COUNT(*) as total FROM books WHERE status != 'rusak'");
    const [tersediaResult] = await db.query("SELECT COUNT(*) as tersedia FROM books WHERE status = 'tersedia'");
    const [dipinjamResult] = await db.query("SELECT SUM(total_dipinjam) as dipinjam FROM books");
    const [kritisResult] = await db.query("SELECT COUNT(*) as kritis FROM books WHERE stok <= 2 AND stok > 0");
    const [categoryResult] = await db.query("SELECT c.name as kategori, COUNT(*) as count FROM books b LEFT JOIN categories c ON b.category_id = c.id WHERE b.status != 'rusak' GROUP BY c.name");
    
    const categoryStats = {};
    categoryResult.forEach(row => { categoryStats[row.kategori] = row.count; });
    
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

// ============================================================
// GET /api/books — Daftar Buku (Katalog)
// FIX: Removed duplicate res.json(), removed dead code after first res.json()
// FIX: include_borrow_status now actually works
// ============================================================
router.get("/", async (req, res) => {
  try {
    const {
      kategori,
      genre,
      sort = 'newest',
      search,
      status,
      page = 1,
      limit = 20,
      include_deleted = 'false',
      include_borrow_status = 'false'
    } = req.query;

    const deletedFilter = include_deleted === 'true' ? "1=1" : "b.deleted_at IS NULL";

    // Check if book_genres table has data
    let useNewTables = false;
    try {
      const [genreCheck] = await db.query("SELECT COUNT(*) as count FROM book_genres");
      useNewTables = genreCheck[0].count > 0;
    } catch (error) {
      useNewTables = false;
    }

    // Build borrow status join (FIX: was dead code before, now correctly conditional)
    let borrowJoin = '';
    let borrowSelect = '';
    if (include_borrow_status === 'true') {
      borrowJoin = `
        LEFT JOIN (
          SELECT 
            book_id,
            COUNT(*) as active_count,
            COALESCE(SUM(COALESCE(quantity,1)), 0) as active_qty,
            CASE WHEN COUNT(*) > 0 THEN true ELSE false END as has_active_borrow
          FROM borrowings 
          WHERE status IN ('dipinjam', 'terlambat')
          GROUP BY book_id
        ) bs ON b.id = bs.book_id
      `;
      borrowSelect = `,
        COALESCE(bs.has_active_borrow, false) as borrow_status_has_active_borrow,
        COALESCE(bs.active_count, 0) as borrow_status_active_count,
        COALESCE(bs.active_qty, 0) as borrow_status_active_qty
      `;
    }

    let query, params = [];

    if (useNewTables) {
      query = `
        SELECT DISTINCT b.*, c.name as category_name
        ${borrowSelect},
          GROUP_CONCAT(DISTINCT g.name SEPARATOR ', ') as genre,
          GROUP_CONCAT(DISTINCT g.id) as genre_ids
        FROM books b 
        LEFT JOIN categories c ON b.category_id = c.id 
        LEFT JOIN book_genres bg ON b.id = bg.book_id
        LEFT JOIN genres g ON bg.genre_id = g.id
        ${borrowJoin}
        WHERE b.status != 'rusak' AND ${deletedFilter}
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
      query = `
        SELECT b.*, b.kategori as category_name, b.genre as genre_names
        ${borrowSelect}
        FROM books b 
        ${borrowJoin}
        WHERE b.status != 'rusak' AND ${deletedFilter}
      `;

      if (kategori) {
        query += " AND b.kategori = ?";
        params.push(kategori);
      }

      if (genre) {
        const genreMap = {
          'romance': 'Romance', 'fiksi': 'Fiksi', 'fantasy': 'Fantasy',
          'mystery': 'Mystery', 'thriller': 'Thriller', 'horror': 'Horror',
          'sci-fi': 'Sci-Fi', 'remaja': 'Remaja', 'anak-anak': 'Anak-anak',
          'sejarah': 'Sejarah', 'pendidikan': 'Pendidikan', 'agama': 'Agama'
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

    if (sort === 'popular') {
      query += " ORDER BY b.total_dipinjam DESC";
    } else if (sort === 'rating') {
      query += " ORDER BY b.rating DESC, b.total_rating DESC";
    } else if (sort === 'most_read') {
      query += " ORDER BY b.total_dibaca DESC";
    } else {
      query += " ORDER BY b.created_at DESC";
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);
    query += ` LIMIT ${parseInt(limit)} OFFSET ${offset}`;

    console.log('Using new tables:', useNewTables);
    console.log('Query:', query);
    console.log('Params:', params);

    const [books] = await db.query(query, params);

    // COUNT TOTAL
    let countQuery, countParams = [];

    if (useNewTables) {
      countQuery = `
        SELECT COUNT(DISTINCT b.id) as total
        FROM books b 
        LEFT JOIN categories c ON b.category_id = c.id 
        LEFT JOIN book_genres bg ON b.id = bg.book_id
        LEFT JOIN genres g ON bg.genre_id = g.id
        WHERE b.status != 'rusak' AND ${deletedFilter}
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
      const genreMap = {
        'romance': 'Romance', 'fiksi': 'Fiksi', 'fantasy': 'Fantasy',
        'mystery': 'Mystery', 'thriller': 'Thriller', 'horror': 'Horror',
        'sci-fi': 'Sci-Fi', 'remaja': 'Remaja', 'anak-anak': 'Anak-anak',
        'sejarah': 'Sejarah', 'pendidikan': 'Pendidikan', 'agama': 'Agama'
      };
      countQuery = `SELECT COUNT(*) as total FROM books b WHERE b.status != 'rusak' AND ${deletedFilter}`;
      if (kategori) {
        countQuery += " AND b.kategori = ?";
        countParams.push(kategori);
      }
      if (genre) {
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

// ============================================================
// GET /api/books/recommendations/for-you
// ============================================================
router.get("/recommendations/for-you", authMiddleware, async (req, res) => {
  try {
    console.log('[REKOMENDASI] user_id:', req.user.id);
    const [prefs] = await db.query(
      "SELECT preference_type, preference_value FROM user_preferences WHERE user_id = ?",
      [req.user.id]
    );

    if (prefs.length === 0) {
      console.log('[AI RECOMMENDATION] User belum isi preferensi, menggunakan AI...');
      const books = await aiRecommendation.getRecommendationsForUser(req.user.id);
      return res.json({ 
        books, 
        message: books.length > 0 ? "Rekomendasi berdasarkan AI" : "Lengkapi preferensi untuk rekomendasi lebih personal"
      });
    }

    const kategoriPrefs = [];
    const genrePrefs = [];
    const pengarangPrefs = [];

    prefs.forEach(p => {
      if (p.preference_type === 'kategori') kategoriPrefs.push(p.preference_value);
      if (p.preference_type === 'genre') genrePrefs.push(p.preference_value);
      if (p.preference_type === 'pengarang') pengarangPrefs.push(p.preference_value);
    });

    const [borrowed] = await db.query(
      `SELECT DISTINCT b.book_id FROM borrowings b
       JOIN anggota a ON b.anggota_id = a.id
       WHERE a.user_id = ?`,
      [req.user.id]
    );
    const borrowedIds = borrowed.map(b => b.book_id);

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

// ============================================================
// GET /api/books/:id — Detail Buku
// ============================================================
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
    
    const book = books[0];
    
    const [borrowStatus] = await db.query(`
      SELECT 
        COUNT(*) as active_count,
        COALESCE(SUM(COALESCE(quantity,1)), 0) as active_qty
      FROM borrowings 
      WHERE book_id = ? AND status IN ('dipinjam', 'terlambat')
    `, [req.params.id]);
    
    res.json({ 
      book,
      borrow_status: {
        has_active_borrow: borrowStatus[0].active_count > 0,
        active_count: borrowStatus[0].active_count,
        active_qty: parseInt(borrowStatus[0].active_qty),
        can_edit_stock: parseInt(book.stok) >= parseInt(borrowStatus[0].active_qty)
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

// ============================================================
// PUT /api/books/:id — Update Buku
// ============================================================
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'petugas') {
      return res.status(403).json({ message: "Akses ditolak" });
    }

    const { judul, pengarang, penerbit, tahun_terbit, isbn, category_id, genre_id, deskripsi, stok, cover_image, preview_pdf, jumlah_halaman } = req.body;
    
    if (stok !== undefined) {
      const [currentBook] = await db.query('SELECT stok FROM books WHERE id = ?', [req.params.id]);
      const oldStok = currentBook[0]?.stok || 0;
      
      const [activeBorrowings] = await db.query(`
        SELECT 
          COUNT(*) as active_count,
          COALESCE(SUM(COALESCE(quantity,1)), 0) as active_qty
        FROM borrowings 
        WHERE book_id = ? AND status IN ('dipinjam', 'terlambat')
      `, [req.params.id]);
      
      const activeCount = activeBorrowings[0].active_count || 0;
      const activeQty = parseInt(activeBorrowings[0].active_qty) || 0;
      console.log(`🔍 DEBUG EDIT ${req.params.id}: OLD_STOK=${oldStok} → NEW_STOK=${stok}, ACTIVE_QTY=${activeQty} (${activeCount} pinjaman)`);
      
      if (activeCount > 0 && parseInt(stok) < activeQty) {
        return res.status(400).json({
          message: `⚠️ Stok minimal ${activeQty} untuk ${activeCount} peminjaman aktif (${activeQty} eksemplar).\nSaat ini ${stok} < ${activeQty}`,
          active_borrowings: activeCount,
          active_quantity: activeQty,
          min_required_stock: activeQty,
          suggestion: `Tambah stok fisik ${activeQty} atau tunggu return`
        });
      }
      
      console.log(`✅ UPDATE OK ${req.params.id}: ${oldStok} → ${stok}`);
    }
    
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

// ============================================================
// DELETE /api/books/:id — Hapus Buku (Soft Delete)
// ============================================================
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'petugas') {
      return res.status(403).json({ message: "Akses ditolak" });
    }

    const [activeBorrowings] = await db.query(`
      SELECT COUNT(*) as active_count
      FROM borrowings 
      WHERE book_id = ? AND status IN ('dipinjam', 'terlambat')
    `, [req.params.id]);
    
    if (activeBorrowings[0].active_count > 0) {
      return res.status(400).json({
        message: `❌ Tidak bisa hapus buku! Ada peminjaman aktif.`,
        active_borrowings: activeBorrowings[0].active_count,
        suggestion: 'Tunggu semua peminjaman selesai atau soft delete saja'
      });
    }

    const [bookData] = await db.query("SELECT judul FROM books WHERE id = ? AND deleted_at IS NULL", [req.params.id]);
    
    if (bookData.length === 0) {
      return res.status(404).json({ message: "Buku tidak ditemukan atau sudah dihapus" });
    }
    
    const reason = req.body.reason || 'Dihapus oleh admin';
    
    await db.query(
      "UPDATE books SET deleted_at = NOW(), status = 'deleted', deleted_reason = ? WHERE id = ?",
      [reason, req.params.id]
    );
    
    try {
      await db.query(
        "INSERT INTO audit_logs (user_id, action, table_name, record_id, description) VALUES (?, 'soft_delete', 'books', ?, ?)",
        [req.user.id, req.params.id, `${bookData[0].judul} (${reason})`]
      );
    } catch (logError) {
      console.log('Audit log error:', logError);
    }
    
    res.json({ 
      message: "Buku berhasil dihapus (soft delete)", 
      book_title: bookData[0].judul,
      reason: reason,
      note: "Riwayat peminjaman tetap aman!"
    });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

// ============================================================
// GET /api/books/:id/preview
// ============================================================
router.get("/:id/preview", async (req, res) => {
  try {
    const { id } = req.params;
    const { type = 'pdf', lang = 'id' } = req.query;
    
    console.log('[DEBUG] Preview request - bookId:', id, 'type:', type, 'lang:', lang);

    let userId = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.substring(7);
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'ei-book-secret-key-2024');
        userId = decoded.id;
        req.user = decoded;
      } catch (error) {
        userId = null;
      }
    }

    const [books] = await db.query(
      `SELECT id, judul, preview_pdf, cover_image, jumlah_halaman, deskripsi 
       FROM books WHERE id = ?`,
      [id]
    );

    if (books.length === 0) {
      return res.status(404).json({ message: "Buku tidak ditemukan" });
    }

    const book = books[0];
    const response = {
      book_id: book.id,
      book_title: book.judul,
      preview_type: 'none',
      preview_data: {}
    };

    // PDF Preview
    if (type === 'pdf' && book.preview_pdf) {
      response.preview_type = 'pdf';
      response.preview_data = {
        pdf_url: `http://localhost:5000${book.preview_pdf}`,
        num_pages: book.jumlah_halaman || 0,
        file_path: book.preview_pdf
      };
      if (req.user) {
        await trackBookRead(id, req.user.id, 'pdf');
      } else {
        await db.query('UPDATE books SET total_dibaca = total_dibaca + 1 WHERE id = ?', [id]);
      }
      return res.json(response);
    }

    // Text Preview
    if (type === 'text') {
      response.preview_type = 'text';
      
      if (book.preview_pdf) {
        try {
          const pdfPath = `./uploads/previews/${book.preview_pdf.split('/').pop()}`;
          if (fs.existsSync(pdfPath)) {
            const dataBuffer = fs.readFileSync(pdfPath);
            const PDFParser = require('pdf-parse');
            
            const pages = [];
            let currentChapter = '';
            
            const options = {
              pagerender: async function(pageData) {
                const textContent = await pageData.getTextContent();
                const pageText = textContent.items.map(item => item.str).join(' ');
                
                const paragraphs = pageText
                  .split(/\n{2,}|\. {2,}/)
                  .map(p => p.trim())
                  .filter(p => p.length > 20);
                
                if (paragraphs.length === 0) return;
                
                const firstPara = paragraphs[0];
                if (firstPara.match(/^(BAB|CHAPTER|BAGIAN|BAG\.|CH\.)\s*\d+/i)) {
                  currentChapter = firstPara;
                }
                
                pages.push({
                  page: pageData.pageNumber,
                  chapter_title: currentChapter || 'Pendahuluan',
                  paragraphs: paragraphs
                });
              }
            };
            
            await PDFParser(dataBuffer, options);
            
            let previewPages = pages.slice(0, 10);
            
            if (lang === 'en') {
              console.log('[DEBUG] Translation condition met: lang === "en"');
              console.log('[TRANSLATE] Starting translation for all pages...');
              const startTime = Date.now();
              
              const allTexts = [];
              const textMap = [];
              
              for (let i = 0; i < previewPages.length; i++) {
                const page = previewPages[i];
                if (page.chapter_title) {
                  allTexts.push(page.chapter_title);
                  textMap.push({ pageIndex: i, type: 'chapter' });
                }
                for (let j = 0; j < page.paragraphs.length; j++) {
                  allTexts.push(page.paragraphs[j]);
                  textMap.push({ pageIndex: i, type: 'paragraph', paragraphIndex: j });
                }
              }
              
              console.log(`[TRANSLATE] Total texts to translate: ${allTexts.length}`);
              const translatedTexts = await translateBatch(allTexts, 'id', 'en', 5);
              
              for (let i = 0; i < translatedTexts.length; i++) {
                const map = textMap[i];
                const translated = translatedTexts[i];
                if (map.type === 'chapter') {
                  previewPages[map.pageIndex].chapter_title = translated;
                } else if (map.type === 'paragraph') {
                  previewPages[map.pageIndex].paragraphs[map.paragraphIndex] = translated;
                }
              }
              
              console.log(`[TRANSLATE] Completed in ${(Date.now() - startTime) / 1000}s`);
            } else {
              console.log('[DEBUG] Translation skipped: lang !== "en", lang value:', lang);
            }
            
            response.preview_data = {
              num_pages: previewPages.length,
              pages: previewPages,
              source: 'pdf',
              language: lang,
              total_pdf_pages: pages.length
            };
            
            if (req.user) {
              await trackBookRead(id, req.user.id, 'text');
            } else {
              await db.query('UPDATE books SET total_dibaca = total_dibaca + 1 WHERE id = ?', [id]);
            }
            
            return res.json(response);
          }
        } catch (error) {
          console.log('Error extracting PDF text:', error.message);
          // Fallback: simple text extraction
          try {
            const pdfPath = `./uploads/previews/${book.preview_pdf.split('/').pop()}`;
            const dataBuffer = fs.readFileSync(pdfPath);
            const pdfData = await pdfParse(dataBuffer);
            
            const fullText = pdfData.text.trim();
            const paragraphs = fullText.split(/\n\n+/).filter(p => p.trim().length > 20);
            
            const pages = [];
            const paragraphsPerPage = 4;
            let currentChapter = '';
            
            for (let i = 0; i < paragraphs.length; i += paragraphsPerPage) {
              const pageParagraphs = paragraphs.slice(i, i + paragraphsPerPage);
              const firstPara = pageParagraphs[0];
              if (firstPara.match(/^(BAB|CHAPTER|BAGIAN)\s+\d+/i)) {
                currentChapter = firstPara;
              }
              pages.push({
                page: Math.floor(i / paragraphsPerPage) + 1,
                chapter_title: currentChapter || 'Pendahuluan',
                paragraphs: pageParagraphs.map(p => p.trim())
              });
              if (pages.length >= 10) break;
            }
            
            if (lang === 'en') {
              console.log('[TRANSLATE] Translating all pages to English (fallback)...');
              const startTime = Date.now();
              const allTexts = [];
              const textMap = [];
              
              for (let i = 0; i < pages.length; i++) {
                const page = pages[i];
                if (page.chapter_title) {
                  allTexts.push(page.chapter_title);
                  textMap.push({ pageIndex: i, type: 'chapter' });
                }
                for (let j = 0; j < page.paragraphs.length; j++) {
                  allTexts.push(page.paragraphs[j]);
                  textMap.push({ pageIndex: i, type: 'paragraph', paragraphIndex: j });
                }
              }
              
              const translatedTexts = await translateBatch(allTexts, 'id', 'en', 5);
              
              for (let i = 0; i < translatedTexts.length; i++) {
                const map = textMap[i];
                const translated = translatedTexts[i];
                if (map.type === 'chapter') {
                  pages[map.pageIndex].chapter_title = translated;
                } else if (map.type === 'paragraph') {
                  pages[map.pageIndex].paragraphs[map.paragraphIndex] = translated;
                }
              }
              
              console.log(`[TRANSLATE] Completed in ${(Date.now() - startTime) / 1000}s`);
            }
            
            response.preview_data = {
              num_pages: pages.length,
              pages: pages,
              source: 'pdf_fallback',
              language: lang,
              total_pdf_pages: pdfData.numpages
            };
            
            if (req.user) {
              await trackBookRead(id, req.user.id, 'text');
            } else {
              await db.query('UPDATE books SET total_dibaca = total_dibaca + 1 WHERE id = ?', [id]);
            }
            
            return res.json(response);
          } catch (fallbackError) {
            console.log('Fallback also failed:', fallbackError.message);
          }
        }
      }
      
      // Fallback: deskripsi
      if (book.deskripsi) {
        let paragraphs = book.deskripsi.split(/\n\n+/).filter(p => p.trim().length > 0);
        let chapterTitle = lang === 'en' ? 'Description' : 'Deskripsi';
        
        if (lang === 'en') {
          console.log('[TRANSLATE] Translating description...');
          paragraphs = await translateBatch(paragraphs, 'id', 'en', 3);
        }
        
        response.preview_data = {
          num_pages: 1,
          pages: [{
            page: 1,
            chapter_title: chapterTitle,
            paragraphs: paragraphs.map(p => p.trim())
          }],
          source: 'description',
          language: lang
        };
        return res.json(response);
      }
      
      return res.status(404).json({ 
        message: "Preview teks tidak tersedia",
        suggestion: "Gunakan type=image untuk melihat cover buku"
      });
    }

    // Image Preview
    if (type === 'image' && book.cover_image) {
      response.preview_type = 'image';
      const coverUrl = book.cover_image.startsWith('http') ? book.cover_image : `http://localhost:5000${book.cover_image}`;
      response.preview_data = {
        image_url: coverUrl,
        file_path: book.cover_image
      };
      return res.json(response);
    }

    return res.status(404).json({ 
      message: "Preview tidak tersedia untuk buku ini",
      available_types: [
        book.preview_pdf ? 'pdf' : null,
        book.deskripsi ? 'text' : null,
        book.cover_image ? 'image' : null
      ].filter(Boolean)
    });

  } catch (error) {
    console.error('Preview error:', error);
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

// ============================================================
// GET /api/books/:id/related
// ============================================================
router.get("/:id/related", async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 10 } = req.query;

    const [currentBook] = await db.query(`
      SELECT b.id, b.category_id, b.pengarang,
        GROUP_CONCAT(DISTINCT bg.genre_id) as genre_ids
      FROM books b
      LEFT JOIN book_genres bg ON b.id = bg.book_id
      WHERE b.id = ?
      GROUP BY b.id
    `, [id]);

    if (currentBook.length === 0) {
      return res.status(404).json({ message: "Buku tidak ditemukan" });
    }

    const book = currentBook[0];
    const genreIds = book.genre_ids ? book.genre_ids.split(',') : [];

    // FIX: handle case when genreIds is empty to avoid invalid SQL
    const genreCondition = genreIds.length > 0
      ? `CASE WHEN EXISTS (
            SELECT 1 FROM book_genres bg2 
            WHERE bg2.book_id = b.id 
            AND bg2.genre_id IN (${genreIds.map(() => '?').join(',')})
          ) THEN 1 ELSE 0 END`
      : '0';

    const query = `
      SELECT DISTINCT b.*, c.name as category_name,
        GROUP_CONCAT(DISTINCT g.name SEPARATOR ', ') as genre,
        (
          CASE WHEN b.category_id = ? THEN 3 ELSE 0 END +
          CASE WHEN b.pengarang = ? THEN 2 ELSE 0 END +
          ${genreCondition}
        ) as relevance_score
      FROM books b
      LEFT JOIN categories c ON b.category_id = c.id
      LEFT JOIN book_genres bg ON b.id = bg.book_id
      LEFT JOIN genres g ON bg.genre_id = g.id
      WHERE b.id != ? AND b.status = 'tersedia'
      GROUP BY b.id
      HAVING relevance_score > 0
      ORDER BY relevance_score DESC, b.rating DESC, b.total_dipinjam DESC
      LIMIT ?
    `;

    const params = [
      book.category_id,
      book.pengarang,
      ...genreIds,
      id,
      parseInt(limit)
    ];

    const [relatedBooks] = await db.query(query, params);

    res.json({
      current_book_id: parseInt(id),
      total: relatedBooks.length,
      books: relatedBooks
    });
  } catch (error) {
    console.error('Related books error:', error);
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

// ============================================================
// GET /api/books/:id/readers
// ============================================================
router.get("/:id/readers", async (req, res) => {
  try {
    const { id } = req.params;

    const [book] = await db.query(
      'SELECT judul, total_dibaca, unique_readers FROM books WHERE id = ?',
      [id]
    );

    if (book.length === 0) {
      return res.status(404).json({ message: 'Buku tidak ditemukan' });
    }

    const [readers] = await db.query(`
      SELECT 
        br.user_id,
        u.nama,
        u.email,
        br.read_type,
        br.total_views,
        br.first_read_at,
        br.last_read_at
      FROM book_reads br
      JOIN users u ON br.user_id = u.id
      WHERE br.book_id = ?
      ORDER BY br.last_read_at DESC
    `, [id]);

    res.json({
      book: book[0],
      stats: {
        total_views: book[0].total_dibaca,
        unique_readers: book[0].unique_readers,
        average_views_per_reader: book[0].unique_readers > 0 
          ? (book[0].total_dibaca / book[0].unique_readers).toFixed(2) 
          : 0
      },
      readers
    });
  } catch (error) {
    console.error('Readers stats error:', error);
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
});

module.exports = router;