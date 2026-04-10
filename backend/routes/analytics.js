const express = require('express');
const mysql = require('mysql2/promise');
const router = express.Router();

// Database connection
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'ei_book'
};

// GET /api/analytics/analytics
router.get('/analytics', async (req, res) => {
  let connection;
  const { period = '30' } = req.query; // 7, 30, 90, 365 days
  
  try {
    connection = await mysql.createConnection(dbConfig);
    
    // Get general statistics with comparisons
    const [generalStats] = await connection.execute(`
      SELECT 
        (SELECT COUNT(*) FROM books) as totalBooks,
        (SELECT COUNT(*) FROM books WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)) as newBooksThisPeriod,
        (SELECT COUNT(*) FROM borrowings WHERE tanggal_pinjam >= DATE_SUB(CURDATE(), INTERVAL ? DAY)) as borrowingsThisPeriod,
        (SELECT COUNT(*) FROM borrowings WHERE tanggal_pinjam >= DATE_SUB(CURDATE(), INTERVAL ? DAY) AND tanggal_pinjam < DATE_SUB(CURDATE(), INTERVAL ? DAY)) as borrowingsPrevPeriod,
        (SELECT AVG(rating) FROM books WHERE rating > 0) as avgRating,
        (SELECT AVG(rating) FROM books WHERE rating > 0 AND updated_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)) as avgRatingThisPeriod,
        (SELECT COUNT(*) FROM books WHERE stok <= 3) as criticalStock,
        (SELECT COUNT(*) FROM books WHERE stok = 0) as outOfStock
    `, [period, period, period, parseInt(period) * 2, period]);

    const stats = generalStats[0] || {
      totalBooks: 0,
      newBooksThisPeriod: 0,
      borrowingsThisPeriod: 0,
      borrowingsPrevPeriod: 0,
      avgRating: 0,
      avgRatingThisPeriod: 0,
      criticalStock: 0,
      outOfStock: 0
    };
    const [topRated] = await connection.execute(`
      SELECT id, judul, pengarang, rating, total_rating, cover_image
      FROM books 
      WHERE rating > 0 
      ORDER BY rating DESC, total_rating DESC 
      LIMIT 10
    `);

    // 2. Most Popular Books (Most Borrowed)
    const [mostPopular] = await connection.execute(`
      SELECT id, judul, pengarang, total_dipinjam, cover_image
      FROM books 
      WHERE total_dipinjam > 0 
      ORDER BY total_dipinjam DESC 
      LIMIT 10
    `);

    // 3. Most Read Books
    const [mostRead] = await connection.execute(`
      SELECT id, judul, pengarang, total_dibaca, cover_image
      FROM books 
      WHERE total_dibaca > 0 
      ORDER BY total_dibaca DESC 
      LIMIT 10
    `);

    // 4. Borrowing Trend based on period
    let trendQuery, trendParams;
    if (period === '7') {
      trendQuery = `
        SELECT DATE_FORMAT(tanggal_pinjam, '%d %b') as label, COUNT(*) as total
        FROM borrowings WHERE tanggal_pinjam >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
        GROUP BY DATE(tanggal_pinjam), DATE_FORMAT(tanggal_pinjam, '%d %b')
        ORDER BY DATE(tanggal_pinjam) ASC`;
      trendParams = [];
    } else if (period === '90') {
      trendQuery = `
        SELECT DATE_FORMAT(tanggal_pinjam, '%b %Y') as label, COUNT(*) as total
        FROM borrowings WHERE tanggal_pinjam >= DATE_SUB(CURDATE(), INTERVAL 90 DAY)
        GROUP BY YEAR(tanggal_pinjam), MONTH(tanggal_pinjam), DATE_FORMAT(tanggal_pinjam, '%b %Y')
        ORDER BY YEAR(tanggal_pinjam) ASC, MONTH(tanggal_pinjam) ASC`;
      trendParams = [];
    } else if (period === '365') {
      trendQuery = `
        SELECT DATE_FORMAT(tanggal_pinjam, '%b %Y') as label, COUNT(*) as total
        FROM borrowings WHERE tanggal_pinjam >= DATE_SUB(CURDATE(), INTERVAL 365 DAY)
        GROUP BY YEAR(tanggal_pinjam), MONTH(tanggal_pinjam), DATE_FORMAT(tanggal_pinjam, '%b %Y')
        ORDER BY YEAR(tanggal_pinjam) ASC, MONTH(tanggal_pinjam) ASC`;
      trendParams = [];
    } else {
      trendQuery = `
        SELECT DATE_FORMAT(tanggal_pinjam, '%d %b') as label, COUNT(*) as total
        FROM borrowings WHERE tanggal_pinjam >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        GROUP BY DATE(tanggal_pinjam), DATE_FORMAT(tanggal_pinjam, '%d %b')
        ORDER BY DATE(tanggal_pinjam) ASC`;
      trendParams = [];
    }
    const [monthlyTrend] = await connection.execute(trendQuery, trendParams);

    // 4b. Rating trend - from book_reviews table
    let ratingTrendQuery;
    if (period === '90' || period === '365') {
      ratingTrendQuery = `
        SELECT DATE_FORMAT(created_at, '%b %Y') as label, ROUND(AVG(rating), 2) as total 
        FROM book_reviews 
        WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL ${period} DAY) 
        GROUP BY YEAR(created_at), MONTH(created_at), DATE_FORMAT(created_at, '%b %Y')
        ORDER BY YEAR(created_at), MONTH(created_at)
      `;
    } else {
      ratingTrendQuery = `
        SELECT DATE_FORMAT(created_at, '%d %b') as label, ROUND(AVG(rating), 2) as total 
        FROM book_reviews 
        WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL ${period} DAY) 
        GROUP BY DATE(created_at), DATE_FORMAT(created_at, '%d %b')
        ORDER BY DATE(created_at)
      `;
    }
    
    let [ratingTrend] = [];
    try {
      [ratingTrend] = await connection.execute(ratingTrendQuery);
    } catch (error) {
      console.log('book_reviews table error:', error.message);
      ratingTrend = []; // Empty if no data
    }

    // 4c. Review count trend - from book_reviews table
    let ulasanTrendQuery;
    if (period === '90' || period === '365') {
      ulasanTrendQuery = `
        SELECT DATE_FORMAT(created_at, '%b %Y') as label, COUNT(*) as total 
        FROM book_reviews 
        WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL ${period} DAY) 
        GROUP BY YEAR(created_at), MONTH(created_at), DATE_FORMAT(created_at, '%b %Y')
        ORDER BY YEAR(created_at), MONTH(created_at)
      `;
    } else {
      ulasanTrendQuery = `
        SELECT DATE_FORMAT(created_at, '%d %b') as label, COUNT(*) as total 
        FROM book_reviews 
        WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL ${period} DAY) 
        GROUP BY DATE(created_at), DATE_FORMAT(created_at, '%d %b')
        ORDER BY DATE(created_at)
      `;
    }
    
    let [ulasanTrend] = [];
    try {
      [ulasanTrend] = await connection.execute(ulasanTrendQuery);
    } catch (error) {
      console.log('book_reviews table error:', error.message);
      ulasanTrend = []; // Empty if no data
    }

    // 4d. Reading activity trend - from book_reads table
    let bacaTrendQuery;
    if (period === '90' || period === '365') {
      bacaTrendQuery = `
        SELECT DATE_FORMAT(first_read_at, '%b %Y') as label, COUNT(*) as total 
        FROM book_reads 
        WHERE first_read_at >= DATE_SUB(CURDATE(), INTERVAL ${period} DAY) 
        GROUP BY YEAR(first_read_at), MONTH(first_read_at), DATE_FORMAT(first_read_at, '%b %Y')
        ORDER BY YEAR(first_read_at), MONTH(first_read_at)
      `;
    } else {
      bacaTrendQuery = `
        SELECT DATE_FORMAT(first_read_at, '%d %b') as label, COUNT(*) as total 
        FROM book_reads 
        WHERE first_read_at >= DATE_SUB(CURDATE(), INTERVAL ${period} DAY) 
        GROUP BY DATE(first_read_at), DATE_FORMAT(first_read_at, '%d %b')
        ORDER BY DATE(first_read_at)
      `;
    }
    
    let [bacaTrend] = [];
    try {
      [bacaTrend] = await connection.execute(bacaTrendQuery);
    } catch (error) {
      console.log('book_reads table error:', error.message);
      bacaTrend = []; // Empty if no data
    }

    // 5. Category Distribution
    const [categoryDistribution] = await connection.execute(`
      SELECT 
        c.name,
        COUNT(b.id) as count
      FROM categories c
      JOIN books b ON b.category_id = c.id
      WHERE c.is_active = 1
      GROUP BY c.id, c.name
      ORDER BY count DESC
    `);

    // 6. Genre Distribution
    const [finalGenreDistribution] = await connection.execute(`
      SELECT 
        g.name as genre,
        COUNT(bg.book_id) as count
      FROM genres g
      JOIN book_genres bg ON bg.genre_id = g.id
      WHERE g.is_active = 1
      GROUP BY g.id, g.name
      ORDER BY count DESC
    `);

    // Response - Remove bacaTrend
    res.json({
      stats,
      topRated,
      mostPopular,
      mostRead,
      monthlyTrend,
      ratingTrend,
      ulasanTrend,
      bacaTrend,
      categoryDistribution,
      genreDistribution: finalGenreDistribution
    });

  } catch (error) {
    console.error('Analytics API Error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch analytics data',
      message: error.message 
    });
  } finally {
    if (connection) {
      await connection.end();
    }
  }
});

module.exports = router;