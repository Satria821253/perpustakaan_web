const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: 'ei_book'
};

async function fixRoles() {
  let connection;
  
  try {
    console.log('🔄 Connecting to database...');
    connection = await mysql.createConnection(dbConfig);
    
    console.log('🔧 Fixing anggota roles...');
    
    // Update role to anggota for users that exist in anggota table
    const [result] = await connection.query(
      `UPDATE users u
       INNER JOIN anggota a ON u.id = a.user_id
       SET u.role = 'anggota'
       WHERE u.role != 'anggota'`
    );
    
    console.log(`✅ Fixed ${result.affectedRows} user roles`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

fixRoles();
