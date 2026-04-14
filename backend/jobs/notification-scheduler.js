const cron = require('node-cron');
const admin = require('firebase-admin');
const db = require('../config/database');

// Jalankan setiap hari jam 09:00 - Notifikasi Jatuh Tempo
cron.schedule('0 9 * * *', async () => {
  console.log('🔔 Running due date notifications...');
  
  try {
    // 1. Cek peminjaman yang akan jatuh tempo H-3
    const [dueSoon3Days] = await db.query(`
      SELECT b.*, a.fcm_token, bk.judul 
      FROM borrowings b
      JOIN anggota a ON b.anggota_id = a.id
      JOIN users u ON a.user_id = u.id
      JOIN books bk ON b.book_id = bk.id
      WHERE b.status = 'dipinjam'
      AND DATEDIFF(b.tanggal_kembali, CURDATE()) = 3
      AND u.fcm_token IS NOT NULL
    `);
    
    for (const row of dueSoon3Days) {
      await sendNotification(row.fcm_token, {
        title: '⏰ Buku Akan Jatuh Tempo',
        body: `Buku "${row.judul}" akan jatuh tempo dalam 3 hari. Segera kembalikan atau perpanjang.`,
        data: {
          type: 'reminder_due_soon',
          borrowing_id: row.id.toString(),
          book_title: row.judul,
          days_left: '3'
        }
      });
    }
    
    // 2. Cek peminjaman yang akan jatuh tempo H-1
    const [dueSoon1Day] = await db.query(`
      SELECT b.*, a.fcm_token, bk.judul 
      FROM borrowings b
      JOIN anggota a ON b.anggota_id = a.id
      JOIN users u ON a.user_id = u.id
      JOIN books bk ON b.book_id = bk.id
      WHERE b.status = 'dipinjam'
      AND DATEDIFF(b.tanggal_kembali, CURDATE()) = 1
      AND u.fcm_token IS NOT NULL
    `);
    
    for (const row of dueSoon1Day) {
      await sendNotification(row.fcm_token, {
        title: '🚨 Buku Jatuh Tempo Besok!',
        body: `Buku "${row.judul}" akan jatuh tempo besok. Jangan lupa kembalikan!`,
        data: {
          type: 'reminder_due_soon',
          borrowing_id: row.id.toString(),
          book_title: row.judul,
          days_left: '1'
        }
      });
    }
    
    console.log(` Sent ${dueSoon3Days.length + dueSoon1Day.length} due date notifications`);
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
      SELECT b.*, a.fcm_token, bk.judul,
             DATEDIFF(CURDATE(), b.tanggal_kembali) as hari_terlambat,
             b.denda, b.denda_dibayar
      FROM borrowings b
      JOIN anggota a ON b.anggota_id = a.id
      JOIN users u ON a.user_id = u.id
      JOIN books bk ON b.book_id = bk.id
      WHERE b.status = 'terlambat'
      AND b.tanggal_dikembalikan IS NULL
      AND u.fcm_token IS NOT NULL
    `);
    
    for (const row of overdue) {
      // Notifikasi berbeda untuk yang sudah bayar vs belum bayar
      if (row.denda_dibayar) {
        await sendNotification(row.fcm_token, {
          title: ' Segera Kembalikan Buku',
          body: `Denda untuk "${row.judul}" sudah dibayar. Segera kembalikan dalam 24 jam atau denda akan bertambah lagi.`,
          data: {
            type: 'alert_overdue',
            borrowing_id: row.id.toString(),
            book_title: row.judul,
            status: 'paid_but_not_returned'
          }
        });
      } else {
        await sendNotification(row.fcm_token, {
          title: '🔴 Buku Terlambat!',
          body: `Buku "${row.judul}" terlambat ${row.hari_terlambat} hari. Denda: Rp ${row.denda}. Segera bayar dan kembalikan.`,
          data: {
            type: 'alert_overdue',
            borrowing_id: row.id.toString(),
            book_title: row.judul,
            days_overdue: row.hari_terlambat.toString(),
            fine_amount: row.denda.toString()
          }
        });
      }
    }
    
    console.log(` Sent ${overdue.length} overdue notifications`);
  } catch (error) {
    console.error('❌ Overdue notification error:', error);
  }
});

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
    console.log(` Notifikasi terkirim: ${payload.title}`);
  } catch (error) {
    console.error(`❌ Gagal kirim notifikasi: ${error.message}`);
  }
}

console.log('📅 Notification scheduler started');
console.log('⏰ Due date notifications: 09:00 daily');
console.log('🚨 Overdue notifications: 10:00 daily');

module.exports = { sendNotification };