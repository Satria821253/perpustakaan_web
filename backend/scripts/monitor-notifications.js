const axios = require('axios');
const db = require('../config/database');

const BASE_URL = 'http://localhost:5000';

async function testServerStatus() {
  console.log('🔍 TESTING SERVER STATUS');
  console.log('=' .repeat(40));
  
  try {
    // Test server health
    const response = await axios.get(BASE_URL);
    console.log(' Server running:', response.data.message);
    
    // Test API endpoints
    const endpoints = [
      '/api/borrowings/stats',
      '/api/payments/stats',
      '/api/notifications'
    ];
    
    for (const endpoint of endpoints) {
      try {
        const res = await axios.get(BASE_URL + endpoint);
        console.log(` ${endpoint}: OK`);
      } catch (error) {
        console.log(`❌ ${endpoint}: ${error.response?.status || 'ERROR'}`);
      }
    }
    
  } catch (error) {
    console.log('❌ Server tidak berjalan atau tidak dapat diakses');
    console.log('💡 Pastikan server sudah dijalankan dengan: node index.js');
  }
}

async function createTestScenarios() {
  console.log('\n CREATING TEST SCENARIOS');
  console.log('=' .repeat(40));
  
  try {
    // 1. Buat peminjaman yang akan jatuh tempo H-3
    console.log('\n1️⃣  Membuat skenario H-3 jatuh tempo...');
    
    await db.query(`
      UPDATE borrowings 
      SET tanggal_kembali = DATE_ADD(CURDATE(), INTERVAL 3 DAY),
          status = 'dipinjam'
      WHERE id = (SELECT * FROM (SELECT id FROM borrowings LIMIT 1) as temp)
    `);
    
    console.log(' Skenario H-3 dibuat');
    
    // 2. Buat peminjaman yang akan jatuh tempo H-1
    console.log('\n2️⃣  Membuat skenario H-1 jatuh tempo...');
    
    const [borrowings] = await db.query('SELECT id FROM borrowings LIMIT 2');
    if (borrowings.length > 1) {
      await db.query(`
        UPDATE borrowings 
        SET tanggal_kembali = DATE_ADD(CURDATE(), INTERVAL 1 DAY),
            status = 'dipinjam'
        WHERE id = ?
      `, [borrowings[1].id]);
      
      console.log(' Skenario H-1 dibuat');
    }
    
    // 3. Buat peminjaman terlambat belum bayar
    console.log('\n3️⃣  Membuat skenario terlambat belum bayar...');
    
    if (borrowings.length > 0) {
      await db.query(`
        UPDATE borrowings 
        SET tanggal_kembali = DATE_SUB(CURDATE(), INTERVAL 2 DAY),
            status = 'dipinjam',
            denda = 2000,
            denda_dibayar = FALSE,
            tanggal_bayar_denda = NULL
        WHERE id = ?
      `, [borrowings[0].id]);
      
      console.log(' Skenario terlambat belum bayar dibuat');
    }
    
    // 4. Buat peminjaman terlambat sudah bayar (grace period)
    console.log('\n4️⃣  Membuat skenario grace period...');
    
    const [newBorrowing] = await db.query(`
      INSERT INTO borrowings (anggota_id, book_id, quantity, tanggal_pinjam, tanggal_kembali, durasi_pinjam, status, kanal, denda, denda_dibayar, tanggal_bayar_denda)
      SELECT anggota_id, book_id, 1, CURDATE(), DATE_SUB(CURDATE(), INTERVAL 1 DAY), 7, 'dipinjam', 'online', 1000, TRUE, NOW()
      FROM borrowings 
      LIMIT 1
    `);
    
    console.log(' Skenario grace period dibuat');
    
    // 5. Tampilkan ringkasan skenario
    console.log('\n RINGKASAN SKENARIO TEST:');
    
    const [scenarios] = await db.query(`
      SELECT 
        CASE 
          WHEN DATEDIFF(tanggal_kembali, CURDATE()) = 3 THEN 'H-3 Jatuh Tempo'
          WHEN DATEDIFF(tanggal_kembali, CURDATE()) = 1 THEN 'H-1 Jatuh Tempo'
          WHEN tanggal_kembali < CURDATE() AND (denda_dibayar = FALSE OR denda_dibayar IS NULL) THEN 'Terlambat Belum Bayar'
          WHEN tanggal_kembali < CURDATE() AND denda_dibayar = TRUE THEN 'Terlambat Sudah Bayar (Grace Period)'
          ELSE 'Normal'
        END as skenario,
        COUNT(*) as jumlah
      FROM borrowings 
      WHERE status = 'dipinjam'
      GROUP BY skenario
    `);
    
    for (const s of scenarios) {
      console.log(`   - ${s.skenario}: ${s.jumlah} peminjaman`);
    }
    
  } catch (error) {
    console.error('❌ Error creating scenarios:', error.message);
  }
}

async function testNotificationManual() {
  console.log('\n🔔 TESTING MANUAL NOTIFICATIONS');
  console.log('=' .repeat(40));
  
  try {
    // Import scheduler functions
    const { sendNotification, insertNotificationSafe } = require('../jobs/notification-scheduler-enhanced');
    
    // 1. Test insert notification
    console.log('\n1️⃣  Testing notification insert...');
    
    const testUserId = 1;
    const result = await insertNotificationSafe(
      testUserId,
      '🧪 Manual Test Notification',
      'Ini adalah test notifikasi manual untuk memastikan sistem berjalan dengan baik.',
      'info'
    );
    
    console.log(`${result ? '' : '❌'} Notification insert: ${result ? 'SUCCESS' : 'FAILED (mungkin duplikat)'}`);
    
    // 2. Test FCM (jika ada token)
    console.log('\n2️⃣  Testing FCM notification...');
    
    const [users] = await db.query(`
      SELECT id, nama, fcm_token 
      FROM users 
      WHERE fcm_token IS NOT NULL AND fcm_token != ''
      LIMIT 1
    `);
    
    if (users.length > 0) {
      const user = users[0];
      console.log(` Mengirim test FCM ke: ${user.nama}`);
      
      try {
        await sendNotification(user.fcm_token, {
          title: '🧪 Test FCM Ujikom',
          body: `Halo ${user.nama}! Sistem notifikasi ujikom berjalan dengan baik.`,
          data: {
            type: 'test_manual',
            timestamp: new Date().toISOString(),
            user_id: user.id.toString()
          }
        });
        console.log(' FCM notification sent successfully');
      } catch (fcmError) {
        console.log('❌ FCM notification failed:', fcmError.message);
      }
    } else {
      console.log('  Tidak ada user dengan FCM token untuk test');
    }
    
    // 3. Test duplikasi prevention
    console.log('\n3️⃣  Testing duplicate prevention...');
    
    const duplicate = await insertNotificationSafe(
      testUserId,
      '🧪 Manual Test Notification',
      'Ini adalah test notifikasi manual untuk memastikan sistem berjalan dengan baik.',
      'info'
    );
    
    console.log(`${!duplicate ? '' : '❌'} Duplicate prevention: ${!duplicate ? 'WORKING' : 'FAILED'}`);
    
  } catch (error) {
    console.error('❌ Error testing notifications:', error.message);
  }
}

async function simulateCronExecution() {
  console.log('\n⏰ SIMULATING CRON JOB EXECUTION');
  console.log('=' .repeat(40));
  
  try {
    // Simulasi notifikasi H-3
    console.log('\n📅 Simulasi notifikasi H-3...');
    
    const [dueSoon3] = await db.query(`
      SELECT b.id, bk.judul, u.id as user_id, u.nama, u.fcm_token
      FROM borrowings b
      JOIN anggota a ON b.anggota_id = a.id
      JOIN users u ON a.user_id = u.id
      JOIN books bk ON b.book_id = bk.id
      WHERE b.status = 'dipinjam'
        AND DATEDIFF(b.tanggal_kembali, CURDATE()) = 3
    `);
    
    console.log(` Ditemukan ${dueSoon3.length} buku yang akan jatuh tempo H-3:`);
    for (const b of dueSoon3) {
      console.log(`   - ${b.nama}: "${b.judul}"`);
    }
    
    // Simulasi notifikasi H-1
    console.log('\n📅 Simulasi notifikasi H-1...');
    
    const [dueSoon1] = await db.query(`
      SELECT b.id, bk.judul, u.id as user_id, u.nama, u.fcm_token
      FROM borrowings b
      JOIN anggota a ON b.anggota_id = a.id
      JOIN users u ON a.user_id = u.id
      JOIN books bk ON b.book_id = bk.id
      WHERE b.status = 'dipinjam'
        AND DATEDIFF(b.tanggal_kembali, CURDATE()) = 1
    `);
    
    console.log(` Ditemukan ${dueSoon1.length} buku yang akan jatuh tempo H-1:`);
    for (const b of dueSoon1) {
      console.log(`   - ${b.nama}: "${b.judul}"`);
    }
    
    // Simulasi notifikasi terlambat
    console.log('\n🔴 Simulasi notifikasi terlambat...');
    
    const [overdue] = await db.query(`
      SELECT b.id, bk.judul, b.denda_dibayar, b.tanggal_bayar_denda,
             DATEDIFF(CURDATE(), b.tanggal_kembali) as hari_terlambat,
             u.id as user_id, u.nama, u.fcm_token
      FROM borrowings b
      JOIN anggota a ON b.anggota_id = a.id
      JOIN users u ON a.user_id = u.id
      JOIN books bk ON b.book_id = bk.id
      WHERE b.status = 'dipinjam'
        AND b.tanggal_kembali < CURDATE()
    `);
    
    console.log(` Ditemukan ${overdue.length} buku terlambat:`);
    for (const b of overdue) {
      const isInGracePeriod = b.denda_dibayar && b.tanggal_bayar_denda && 
        (new Date() - new Date(b.tanggal_bayar_denda)) < (24 * 60 * 60 * 1000);
      
      let status = 'Belum bayar denda';
      if (b.denda_dibayar && isInGracePeriod) status = '💚 Grace period aktif';
      else if (b.denda_dibayar) status = ' Grace period habis';
      
      console.log(`   - ${b.nama}: "${b.judul}" (${b.hari_terlambat} hari) - ${status}`);
    }
    
  } catch (error) {
    console.error('❌ Error simulating cron:', error.message);
  }
}

async function checkSystemHealth() {
  console.log('\n🏥 SYSTEM HEALTH CHECK');
  console.log('=' .repeat(40));
  
  try {
    // 1. Database connection
    console.log('\n💾 Database Status:');
    const [dbTest] = await db.query('SELECT 1 as test');
    console.log(` Database connection: ${dbTest[0].test === 1 ? 'OK' : 'FAILED'}`);
    
    // 2. Table structures
    const tables = ['borrowings', 'notifications', 'users', 'anggota'];
    for (const table of tables) {
      try {
        const [count] = await db.query(`SELECT COUNT(*) as count FROM ${table}`);
        console.log(` Table ${table}: ${count[0].count} records`);
      } catch (error) {
        console.log(`❌ Table ${table}: ERROR`);
      }
    }
    
    // 3. Required columns
    console.log('\n Required Columns:');
    const [columns] = await db.query(`
      SELECT TABLE_NAME, COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = ? 
        AND ((TABLE_NAME = 'borrowings' AND COLUMN_NAME = 'tanggal_bayar_denda')
          OR (TABLE_NAME = 'users' AND COLUMN_NAME = 'fcm_token'))
    `, [process.env.DB_NAME || 'ei_book']);
    
    const hasGracePeriodColumn = columns.some(c => c.COLUMN_NAME === 'tanggal_bayar_denda');
    const hasFcmColumn = columns.some(c => c.COLUMN_NAME === 'fcm_token');
    
    console.log(`${hasGracePeriodColumn ? '' : '❌'} Grace period column (tanggal_bayar_denda)`);
    console.log(`${hasFcmColumn ? '' : '❌'} FCM token column`);
    
    // 4. Notification stats
    console.log('\n Notification Statistics:');
    const [notifStats] = await db.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(DISTINCT user_id) as unique_users,
        MAX(created_at) as last_notification
      FROM notifications
      WHERE DATE(created_at) >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
    `);
    
    const stats = notifStats[0];
    console.log(` Total notifications (7 days): ${stats.total}`);
    console.log(` Unique users notified: ${stats.unique_users}`);
    console.log(`⏰ Last notification: ${stats.last_notification || 'None'}`);
    
    console.log('\n System health check completed');
    
  } catch (error) {
    console.error('❌ Health check error:', error.message);
  }
}

async function main() {
  const args = process.argv.slice(2);
  
  console.log('🚀 NOTIFICATION SYSTEM TESTING & MONITORING');
  console.log('=' .repeat(60));
  console.log('⏰ Current time:', new Date().toLocaleString('id-ID'));
  
  if (args.includes('--server')) {
    await testServerStatus();
  }
  
  if (args.includes('--scenarios')) {
    await createTestScenarios();
  }
  
  if (args.includes('--manual')) {
    await testNotificationManual();
  }
  
  if (args.includes('--simulate')) {
    await simulateCronExecution();
  }
  
  if (args.includes('--health')) {
    await checkSystemHealth();
  }
  
  if (args.includes('--all')) {
    await testServerStatus();
    await createTestScenarios();
    await testNotificationManual();
    await simulateCronExecution();
    await checkSystemHealth();
  }
  
  if (args.length === 0) {
    console.log('\n📖 USAGE:');
    console.log('  node monitor-notifications.js --server     # Test server status');
    console.log('  node monitor-notifications.js --scenarios  # Create test scenarios');
    console.log('  node monitor-notifications.js --manual     # Test manual notifications');
    console.log('  node monitor-notifications.js --simulate   # Simulate cron jobs');
    console.log('  node monitor-notifications.js --health     # System health check');
    console.log('  node monitor-notifications.js --all        # Run all tests');
    
    // Default: quick health check
    await checkSystemHealth();
  }
  
  process.exit(0);
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { 
  testServerStatus, 
  createTestScenarios, 
  testNotificationManual, 
  simulateCronExecution,
  checkSystemHealth 
};