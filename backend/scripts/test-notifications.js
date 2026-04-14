const db = require('../config/database');
const { sendNotification } = require('../jobs/notification-scheduler-enhanced');

async function testNotifications() {
  console.log('🧪 TESTING NOTIFICATION SYSTEM');
  console.log('=' .repeat(50));
  
  try {
    // 1. TEST DUPLIKASI NOTIFIKASI
    console.log('\n1️⃣  Testing duplicate notification prevention...');
    
    const testUserId = 1; // Ganti dengan user ID yang ada
    const testTitle = '🧪 Test Notification';
    const testMessage = 'This is a test notification for duplicate prevention';
    
    // Insert notifikasi pertama
    await db.query(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [testUserId, testTitle, testMessage, 'info'] // Ganti 'test' dengan 'info' karena ENUM
    );
    console.log(' First notification inserted');
    
    // Coba insert duplikat (harus dicegah)
    const { insertNotificationSafe } = require('../jobs/notification-scheduler-enhanced');
    const result = await insertNotificationSafe(testUserId, testTitle, testMessage, 'info');
    
    if (!result) {
      console.log(' Duplicate prevention working correctly');
    } else {
      console.log('❌ Duplicate prevention failed');
    }
    
    // 2. TEST GRACE PERIOD LOGIC
    console.log('\n2️⃣  Testing grace period logic...');
    
    const [borrowingsWithFine] = await db.query(`
      SELECT b.id, b.denda, b.denda_dibayar, b.tanggal_bayar_denda,
             TIMESTAMPDIFF(HOUR, b.tanggal_bayar_denda, NOW()) as hours_since_payment,
             u.id as user_id, bk.judul
      FROM borrowings b
      JOIN anggota a ON b.anggota_id = a.id
      JOIN users u ON a.user_id = u.id
      JOIN books bk ON b.book_id = bk.id
      WHERE b.denda > 0 AND b.denda_dibayar = TRUE
      LIMIT 3
    `);
    
    for (const b of borrowingsWithFine) {
      const isInGracePeriod = b.tanggal_bayar_denda && b.hours_since_payment < 24;
      console.log(` Borrowing ${b.id} (${b.judul}):`);
      console.log(`   - Denda: Rp ${b.denda}`);
      console.log(`   - Dibayar: ${b.denda_dibayar ? 'Ya' : 'Tidak'}`);
      console.log(`   - Tanggal bayar: ${b.tanggal_bayar_denda || 'NULL'}`);
      console.log(`   - Jam sejak bayar: ${b.hours_since_payment || 'N/A'}`);
      console.log(`   - Grace period: ${isInGracePeriod ? ' Aktif' : '❌ Tidak aktif'}`);
    }
    
    // 3. TEST NOTIFIKASI BERDASARKAN KONDISI
    console.log('\n3️⃣  Testing notification conditions...');
    
    // H-3 jatuh tempo
    const [dueSoon3] = await db.query(`
      SELECT COUNT(*) as count
      FROM borrowings b
      WHERE b.status = 'dipinjam'
        AND DATEDIFF(b.tanggal_kembali, CURDATE()) = 3
    `);
    console.log(`📅 Buku jatuh tempo H-3: ${dueSoon3[0].count}`);
    
    // H-1 jatuh tempo
    const [dueSoon1] = await db.query(`
      SELECT COUNT(*) as count
      FROM borrowings b
      WHERE b.status = 'dipinjam'
        AND DATEDIFF(b.tanggal_kembali, CURDATE()) = 1
    `);
    console.log(`📅 Buku jatuh tempo H-1: ${dueSoon1[0].count}`);
    
    // Terlambat belum bayar
    const [overdueUnpaid] = await db.query(`
      SELECT COUNT(*) as count
      FROM borrowings b
      WHERE b.status = 'dipinjam'
        AND b.tanggal_kembali < CURDATE()
        AND (b.denda_dibayar = FALSE OR b.denda_dibayar IS NULL)
    `);
    console.log(`🔴 Terlambat belum bayar: ${overdueUnpaid[0].count}`);
    
    // Terlambat sudah bayar
    const [overduePaid] = await db.query(`
      SELECT COUNT(*) as count
      FROM borrowings b
      WHERE b.status = 'dipinjam'
        AND b.tanggal_kembali < CURDATE()
        AND b.denda_dibayar = TRUE
    `);
    console.log(`💚 Terlambat sudah bayar: ${overduePaid[0].count}`);
    
    // 4. TEST FCM TOKEN VALIDATION
    console.log('\n4️⃣  Testing FCM token validation...');
    
    const [fcmTokens] = await db.query(`
      SELECT 
        COUNT(*) as total_users,
        SUM(CASE WHEN fcm_token IS NOT NULL AND fcm_token != '' THEN 1 ELSE 0 END) as with_fcm_token,
        SUM(CASE WHEN fcm_token IS NULL OR fcm_token = '' THEN 1 ELSE 0 END) as without_fcm_token
      FROM users
    `);
    
    const fcm = fcmTokens[0];
    console.log(` Total users: ${fcm.total_users}`);
    console.log(` With FCM token: ${fcm.with_fcm_token}`);
    console.log(`❌ Without FCM token: ${fcm.without_fcm_token}`);
    console.log(` FCM coverage: ${((fcm.with_fcm_token / fcm.total_users) * 100).toFixed(1)}%`);
    
    // 5. TEST NOTIFICATION HISTORY
    console.log('\n5️⃣  Testing notification history...');
    
    const [notifHistory] = await db.query(`
      SELECT 
        type,
        COUNT(*) as count,
        COUNT(DISTINCT user_id) as unique_users,
        MAX(created_at) as last_sent
      FROM notifications
      WHERE DATE(created_at) >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      GROUP BY type
      ORDER BY count DESC
    `);
    
    console.log(' Notifikasi 7 hari terakhir:');
    for (const notif of notifHistory) {
      console.log(`   - ${notif.type}: ${notif.count} notifikasi, ${notif.unique_users} user, terakhir: ${notif.last_sent}`);
    }
    
    // 6. CLEANUP TEST DATA
    console.log('\n6️⃣  Cleaning up test data...');
    
    const [cleanupResult] = await db.query(
      'DELETE FROM notifications WHERE type = ? AND title = ?',
      ['info', testTitle] // Ganti 'test' dengan 'info'
    );
    console.log(`🧹 Cleaned up ${cleanupResult.affectedRows} test notifications`);
    
    console.log('\n ALL TESTS COMPLETED');
    
  } catch (error) {
    console.error('❌ Test error:', error);
  }
}

// Manual test untuk kirim notifikasi ke user tertentu
async function sendTestNotification(userId, fcmToken) {
  console.log(`\n📤 Sending test notification to user ${userId}...`);
  
  try {
    const payload = {
      title: '🧪 Test Notification Ujikom',
      body: 'Ini adalah test notifikasi untuk sistem ujikom. Jika Anda menerima ini, berarti sistem berjalan dengan baik!',
      data: {
        type: 'test_ujikom',
        timestamp: new Date().toISOString(),
        message: 'Test successful'
      }
    };
    
    await sendNotification(fcmToken, payload);
    console.log(' Test notification sent successfully');
    
  } catch (error) {
    console.error('❌ Failed to send test notification:', error);
  }
}

// Simulasi cron job manual
async function simulateCronJobs() {
  console.log('\n🤖 SIMULATING CRON JOBS');
  console.log('=' .repeat(30));
  
  try {
    // Import functions dari scheduler
    const { isDuplicateNotification, insertNotificationSafe } = require('../jobs/notification-scheduler-enhanced');
    
    console.log('⏰ Simulating 09:00 due date notifications...');
    
    // Simulasi H-3
    const [dueSoon3Days] = await db.query(`
      SELECT b.id, bk.judul, u.id as user_id, u.fcm_token, u.nama
      FROM borrowings b
      JOIN anggota a ON b.anggota_id = a.id
      JOIN users u ON a.user_id = u.id
      JOIN books bk ON b.book_id = bk.id
      WHERE b.status = 'dipinjam'
        AND DATEDIFF(b.tanggal_kembali, CURDATE()) = 3
      LIMIT 2
    `);
    
    for (const row of dueSoon3Days) {
      const isDuplicate = await isDuplicateNotification(row.user_id, 'reminder_due_soon', row.judul);
      console.log(` ${row.nama} - "${row.judul}" (H-3): ${isDuplicate ? 'SKIP (duplicate)' : 'SEND'}`);
      
      if (!isDuplicate) {
        const inserted = await insertNotificationSafe(
          row.user_id,
          '⏰ Buku Akan Jatuh Tempo',
          `Buku "${row.judul}" akan jatuh tempo dalam 3 hari. Segera kembalikan atau perpanjang.`,
          'reminder_due_soon'
        );
        console.log(`   ${inserted ? ' Inserted to DB' : '❌ Failed to insert'}`);
      }
    }
    
    console.log('\n🚨 Simulating 10:00 overdue notifications...');
    
    // Simulasi terlambat
    const [overdue] = await db.query(`
      SELECT b.id, bk.judul, b.denda_dibayar, b.tanggal_bayar_denda,
             DATEDIFF(CURDATE(), b.tanggal_kembali) as hari_terlambat,
             u.id as user_id, u.fcm_token, u.nama
      FROM borrowings b
      JOIN anggota a ON b.anggota_id = a.id
      JOIN users u ON a.user_id = u.id
      JOIN books bk ON b.book_id = bk.id
      WHERE b.status = 'dipinjam'
        AND b.tanggal_kembali < CURDATE()
      LIMIT 2
    `);
    
    for (const row of overdue) {
      const isInGracePeriod = row.denda_dibayar && row.tanggal_bayar_denda && 
        (new Date() - new Date(row.tanggal_bayar_denda)) < (24 * 60 * 60 * 1000);
      
      let status = 'Belum bayar';
      if (row.denda_dibayar && isInGracePeriod) status = 'Grace period';
      else if (row.denda_dibayar) status = 'Sudah bayar';
      
      console.log(` ${row.nama} - "${row.judul}" (${row.hari_terlambat} hari): ${status}`);
    }
    
    console.log('\n Cron job simulation completed');
    
  } catch (error) {
    console.error('❌ Simulation error:', error);
  }
}

// Main function
async function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--test')) {
    await testNotifications();
  }
  
  if (args.includes('--simulate')) {
    await simulateCronJobs();
  }
  
  if (args.includes('--send-test')) {
    const userId = args[args.indexOf('--send-test') + 1];
    const fcmToken = args[args.indexOf('--send-test') + 2];
    
    if (userId && fcmToken) {
      await sendTestNotification(userId, fcmToken);
    } else {
      console.log('Usage: --send-test <userId> <fcmToken>');
    }
  }
  
  if (args.length === 0) {
    console.log('🧪 NOTIFICATION TEST SUITE');
    console.log('Usage:');
    console.log('  node test-notifications.js --test          # Run all tests');
    console.log('  node test-notifications.js --simulate      # Simulate cron jobs');
    console.log('  node test-notifications.js --send-test <userId> <fcmToken>  # Send test notification');
    console.log('  node test-notifications.js --test --simulate  # Run both');
  }
  
  process.exit(0);
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { testNotifications, simulateCronJobs, sendTestNotification };