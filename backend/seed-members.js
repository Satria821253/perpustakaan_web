const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: 'ei_book'
};

async function seedMembers() {
  let connection;
  
  try {
    console.log('🔄 Connecting to database...');
    connection = await mysql.createConnection(dbConfig);
    
    // Hash password
    const hashedPassword = await bcrypt.hash('123456', 10);
    
    console.log('📝 Inserting 3 anggota...');
    
    const members = [
      {
        email: 'ahmad.rizki@test.com',
        nama: 'Ahmad Rizki',
        no_telepon: '081234567890',
        nomor_anggota: 'A-20240101-001',
        koin: 100,
        points: 50
      },
      {
        email: 'siti.nurhaliza@test.com',
        nama: 'Siti Nurhaliza',
        no_telepon: '081234567891',
        nomor_anggota: 'A-20240101-002',
        koin: 150,
        points: 75
      },
      {
        email: 'budi.santoso@test.com',
        nama: 'Budi Santoso',
        no_telepon: '081234567892',
        nomor_anggota: 'A-20240101-003',
        koin: 80,
        points: 30
      }
    ];
    
    for (const member of members) {
      // Insert into users table
      const [result] = await connection.query(
        `INSERT INTO users (email, password, nama, role) 
         VALUES (?, ?, ?, 'anggota')
         ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)`,
        [member.email, hashedPassword, member.nama]
      );
      
      const userId = result.insertId;
      
      // Insert into anggota table
      await connection.query(
        `INSERT INTO anggota (user_id, nomor_anggota, no_telepon, koin, points, status) 
         VALUES (?, ?, ?, ?, ?, 'active')
         ON DUPLICATE KEY UPDATE 
         nomor_anggota = VALUES(nomor_anggota),
         no_telepon = VALUES(no_telepon),
         koin = VALUES(koin),
         points = VALUES(points)`,
        [userId, member.nomor_anggota, member.no_telepon, member.koin, member.points]
      );
      
      console.log(`✅ ${member.nama} (${member.nomor_anggota})`);
    }
    
    console.log('\n✅ Seeder completed successfully!');
    console.log('\n📋 Login credentials:');
    console.log('   Email: ahmad.rizki@test.com');
    console.log('   Email: siti.nurhaliza@test.com');
    console.log('   Email: budi.santoso@test.com');
    console.log('   Password: 123456 (untuk semua)');
    
  } catch (error) {
    console.error('❌ Seeder failed:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

seedMembers();
