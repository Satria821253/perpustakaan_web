const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkAndFixDatabase() {
  let connection;
  
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'ei_book'
    });

    console.log('🔗 Terhubung ke database MySQL');

    // 1. CEK STRUKTUR TABEL NOTIFICATIONS
    console.log('\n Mengecek struktur tabel notifications...');
    
    const [columns] = await connection.execute(`
      SELECT COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH, IS_NULLABLE, COLUMN_DEFAULT
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'notifications'
      ORDER BY ORDINAL_POSITION
    `, [process.env.DB_NAME || 'ei_book']);

    console.log(' Struktur tabel notifications:');
    for (const col of columns) {
      console.log(`   - ${col.COLUMN_NAME}: ${col.DATA_TYPE}${col.CHARACTER_MAXIMUM_LENGTH ? `(${col.CHARACTER_MAXIMUM_LENGTH})` : ''} ${col.IS_NULLABLE === 'YES' ? 'NULL' : 'NOT NULL'}`);
    }

    // 2. CEK KOLOM TYPE KHUSUS
    const typeColumn = columns.find(col => col.COLUMN_NAME === 'type');
    if (typeColumn && typeColumn.CHARACTER_MAXIMUM_LENGTH < 20) {
      console.log(`\n  Kolom 'type' terlalu pendek: ${typeColumn.CHARACTER_MAXIMUM_LENGTH} karakter`);
      console.log('🔧 Memperbesar kolom type...');
      
      await connection.execute(`
        ALTER TABLE notifications 
        MODIFY COLUMN type VARCHAR(50) NOT NULL DEFAULT 'info'
      `);
      
      console.log(' Kolom type berhasil diperbesar ke VARCHAR(50)');
    } else {
      console.log(` Kolom type sudah cukup: ${typeColumn?.CHARACTER_MAXIMUM_LENGTH || 'N/A'} karakter`);
    }

    // 3. CEK STRUKTUR TABEL BORROWINGS
    console.log('\n Mengecek struktur tabel borrowings...');
    
    const [borrowingColumns] = await connection.execute(`
      SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'borrowings'
        AND COLUMN_NAME IN ('tanggal_bayar_denda', 'denda', 'denda_dibayar')
      ORDER BY ORDINAL_POSITION
    `, [process.env.DB_NAME || 'ei_book']);

    console.log(' Kolom penting di borrowings:');
    for (const col of borrowingColumns) {
      console.log(`   - ${col.COLUMN_NAME}: ${col.DATA_TYPE} ${col.IS_NULLABLE === 'YES' ? 'NULL' : 'NOT NULL'}`);
    }

    // 4. CEK DATA SAMPLE
    console.log('\n Sample data borrowings dengan denda:');
    
    const [sampleBorrowings] = await connection.execute(`
      SELECT b.id, b.denda, b.denda_dibayar, b.tanggal_bayar_denda, b.status,
             bk.judul, u.nama
      FROM borrowings b
      JOIN anggota a ON b.anggota_id = a.id
      JOIN users u ON a.user_id = u.id
      JOIN books bk ON b.book_id = bk.id
      WHERE b.denda > 0
      LIMIT 5
    `);

    for (const b of sampleBorrowings) {
      console.log(`   - ID ${b.id}: ${b.nama} - "${b.judul}"`);
      console.log(`     Denda: Rp ${b.denda}, Dibayar: ${b.denda_dibayar ? 'Ya' : 'Tidak'}, Tanggal bayar: ${b.tanggal_bayar_denda || 'NULL'}`);
    }

    // 5. CEK SAMPLE NOTIFIKASI
    console.log('\n Sample notifikasi terbaru:');
    
    const [sampleNotifications] = await connection.execute(`
      SELECT n.id, n.user_id, n.type, n.title, n.created_at, u.nama
      FROM notifications n
      JOIN users u ON n.user_id = u.id
      ORDER BY n.created_at DESC
      LIMIT 5
    `);

    for (const n of sampleNotifications) {
      console.log(`   - ${n.nama}: [${n.type}] ${n.title} (${n.created_at})`);
    }

    // 6. CEK FCM TOKENS
    console.log('\n Status FCM tokens:');
    
    const [fcmStats] = await connection.execute(`
      SELECT 
        COUNT(*) as total_users,
        SUM(CASE WHEN fcm_token IS NOT NULL AND fcm_token != '' THEN 1 ELSE 0 END) as with_token,
        SUM(CASE WHEN fcm_token IS NULL OR fcm_token = '' THEN 1 ELSE 0 END) as without_token
      FROM users
    `);

    const fcm = fcmStats[0];
    console.log(`   - Total users: ${fcm.total_users}`);
    console.log(`   - Dengan FCM token: ${fcm.with_token}`);
    console.log(`   - Tanpa FCM token: ${fcm.without_token}`);

    // 7. BUAT INDEX YANG BENAR
    console.log('\n Membuat index yang diperlukan...');
    
    try {
      // Index untuk borrowings (tanpa IF NOT EXISTS karena MySQL versi lama)
      await connection.execute(`
        CREATE INDEX idx_borrowings_notification 
        ON borrowings (status, tanggal_kembali, denda_dibayar)
      `);
      console.log(' Index borrowings dibuat');
    } catch (error) {
      if (error.code === 'ER_DUP_KEYNAME') {
        console.log('ℹ️  Index borrowings sudah ada');
      } else {
        console.log('  Error index borrowings:', error.message);
      }
    }

    try {
      // Index untuk notifications
      await connection.execute(`
        CREATE INDEX idx_notifications_duplicate 
        ON notifications (user_id, type, created_at)
      `);
      console.log(' Index notifications dibuat');
    } catch (error) {
      if (error.code === 'ER_DUP_KEYNAME') {
        console.log('ℹ️  Index notifications sudah ada');
      } else {
        console.log('  Error index notifications:', error.message);
      }
    }

    console.log('\n Database check dan fix selesai!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

if (require.main === module) {
  checkAndFixDatabase();
}

module.exports = { checkAndFixDatabase };