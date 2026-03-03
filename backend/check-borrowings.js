const mysql = require('mysql2/promise');

async function checkBorrowings() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'ei_book'
  });

  try {
    const [rows] = await connection.query(`
      SELECT 
        b.id,
        u.nama as anggota,
        bk.judul as buku,
        b.tanggal_pinjam,
        b.tanggal_kembali,
        b.status,
        b.kanal,
        b.created_at
      FROM borrowings b
      INNER JOIN anggota a ON b.anggota_id = a.id
      INNER JOIN users u ON a.user_id = u.id
      INNER JOIN books bk ON b.book_id = bk.id
      ORDER BY b.created_at DESC
      LIMIT 10
    `);

    console.log('\n=== DATA PEMINJAMAN TERAKHIR ===\n');
    
    if (rows.length === 0) {
      console.log('❌ Tidak ada data peminjaman');
    } else {
      console.log(`✅ Total: ${rows.length} peminjaman\n`);
      rows.forEach((row, i) => {
        console.log(`${i + 1}. ID: ${row.id}`);
        console.log(`   Anggota: ${row.anggota}`);
        console.log(`   Buku: ${row.buku}`);
        console.log(`   Pinjam: ${row.tanggal_pinjam}`);
        console.log(`   Kembali: ${row.tanggal_kembali}`);
        console.log(`   Status: ${row.status}`);
        console.log(`   Kanal: ${row.kanal}`);
        console.log(`   Dibuat: ${row.created_at}`);
        console.log('');
      });
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await connection.end();
  }
}

checkBorrowings();
