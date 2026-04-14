const cron = require('node-cron');
const admin = require('firebase-admin');
const db = require('../config/database');
const { sendCompleteNotification } = require('../utils/fcm-universal');

// Fungsi untuk cek duplikasi notifikasi
async function isDuplicateNotification(userId, type, bookTitle) {
  try {
    const [existing] = await db.query(`
      SELECT id FROM notifications 
      WHERE user_id = ? 
        AND type = ? 
        AND message LIKE ? 
        AND DATE(created_at) = CURDATE()
    `, [userId, type, `%${bookTitle}%`]);
    
    return existing.length > 0;
  } catch (error) {
    console.error('Error checking duplicate notification:', error);
    return false;
  }
}

// Fungsi untuk insert notifikasi dengan pengecekan duplikasi
async function insertNotificationSafe(userId, title, message, type) {
  try {
    // Cek duplikasi berdasarkan user, type, dan hari yang sama
    const [existing] = await db.query(`
      SELECT id FROM notifications 
      WHERE user_id = ? 
        AND type = ? 
        AND title = ?
        AND DATE(created_at) = CURDATE()
    `, [userId, type, title]);
    
    if (existing.length > 0) {
      console.log(`  Skipping duplicate notification for user ${userId}: ${title}`);
      return false;
    }
    
    // Insert notifikasi baru
    await db.query(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [userId, title, message, type]
    );
    
    return true;
  } catch (error) {
    console.error('Error inserting notification:', error);
    return false;
  }
}

// Jalankan setiap hari jam 09:00 - Notifikasi Jatuh Tempo
cron.schedule('0 9 * * *', async () => {
  console.log('🔔 Running due date notifications...');
  
  try {
    // 1. Cek peminjaman yang akan jatuh tempo H-3
    const [dueSoon3Days] = await db.query(`
      SELECT b.id, b.anggota_id, bk.judul, u.id as user_id, u.fcm_token
      FROM borrowings b
      JOIN anggota a ON b.anggota_id = a.id
      JOIN users u ON a.user_id = u.id
      JOIN books bk ON b.book_id = bk.id
      WHERE b.status = 'dipinjam'
        AND DATEDIFF(b.tanggal_kembali, CURDATE()) = 3
        AND u.fcm_token IS NOT NULL
    `);
    
    let sent3Days = 0;
    for (const row of dueSoon3Days) {
      // Cek duplikasi sebelum kirim
      if (await isDuplicateNotification(row.user_id, 'reminder_due_soon', row.judul)) {
        continue;
      }
      
      const title = '⏰ Buku Akan Jatuh Tempo';
      const message = `Buku "${row.judul}" akan jatuh tempo dalam 3 hari. Segera kembalikan atau perpanjang.`;
      
      // Insert ke database
      const inserted = await insertNotificationSafe(row.user_id, title, message, 'reminder_due_soon');
      
      if (inserted) {
        // Kirim FCM menggunakan universal helper
        await sendCompleteNotification(row.user_id, 'reminder_due_soon', {
          borrowing_id: row.id.toString(),
          book_title: row.judul,
          days_left: '3'
        });
        sent3Days++;
      }
    }
    
    // 2. Cek peminjaman yang akan jatuh tempo H-1
    const [dueSoon1Day] = await db.query(`
      SELECT b.id, b.anggota_id, bk.judul, u.id as user_id, u.fcm_token
      FROM borrowings b
      JOIN anggota a ON b.anggota_id = a.id
      JOIN users u ON a.user_id = u.id
      JOIN books bk ON b.book_id = bk.id
      WHERE b.status = 'dipinjam'
        AND DATEDIFF(b.tanggal_kembali, CURDATE()) = 1
        AND u.fcm_token IS NOT NULL
    `);
    
    let sent1Day = 0;
    for (const row of dueSoon1Day) {
      // Cek duplikasi sebelum kirim
      if (await isDuplicateNotification(row.user_id, 'reminder_due_soon', row.judul)) {
        continue;
      }
      
      const title = '🚨 Buku Jatuh Tempo Besok!';
      const message = `Buku "${row.judul}" akan jatuh tempo besok. Jangan lupa kembalikan!`;
      
      // Insert ke database
      const inserted = await insertNotificationSafe(row.user_id, title, message, 'reminder_due_soon');
      
      if (inserted) {
        // Kirim FCM menggunakan universal helper
        await sendCompleteNotification(row.user_id, 'reminder_due_soon', {
          borrowing_id: row.id.toString(),
          book_title: row.judul,
          days_left: '1'
        });
        sent1Day++;
      }
    }
    
    console.log(` Due date notifications sent: ${sent3Days} (H-3) + ${sent1Day} (H-1) = ${sent3Days + sent1Day} total`);
    
  } catch (error) {
    console.error('❌ Due date notification error:', error);
  }
});

// Jalankan setiap hari jam 10:00 - Notifikasi Terlambat
cron.schedule('0 10 * * *', async () => {
  console.log('🔔 Running overdue notifications...');
  
  try {
    // Cek peminjaman yang terlambat
    const [overdue] = await db.query(`
      SELECT b.id, b.anggota_id, bk.judul, b.denda, b.denda_dibayar, b.tanggal_bayar_denda,
             DATEDIFF(CURDATE(), b.tanggal_kembali) as hari_terlambat,
             u.id as user_id, u.fcm_token
      FROM borrowings b
      JOIN anggota a ON b.anggota_id = a.id
      JOIN users u ON a.user_id = u.id
      JOIN books bk ON b.book_id = bk.id
      WHERE b.status = 'dipinjam'
        AND b.tanggal_kembali < CURDATE()
        AND u.fcm_token IS NOT NULL
    `);
    
    let sentOverdue = 0;
    for (const row of overdue) {
      // Cek duplikasi sebelum kirim
      if (await isDuplicateNotification(row.user_id, 'alert_overdue', row.judul)) {
        continue;
      }
      
      let title, message, notifType, data;
      
      // GRACE PERIOD: Cek apakah dalam 24 jam setelah bayar denda
      const isInGracePeriod = row.denda_dibayar && row.tanggal_bayar_denda && 
        (new Date() - new Date(row.tanggal_bayar_denda)) < (24 * 60 * 60 * 1000);
      
      if (row.denda_dibayar && !isInGracePeriod) {
        // Denda sudah dibayar tapi sudah lewat grace period
        title = ' Segera Kembalikan Buku';
        message = `Denda untuk "${row.judul}" sudah dibayar. Segera kembalikan dalam 24 jam atau denda akan bertambah lagi.`;
        notifType = 'alert_overdue';
        data = {
          type: 'alert_overdue',
          borrowing_id: row.id.toString(),
          book_title: row.judul,
          status: 'paid_but_not_returned'
        };
      } else if (row.denda_dibayar && isInGracePeriod) {
        // Dalam grace period, kirim reminder lembut
        title = '💚 Grace Period Aktif';
        message = `Denda "${row.judul}" sudah dibayar. Anda masih dalam grace period 24 jam untuk mengembalikan.`;
        notifType = 'alert_overdue';
        data = {
          type: 'alert_overdue',
          borrowing_id: row.id.toString(),
          book_title: row.judul,
          status: 'grace_period_active'
        };
      } else {
        // Belum bayar denda
        const [dendaSettings] = await db.query(
          'SELECT setting_value FROM settings WHERE setting_key = "denda_per_hari"'
        );
        const dendaPerHari = parseInt(dendaSettings[0]?.setting_value || 1000);
        const totalDenda = row.hari_terlambat * dendaPerHari;
        
        title = '🔴 Buku Terlambat!';
        message = `Buku "${row.judul}" terlambat ${row.hari_terlambat} hari. Denda: Rp ${totalDenda.toLocaleString('id')}. Segera bayar dan kembalikan.`;
        notifType = 'alert_overdue';
        data = {
          type: 'alert_overdue',
          borrowing_id: row.id.toString(),
          book_title: row.judul,
          days_overdue: row.hari_terlambat.toString(),
          fine_amount: totalDenda.toString()
        };
      }
      
      if (inserted) {
        // Kirim FCM menggunakan universal helper
        const fcmData = {
          borrowing_id: row.id.toString(),
          book_title: row.judul
        };
        
        if (row.denda_dibayar && !isInGracePeriod) {
          fcmData.status = 'paid_but_not_returned';
        } else if (row.denda_dibayar && isInGracePeriod) {
          fcmData.status = 'grace_period_active';
        } else {
          fcmData.days_overdue = row.hari_terlambat.toString();
          const [dendaSettings] = await db.query(
            'SELECT setting_value FROM settings WHERE setting_key = "denda_per_hari"'
          );
          const dendaPerHari = parseInt(dendaSettings[0]?.setting_value || 1000);
          const totalDenda = row.hari_terlambat * dendaPerHari;
          fcmData.fine_amount = totalDenda.toString();
        }
        
        await sendCompleteNotification(row.user_id, 'alert_overdue', fcmData);
        sentOverdue++;
      }
    }
    
    console.log(` Overdue notifications sent: ${sentOverdue}`);
    
  } catch (error) {
    console.error('❌ Overdue notification error:', error);
  }
});

// Fungsi kirim notifikasi FCM dengan error handling
async function sendNotification(fcmToken, payload) {
  if (!fcmToken) return;
  
  try {
    await admin.messaging().send({
      token: fcmToken,
      notification: {
        title: payload.title,
        body: payload.body,
      },
      data: payload.data,
      android: {
        priority: 'high',
        notification: {
          sound: 'default',
          channelId: 'ei_books_channel'
        }
      },
      apns: {
        payload: {
          aps: {
            sound: 'default'
          }
        }
      }
    });
    console.log(` FCM sent: ${payload.title}`);
  } catch (error) {
    console.error(`❌ FCM failed: ${error.message}`);
    
    // Jika token invalid, hapus dari database
    if (error.code === 'messaging/registration-token-not-registered') {
      try {
        await db.query('UPDATE users SET fcm_token = NULL WHERE fcm_token = ?', [fcmToken]);
        console.log(`🧹 Removed invalid FCM token`);
      } catch (dbError) {
        console.error('Error removing invalid token:', dbError);
      }
    }
  }
}

// Cleanup duplikasi notifikasi setiap hari jam 23:00
cron.schedule('0 23 * * *', async () => {
  console.log('🧹 Running notification cleanup...');
  
  try {
    // Hapus duplikasi notifikasi (keep yang terbaru)
    const [cleanupResult] = await db.query(`
      DELETE n1 FROM notifications n1
      INNER JOIN notifications n2 
      WHERE n1.id < n2.id 
        AND n1.user_id = n2.user_id 
        AND n1.title = n2.title 
        AND n1.type = n2.type
        AND DATE(n1.created_at) = DATE(n2.created_at)
        AND n1.type IN ('reminder_due_soon', 'alert_overdue', 'reminder', 'denda')
    `);
    
    // Hapus notifikasi lama (> 30 hari)
    const [oldCleanup] = await db.query(`
      DELETE FROM notifications 
      WHERE created_at < DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        AND type IN ('reminder_due_soon', 'alert_overdue', 'reminder', 'denda')
    `);
    
    console.log(`🧹 Cleanup completed: ${cleanupResult.affectedRows} duplicates, ${oldCleanup.affectedRows} old notifications removed`);
    
  } catch (error) {
    console.error('❌ Cleanup error:', error);
  }
});

console.log('📅 Enhanced Notification Scheduler Started (Anti-Duplicate)');
console.log('⏰ Due date notifications: 09:00 daily');
console.log('🚨 Overdue notifications: 10:00 daily');
console.log('🧹 Cleanup notifications: 23:00 daily');
console.log('💚 Grace period support: 24 hours after payment');

module.exports = { sendNotification, isDuplicateNotification, insertNotificationSafe };