const db = require('../config/database');

/**
 * AI-powered recommendation service
 * Menggunakan collaborative filtering sederhana
 */

class AIRecommendationService {
  /**
   * Generate rekomendasi untuk user yang belum isi preferensi
   * Berdasarkan:
   * 1. Riwayat peminjaman user (jika ada)
   * 2. Collaborative filtering (user dengan perilaku serupa)
   * 3. Fallback ke buku populer
   */
  async getRecommendationsForUser(userId) {
    try {
      // 1. Cek riwayat peminjaman user
      const [userHistory] = await db.query(`
        SELECT DISTINCT b.id, b.category_id, b.pengarang,
          GROUP_CONCAT(DISTINCT g.id) as genre_ids
        FROM borrowings br
        JOIN anggota a ON br.anggota_id = a.id
        JOIN books b ON br.book_id = b.id
        LEFT JOIN book_genres bg ON b.id = bg.book_id
        LEFT JOIN genres g ON bg.genre_id = g.id
        WHERE a.user_id = ?
        GROUP BY b.id
        LIMIT 10
      `, [userId]);

      if (userHistory.length > 0) {
        // User punya riwayat, gunakan collaborative filtering
        return await this.collaborativeFiltering(userId, userHistory);
      }

      // 2. User baru tanpa riwayat, gunakan content-based populer
      return await this.getPopularBooks();
    } catch (error) {
      console.error('AI Recommendation error:', error);
      // Fallback ke buku populer
      return await this.getPopularBooks();
    }
  }

  /**
   * Collaborative Filtering
   * Cari user lain yang pinjam buku serupa, lalu rekomendasikan buku yang mereka suka
   */
  async collaborativeFiltering(userId, userHistory) {
    const bookIds = userHistory.map(b => b.id);
    
    if (bookIds.length === 0) {
      return await this.getPopularBooks();
    }

    // Cari user lain yang pinjam buku yang sama
    const [similarUsers] = await db.query(`
      SELECT DISTINCT a.user_id, COUNT(*) as similarity_score
      FROM borrowings br
      JOIN anggota a ON br.anggota_id = a.id
      WHERE br.book_id IN (${bookIds.join(',')})
        AND a.user_id != ?
      GROUP BY a.user_id
      ORDER BY similarity_score DESC
      LIMIT 10
    `, [userId]);

    if (similarUsers.length === 0) {
      return await this.getPopularBooks();
    }

    const similarUserIds = similarUsers.map(u => u.user_id);

    // Ambil buku yang dipinjam similar users tapi belum dipinjam current user
    const [recommendations] = await db.query(`
      SELECT DISTINCT b.*, c.name as category_name,
        GROUP_CONCAT(DISTINCT g.name SEPARATOR ', ') as genre,
        COUNT(DISTINCT br.id) as recommendation_score
      FROM borrowings br
      JOIN anggota a ON br.anggota_id = a.id
      JOIN books b ON br.book_id = b.id
      LEFT JOIN categories c ON b.category_id = c.id
      LEFT JOIN book_genres bg ON b.id = bg.book_id
      LEFT JOIN genres g ON bg.genre_id = g.id
      WHERE a.user_id IN (${similarUserIds.join(',')})
        AND b.id NOT IN (${bookIds.join(',')})
        AND b.status = 'tersedia'
      GROUP BY b.id
      ORDER BY recommendation_score DESC, b.rating DESC, b.total_dipinjam DESC
      LIMIT 20
    `);

    if (recommendations.length > 0) {
      return recommendations;
    }

    // Fallback ke content-based dari riwayat user
    return await this.contentBasedFromHistory(userHistory);
  }

  /**
   * Content-based recommendation dari riwayat user
   */
  async contentBasedFromHistory(userHistory) {
    // Ekstrak kategori dan pengarang favorit
    const categories = [...new Set(userHistory.map(b => b.category_id).filter(Boolean))];
    const authors = [...new Set(userHistory.map(b => b.pengarang).filter(Boolean))];
    const bookIds = userHistory.map(b => b.id);

    if (categories.length === 0 && authors.length === 0) {
      return await this.getPopularBooks();
    }

    let scoreParts = [];
    let params = [];

    if (categories.length > 0) {
      scoreParts.push(`CASE WHEN b.category_id IN (${categories.join(',')}) THEN 2 ELSE 0 END`);
    }

    if (authors.length > 0) {
      scoreParts.push(`CASE WHEN b.pengarang IN (${authors.map(() => '?').join(',')}) THEN 2 ELSE 0 END`);
      params.push(...authors);
    }

    const scoreFormula = scoreParts.join(' + ');

    let query = `
      SELECT DISTINCT b.*, c.name as category_name,
        GROUP_CONCAT(DISTINCT g.name SEPARATOR ', ') as genre,
        (${scoreFormula}) as relevance_score
      FROM books b
      LEFT JOIN categories c ON b.category_id = c.id
      LEFT JOIN book_genres bg ON b.id = bg.book_id
      LEFT JOIN genres g ON bg.genre_id = g.id
      WHERE b.status = 'tersedia'
        AND b.id NOT IN (${bookIds.join(',')})
      GROUP BY b.id
      HAVING relevance_score > 0
      ORDER BY relevance_score DESC, b.rating DESC, b.total_dipinjam DESC
      LIMIT 20
    `;

    const [books] = await db.query(query, params);
    
    if (books.length > 0) {
      return books;
    }

    return await this.getPopularBooks();
  }

  /**
   * Fallback: Buku populer dengan rating tinggi
   */
  async getPopularBooks() {
    const [books] = await db.query(`
      SELECT DISTINCT b.*, c.name as category_name,
        GROUP_CONCAT(DISTINCT g.name SEPARATOR ', ') as genre
      FROM books b
      LEFT JOIN categories c ON b.category_id = c.id
      LEFT JOIN book_genres bg ON b.id = bg.book_id
      LEFT JOIN genres g ON bg.genre_id = g.id
      WHERE b.status = 'tersedia'
      GROUP BY b.id
      ORDER BY b.rating DESC, b.total_dipinjam DESC, b.created_at DESC
      LIMIT 20
    `);

    return books;
  }
}

module.exports = new AIRecommendationService();
