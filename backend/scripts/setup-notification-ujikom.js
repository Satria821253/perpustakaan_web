const mysql = require('mysql2/promise');
require('dotenv').config();

async function addTanggalBayarDendaColumn() {
  let connection;
  
  try {
    // Koneksi ke database
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'ei_book'
    });

    console.log('🔗 Terhubung ke database MySQL');

    // 1. CEK APAKAH KOLOM SUDAH ADA
    console.log('\n Mengecek kolom tanggal_bayar_denda...');
    
    const [columns] = await connection.execute(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'borrowings' AND COLUMN_NAME = 'tanggal_bayar_denda'
    `, [process.env.DB_NAME || 'ei_book']);

    if (columns.length > 0) {
      console.log(' Kolom tanggal_bayar_denda sudah ada');
      
      // Cek data yang sudah ada
      const [existingData] = await connection.execute(`
        SELECT COUNT(*) as total,
               SUM(CASE WHEN tanggal_bayar_denda IS NOT NULL THEN 1 ELSE 0 END) as with_date,
               SUM(CASE WHEN denda_dibayar = TRUE AND tanggal_bayar_denda IS NULL THEN 1 ELSE 0 END) as need_update
        FROM borrowings 
        WHERE denda > 0
      `);
      
      console.log(` Status data denda:`);
      console.log(`   - Total records dengan denda: ${existingData[0].total}`);
      console.log(`   - Sudah ada tanggal bayar: ${existingData[0].with_date}`);
      console.log(`   - Perlu update tanggal: ${existingData[0].need_update}`);
      
    } else {
      console.log('❌ Kolom tanggal_bayar_denda belum ada, menambahkan...');
      
      // Tambah kolom
      await connection.execute(`
        ALTER TABLE borrowings 
        ADD COLUMN tanggal_bayar_denda DATETIME NULL 
        COMMENT 'Tanggal pembayaran denda untuk implementasi grace period 24 jam'
      `);
      
      console.log(' Kolom tanggal_bayar_denda berhasil ditambahkan');
    }

    // 2. UPDATE DATA YANG SUDAH BAYAR DENDA TAPI BELUM ADA TANGGAL
    console.log('\n Mengupdate records yang sudah bayar denda...');
    
    const [updateResult] = await connection.execute(`
      UPDATE borrowings 
      SET tanggal_bayar_denda = COALESCE(updated_at, created_at)
      WHERE denda_dibayar = TRUE 
        AND tanggal_bayar_denda IS NULL 
        AND denda > 0
    `);
    
    console.log(` Updated ${updateResult.affectedRows} records dengan tanggal bayar denda`);

    // 3. CEK DUPLIKASI NOTIFIKASI
    console.log('\n🔍 Mengecek duplikasi notifikasi...');
    
    const [duplicateNotifications] = await connection.execute(`
      SELECT user_id, title, message, DATE(created_at) as date, COUNT(*) as count
      FROM notifications 
      WHERE type IN ('reminder', 'denda', 'reminder_due_soon', 'alert_overdue')
        AND DATE(created_at) >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      GROUP BY user_id, title, message, DATE(created_at)
      HAVING COUNT(*) > 1
      ORDER BY count DESC, date DESC
    `);

    if (duplicateNotifications.length > 0) {
      console.log(`  Ditemukan ${duplicateNotifications.length} grup notifikasi duplikat:`);
      
      for (const dup of duplicateNotifications.slice(0, 5)) {
        console.log(`   - User ${dup.user_id}: "${dup.title}" (${dup.count}x pada ${dup.date})`);
      }
      
      // Hapus duplikat (keep yang terbaru)
      console.log('\n🧹 Membersihkan duplikasi notifikasi...');
      
      const [cleanupResult] = await connection.execute(`
        DELETE n1 FROM notifications n1
        INNER JOIN notifications n2 
        WHERE n1.id < n2.id 
          AND n1.user_id = n2.user_id 
          AND n1.title = n2.title 
          AND n1.message = n2.message 
          AND DATE(n1.created_at) = DATE(n2.created_at)
          AND n1.type IN ('reminder', 'denda', 'reminder_due_soon', 'alert_overdue')
      `);
      
      console.log(` Dihapus ${cleanupResult.affectedRows} notifikasi duplikat`);
    } else {
      console.log(' Tidak ada duplikasi notifikasi ditemukan');
    }

    // 4. BUAT INDEX UNTUK PERFORMA
    console.log('\n Mengoptimalkan database...');
    
    try {
      // Index untuk cron job notifikasi
      await connection.execute(`
        CREATE INDEX IF NOT EXISTS idx_borrowings_notification 
        ON borrowings (status, tanggal_kembali, denda_dibayar)
      `);
      console.log(' Index untuk notifikasi dibuat');
      
      // Index untuk mencegah duplikasi notifikasi
      await connection.execute(`
        CREATE INDEX IF NOT EXISTS idx_notifications_duplicate 
        ON notifications (user_id, type, DATE(created_at))
      `);
      console.log(' Index untuk mencegah duplikasi dibuat');
      
    } catch (indexError) {
      console.log('ℹ️  Index mungkin sudah ada:', indexError.message);
    }

    // 5. VALIDASI FINAL
    console.log('\n VALIDASI FINAL:');
    
    const [finalCheck] = await connection.execute(`
      SELECT 
        COUNT(*) as total_borrowings,
        SUM(CASE WHEN denda > 0 THEN 1 ELSE 0 END) as with_fine,
        SUM(CASE WHEN denda > 0 AND denda_dibayar = TRUE THEN 1 ELSE 0 END) as fine_paid,
        SUM(CASE WHEN denda > 0 AND denda_dibayar = TRUE AND tanggal_bayar_denda IS NOT NULL THEN 1 ELSE 0 END) as with_payment_date
      FROM borrowings
    `);
    
    const stats = finalCheck[0];
    console.log(` Statistik borrowings:`);
    console.log(`   - Total peminjaman: ${stats.total_borrowings}`);
    console.log(`   - Dengan denda: ${stats.with_fine}`);
    console.log(`   - Denda sudah dibayar: ${stats.fine_paid}`);
    console.log(`   - Dengan tanggal bayar: ${stats.with_payment_date}`);
    
    const [notifStats] = await connection.execute(`
      SELECT 
        COUNT(*) as total_notifications,
        COUNT(DISTINCT user_id) as unique_users,
        SUM(CASE WHEN type IN ('reminder', 'denda', 'reminder_due_soon', 'alert_overdue') THEN 1 ELSE 0 END) as reminder_notifications
      FROM notifications
      WHERE DATE(created_at) >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
    `);
    
    const notifStat = notifStats[0];
    console.log(` Statistik notifikasi (7 hari terakhir):`);
    console.log(`   - Total notifikasi: ${notifStat.total_notifications}`);
    console.log(`   - User unik: ${notifStat.unique_users}`);
    console.log(`   - Notifikasi reminder: ${notifStat.reminder_notifications}`);

    console.log('\n🎉 MIGRATION SELESAI! Database siap untuk notifikasi push ujikom.');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Koneksi database ditutup');
    }
  }
}

// Jalankan script
if (require.main === module) {
  console.log('🚀 MIGRATION: Tambah kolom tanggal_bayar_denda & cleanup duplikasi');
  console.log('=' .repeat(60));
  
  addTanggalBayarDendaColumn()
    .then(() => {
      console.log('\n Script selesai dijalankan');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Script gagal:', error.message);
      process.exit(1);
    });
}

module.exports = { addTanggalBayarDendaColumn };