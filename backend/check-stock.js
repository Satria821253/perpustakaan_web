const mysql = require('mysql2/promise');

async function checkBookStock() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'ei_book'
  });

  try {
    const [rows] = await connection.query(`
      SELECT 
        id,
        judul,
        stok,
        total_dipinjam
      FROM books
      WHERE judul LIKE '%Dilan%'
    `);

    console.log('\n=== CEK STOK BUKU ===\n');
    
    rows.forEach(book => {
      console.log(`Buku: ${book.judul}`);
      console.log(`Stok Tersedia: ${book.stok}`);
      console.log(`Total Dipinjam: ${book.total_dipinjam}`);
      console.log('');
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await connection.end();
  }
}

checkBookStock();
