const mysql = require('mysql2/promise');
const path = require('path');

async function setupCoinConfig() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // Kosongkan password MySQL root Anda atau isi sesuai
    database: 'ei_book'
  });

  try {
    console.log('🪙 Setup coin_config...');
    
    // Buat tabel
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS coin_config (
        id INT PRIMARY KEY AUTO_INCREMENT,
        nilai_koin_rupiah INT NOT NULL DEFAULT 1000,
        deskripsi VARCHAR(255) DEFAULT 'Nilai 1 koin = Rp X',
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Set default
    await connection.execute(
      'INSERT INTO coin_config (nilai_koin_rupiah) VALUES (1000) ON DUPLICATE KEY UPDATE nilai_koin_rupiah = 1000'
    );

    // Update user demo koin
    await connection.execute("UPDATE users SET koin = 100 WHERE role = 'anggota'");

    // Verifikasi
    const [rows] = await connection.execute('SELECT * FROM coin_config LIMIT 1');
    console.log('✅ Coin Config:', rows[0]);
    
    console.log('🎉 Setup selesai! 1 koin = Rp 1.000');
    console.log('🔄 Jalankan: cd backend && npm start');
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await connection.end();
  }
}

setupCoinConfig();
