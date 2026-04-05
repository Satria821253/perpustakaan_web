const db = require('./config/database');

async function checkDatabase() {
  try {
    console.log('=== CHECKING DATABASE ===\n');

    // 1. Cek total buku
    const [totalBooks] = await db.query("SELECT COUNT(*) as total FROM books");
    console.log('1. Total buku di database:', totalBooks[0].total);

    // 2. Cek buku tersedia
    const [availableBooks] = await db.query("SELECT COUNT(*) as total FROM books WHERE status = 'tersedia'");
    console.log('2. Buku tersedia:', availableBooks[0].total);

    // 3. Cek buku dengan rating >= 4.0
    const [highRatedBooks] = await db.query("SELECT COUNT(*) as total FROM books WHERE rating >= 4.0");
    console.log('3. Buku rating >= 4.0:', highRatedBooks[0].total);

    // 4. Cek buku tersedia dengan rating >= 4.0
    const [targetBooks] = await db.query("SELECT COUNT(*) as total FROM books WHERE status = 'tersedia' AND rating >= 4.0");
    console.log('4. Buku tersedia + rating >= 4.0:', targetBooks[0].total);

    // 5. Sample buku
    const [sampleBooks] = await db.query(`
      SELECT id, judul, status, rating, stok 
      FROM books 
      LIMIT 10
    `);
    console.log('\n5. Sample 10 buku pertama:');
    console.table(sampleBooks);

    // 6. Cek query rekomendasi
    const [recoBooks] = await db.query(`
      SELECT DISTINCT b.*, c.name as category_name,
        GROUP_CONCAT(DISTINCT g.name SEPARATOR ', ') as genre
      FROM books b
      LEFT JOIN categories c ON b.category_id = c.id
      LEFT JOIN book_genres bg ON b.id = bg.book_id
      LEFT JOIN genres g ON bg.genre_id = g.id
      WHERE b.status = 'tersedia'
      GROUP BY b.id
      ORDER BY b.rating DESC, b.total_dipinjam DESC, b.created_at DESC
      LIMIT 5
    `);
    console.log('\n6. Query rekomendasi (5 buku):');
    console.table(recoBooks.map(b => ({
      id: b.id,
      judul: b.judul,
      status: b.status,
      rating: b.rating,
      stok: b.stok,
      category: b.category_name
    })));

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkDatabase();
