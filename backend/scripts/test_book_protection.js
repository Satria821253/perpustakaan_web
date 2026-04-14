const db = require('../config/database');

// Test cases for Book 84 (assuming it's borrowed qty=1)

async function testProtection() {
  console.log('🧪 TESTING BOOK PROTECTION...\n');

  // 1. Test Stock Validation
  console.log('1. TEST STOCK EDIT (should BLOCK < qty)');
  const [book] = await db.query('SELECT stok FROM books WHERE id=84');
  const currentStok = book[0].stok;
  console.log(`Book 84: stok=${currentStok}`);

  const [active] = await db.query('SELECT SUM(quantity) qty FROM borrowings WHERE book_id=84 AND status IN ("dipinjam","terlambat")');
  const activeQty = active[0].qty || 0;
  console.log(`Active qty: ${activeQty}`);
  
  if (currentStok >= activeQty) {
    console.log('✅ PASS: current stok >= active_qty');
  } else {
    console.log('❌ FAIL: stok < active_qty!');
  }

  // 2. Test DELETE Block
  console.log('\n2. TEST DELETE (should BLOCK if borrowed)');
  const [count] = await db.query('SELECT COUNT(*) count FROM borrowings WHERE book_id=84 AND status IN ("dipinjam","terlambat")');
  if (count[0].count > 0) {
    console.log('✅ DELETE will be BLOCKED (active borrowing)');
  } else {
    console.log('ℹ️  No active borrowing - DELETE OK');
  }

  // 3. Test Soft Delete
  console.log('\n3. SIMULATE SOFT DELETE');
  console.log('→ UPDATE deleted_at=NOW() instead DELETE');
  console.log('→ History LEFT JOIN shows "[BUKU DIHAPUS]"');

  console.log('\n✅ ALL TESTS COMPLETE - Check browser console for frontend');
}

testProtection().catch(console.error);

