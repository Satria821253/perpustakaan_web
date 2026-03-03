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

    // 5. Category Distribution
    const [categoryDistribution] = await connection.execute(`
      SELECT 
        kategori as name,
        COUNT(*) as count
      FROM books
      WHERE kategori IS NOT NULL
      GROUP BY kategori
      ORDER BY count DESC
    `);

    // 6. Genre Distribution
    const [genreDistribution] = await connection.execute(`
      SELECT 
        genre,
        COUNT(*) as count
      FROM books
      WHERE genre IS NOT NULL AND genre != ''
      GROUP BY genre
      ORDER BY count DESC
    `);

    // Process genre distribution to split comma-separated genres
    const processedGenres = {};
    genreDistribution.forEach(row => {
      if (row.genre) {
        // Split by comma and trim whitespace
        const genres = row.genre.split(',').map(g => g.trim()).filter(g => g.length > 0);
        genres.forEach(genre => {
          if (processedGenres[genre]) {
            processedGenres[genre] += row.count;
          } else {
            processedGenres[genre] = row.count;
          }
        });
      }
    });

    // Convert to array and sort by count
    const finalGenreDistribution = Object.entries(processedGenres)
      .map(([genre, count]) => ({ genre, count }))
      .sort((a, b) => b.count - a.count);

    // Response
    res.json({
      stats,
      topRated,
      mostPopular,
      mostRead,
      monthlyTrend,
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