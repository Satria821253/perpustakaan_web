const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: 'ei_book'
};

async function checkSchema() {
  let connection;
  
  try {
    connection = await mysql.createConnection(dbConfig);
    
    console.log('📋 Borrowings table structure:');
    const [columns] = await connection.query('SHOW COLUMNS FROM borrowings');
    console.table(columns);
    
    console.log('\n📋 Users table structure:');
    const [userColumns] = await connection.query('SHOW COLUMNS FROM users');
    console.table(userColumns);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

checkSchema();
