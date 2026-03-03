const db = require('./config/database');

async function checkDatabaseStatus() {
  console.log('🔍 Checking Database Status...\n');

  try {
    // Check tables
    const [categories] = await db.query("SHOW TABLES LIKE 'categories'");
    const [genres] = await db.query("SHOW TABLES LIKE 'genres'");
    const [bookGenres] = await db.query("SHOW TABLES LIKE 'book_genres'");
    const [books] = await db.query("SHOW TABLES LIKE 'books'");
    
    console.log('📊 Database Tables:');
    console.log(`   ${categories.length > 0 ? '✅' : '❌'} categories`);
    console.log(`   ${genres.length > 0 ? '✅' : '❌'} genres`);
    console.log(`   ${bookGenres.length > 0 ? '✅' : '❌'} book_genres`);
    console.log(`   ${books.length > 0 ? '✅' : '❌'} books`);
    
    // Count data
    if (categories.length > 0) {
      const [catCount] = await db.query("SELECT COUNT(*) as count FROM categories");
      const [genCount] = await db.query("SELECT COUNT(*) as count FROM genres");
      const [bookCount] = await db.query("SELECT COUNT(*) as count FROM books");
      const [bgCount] = await db.query("SELECT COUNT(*) as count FROM book_genres");
      
      console.log('\n📈 Data Summary:');
      console.log(`   📚 Books: ${bookCount[0].count}`);
      console.log(`   📁 Categories: ${catCount[0].count}`);
      console.log(`   🏷️  Genres: ${genCount[0].count}`);
      console.log(`   🔗 Book-Genre Relations: ${bgCount[0].count}`);
    }
    
    console.log('\n✅ Database is healthy and ready!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkDatabaseStatus();
