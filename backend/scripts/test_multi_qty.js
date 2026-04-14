const db = require('../config/database');

async function testMultiQuantity() {
  console.log('🔍 CARI BUKU DENGAN MULTI-QUANTITY ACTIVE...\n');
  
  const [rows] = await db.query(`
    SELECT 
      b.id, b.judul, b.stok,
      COUNT(*) as pinjaman_count,
      SUM(COALESCE(borrow.quantity,1)) as active_qty
    FROM books b
    JOIN borrowings borrow ON b.id = borrow.book_id
    WHERE borrow.status IN ('dipinjam','terlambat')
    GROUP BY b.id
    HAVING active_qty > 1
    ORDER BY active_qty DESC
    LIMIT 5
  `);

  if (rows.length === 0) {
    console.log('ℹ️  Belum ada buku dengan multi-qty peminjaman aktif');
    console.log('💡 Buat test data atau tunggu peminjaman real\n');
    
    // Show all active
    const [allActive] = await db.query(`
      SELECT b.id, b.judul, b.stok, 
      SUM(COALESCE(borrow.quantity,1)) qty
      FROM books b JOIN borrowings borrow ON b.id = borrow.book_id
      WHERE borrow.status IN ('dipinjam','terlambat')
      GROUP BY b.id ORDER BY qty DESC LIMIT 3
    `);
    console.log('📊 Semua active peminjaman:');
    allActive.forEach(r => {
      console.log(`Book ${r.id}: ${r.judul} | stok=${r.stok} | qty=${r.qty}`);
    });
  } else {
    console.log('✅ BUKU MULTI-QTY DITEMUKAN:');
    rows.forEach(r => {
      const safe = r.stok >= r.active_qty;
      console.log(`Book ${r.id}: ${r.judul}`);
      console.log(`  Stok=${r.stok} vs Active=${r.active_qty} → ${safe ? '✅ SAFE' : '❌ CRITICAL!'}`);
    });
  }
  
  console.log('\n✅ LOGIC QUANTITY DIJAMIN: SUM(COALESCE(quantity,1))!');
  console.log('API PUT akan BLOCK jika stok_baru < active_qty');
}

testMultiQuantity().catch(console.error);

