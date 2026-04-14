const { sendNotification } = require('../config/fcm');
const db = require('../config/database');

/**
 * 🔔 UNIVERSAL FCM NOTIFICATION SENDER
 * Mengirim FCM push notification untuk semua jenis aktivitas
 */

//  NOTIFICATION TYPES & TEMPLATES
const NOTIFICATION_TEMPLATES = {
  //  BORROWING NOTIFICATIONS
  borrowing_approved: {
    title: ' Peminjaman Disetujui',
    body: (data) => `Peminjaman buku "${data.book_title}" telah disetujui. Silakan ambil di perpustakaan.`,
    sound: 'default',
    priority: 'high'
  },
  
  borrowing_rejected: {
    title: '❌ Peminjaman Ditolak', 
    body: (data) => `Peminjaman buku "${data.book_title}" ditolak. ${data.reason || ''}`,
    sound: 'default',
    priority: 'high'
  },

  //  EXTENSION NOTIFICATIONS
  extension_approved: {
    title: ' Perpanjangan Disetujui',
    body: (data) => `Perpanjangan buku "${data.book_title}" sebanyak ${data.duration_days} hari telah disetujui.`,
    sound: 'default',
    priority: 'high'
  },

  extension_denied: {
    title: '❌ Perpanjangan Ditolak',
    body: (data) => `Perpanjangan buku "${data.book_title}" ditolak. ${data.reason || ''}`,
    sound: 'default', 
    priority: 'high'
  },

  // 📤 RETURN NOTIFICATIONS
  return_success: {
    title: ' Pengembalian Berhasil',
    body: (data) => `Buku "${data.book_title}" telah berhasil dikembalikan. Terima kasih!`,
    sound: 'default',
    priority: 'normal'
  },

  return_rejected: {
    title: '❌ Pengembalian Ditolak',
    body: (data) => `Pengembalian buku "${data.book_title}" ditolak. ${data.reason || ''}`,
    sound: 'default',
    priority: 'high'
  },

  //  PAYMENT NOTIFICATIONS
  payment_success: {
    title: ' Pembayaran Berhasil',
    body: (data) => `Pembayaran denda sebesar Rp ${parseInt(data.amount || 0).toLocaleString('id')} berhasil diproses.`,
    sound: 'default',
    priority: 'normal'
  },

  payment_failed: {
    title: '❌ Pembayaran Gagal',
    body: (data) => `Pembayaran denda sebesar Rp ${parseInt(data.amount || 0).toLocaleString('id')} gagal diproses.`,
    sound: 'default',
    priority: 'high'
  },

  // ⏰ REMINDER NOTIFICATIONS
  reminder_due_soon: {
    title: '⏰ Buku Akan Jatuh Tempo',
    body: (data) => `Buku "${data.book_title}" akan jatuh tempo dalam ${data.days_left} hari. Segera kembalikan atau perpanjang.`,
    sound: 'default',
    priority: 'normal'
  },

  alert_overdue: {
    title: '🔴 Buku Terlambat!',
    body: (data) => {
      if (data.status === 'paid_but_not_returned') {
        return `Denda untuk "${data.book_title}" sudah dibayar. Segera kembalikan dalam 24 jam atau denda akan bertambah lagi.`;
      } else if (data.status === 'grace_period_active') {
        return `Denda "${data.book_title}" sudah dibayar. Anda masih dalam grace period 24 jam untuk mengembalikan.`;
      } else {
        return `Buku "${data.book_title}" terlambat ${data.days_overdue} hari. Denda: Rp ${parseInt(data.fine_amount || 0).toLocaleString('id')}. Segera bayar dan kembalikan.`;
      }
    },
    sound: 'default',
    priority: 'high'
  },

  // 🎫 RESERVATION NOTIFICATIONS
  reservation_created: {
    title: '🎫 Reservasi Berhasil',
    body: (data) => `${data.quantity || 1} stock buku "${data.book_title}" berhasil direservasi. Ambil sebelum kode kadaluarsa (24 jam).`,
    sound: 'default',
    priority: 'normal'
  },

  reservation_cancelled: {
    title: '❌ Reservasi Dibatalkan',
    body: (data) => `Reservasi buku "${data.book_title}" telah dibatalkan.`,
    sound: 'default',
    priority: 'normal'
  },

  //  BORROWING OFFLINE NOTIFICATIONS
  borrowing_offline: {
    title: ' Peminjaman Berhasil',
    body: (data) => `${data.quantity || 1} stock buku "${data.book_title}" berhasil dipinjam. Kembalikan dalam ${data.duration_days} hari.`,
    sound: 'default',
    priority: 'normal'
  },

  return_offline: {
    title: ' Pengembalian Berhasil',
    body: (data) => {
      const koin = parseInt(data.koin_earned || 0);
      const base = `Buku "${data.book_title}" berhasil dikembalikan.`;
      return koin > 0 ? `${base} Bonus +${koin} koin karena tepat waktu! 🎉` : base;
    },
    sound: 'default',
    priority: 'normal'
  },

  // 🪙 KOIN NOTIFICATIONS
  koin_earned: {
    title: '🪙 Koin Diterima!',
    body: (data) => `Selamat! Anda mendapat +${data.amount} koin. ${data.reason || ''}`,
    sound: 'default',
    priority: 'normal'
  },

  //  PAYMENT OFFLINE NOTIFICATIONS
  payment_offline_success: {
    title: ' Pembayaran Denda Berhasil',
    body: (data) => `Denda Rp ${parseInt(data.amount || 0).toLocaleString('id')} untuk buku "${data.book_title}" berhasil dibayar via ${data.payment_method}.`,
    sound: 'default',
    priority: 'normal'
  },

  // 📝 REVIEW NOTIFICATIONS
  new_review: {
    title: ' Ulasan Baru',
    body: (data) => `${data.reviewer_name} memberikan ulasan untuk "${data.book_title}" - Rating: ${data.rating} bintang`,
    sound: 'default',
    priority: 'normal'
  },

  review_reply: {
    title: '💬 Balasan Ulasan',
    body: (data) => {
      const isOwner = data.is_owner === 'true';
      return isOwner 
        ? `${data.replier_name} membalas ulasanmu: ${data.reply_text.substring(0, 50)}${data.reply_text.length > 50 ? '...' : ''}`
        : `${data.replier_name} membalas komentarmu: ${data.reply_text.substring(0, 50)}${data.reply_text.length > 50 ? '...' : ''}`;
    },
    sound: 'default',
    priority: 'normal'
  }
};

/**
 * 🚀 MAIN FUNCTION: Send FCM Notification
 */
async function sendFCMToUser(userId, type, data = {}, options = {}) {
  try {
    // 1. Ambil FCM token user
    const [users] = await db.query('SELECT fcm_token, nama FROM users WHERE id = ?', [userId]);
    
    if (!users[0]) {
      console.log(`  User ${userId} not found, skipping FCM`);
      return { success: false, reason: 'User not found' };
    }

    const { fcm_token, nama } = users[0];
    
    if (!fcm_token) {
      console.log(`  No FCM token for user ${userId} (${nama}), skipping push notification`);
      return { success: false, reason: 'No FCM token' };
    }

    // 2. Get notification template
    const template = NOTIFICATION_TEMPLATES[type];
    if (!template) {
      console.log(`  Unknown notification type: ${type}`);
      return { success: false, reason: 'Unknown notification type' };
    }

    // 3. Build notification payload
    const title = options.title || template.title;
    const body = options.body || (typeof template.body === 'function' ? template.body(data) : template.body);

    // FCM requires ALL data values to be strings
    const fcmData = {};
    const rawData = { type, timestamp: new Date().toISOString(), user_id: userId.toString(), ...data };
    for (const [k, v] of Object.entries(rawData)) {
      fcmData[k] = v == null ? '' : String(v);
    }

    // 4. Send FCM notification
    await sendNotification(fcm_token, title, body, fcmData);
    
    console.log(` FCM sent to ${nama} (${userId}): [${type}] ${title}`);
    
    return { 
      success: true, 
      user: nama,
      type,
      title,
      body: body.substring(0, 50) + (body.length > 50 ? '...' : '')
    };

  } catch (error) {
    console.error(`❌ Error sending FCM to user ${userId}:`, error.message);
    return { success: false, reason: error.message };
  }
}

/**
 * 💾 SAVE TO DATABASE: Save notification to database
 */
async function saveNotificationToDB(userId, type, title, message, data = {}) {
  try {
    // Map type ke ENUM yang valid di tabel notifications
    const typeMap = {
      borrowing_approved: 'info', borrowing_offline: 'info', borrowing_rejected: 'info',
      extension_approved: 'info', extension_denied: 'info',
      return_success: 'info', return_offline: 'info', return_rejected: 'info',
      reservation_created: 'info', reservation_cancelled: 'info',
      payment_success: 'info', payment_failed: 'denda', payment_offline_success: 'info',
      reminder_due_soon: 'reminder', alert_overdue: 'denda',
      new_review: 'info', review_reply: 'info',
      koin_earned: 'point'
    };
    const dbType = typeMap[type] || 'info';

    await db.query(
      'INSERT INTO notifications (user_id, type, title, message, is_read, created_at) VALUES (?, ?, ?, ?, FALSE, NOW())',
      [userId, dbType, title, message]
    );
    
    console.log(`💾 Notification saved to DB for user ${userId}: ${title}`);
    return true;
  } catch (error) {
    console.error(`❌ Error saving notification to DB:`, error.message);
    return false;
  }
}

/**
 * 🎯 ALL-IN-ONE FUNCTION: Send FCM + Save to DB
 */
async function sendCompleteNotification(userId, type, data = {}, options = {}) {
  try {
    // 1. Send FCM push notification
    const fcmResult = await sendFCMToUser(userId, type, data, options);
    
    // 2. Save to database
    const template = NOTIFICATION_TEMPLATES[type];
    const title = options.title || template?.title || 'Notifikasi';
    const body = options.body || (typeof template?.body === 'function' ? template.body(data) : template?.body || 'Ada notifikasi baru');
    
    const dbResult = await saveNotificationToDB(userId, type, title, body, data);
    
    return {
      fcm: fcmResult,
      database: dbResult,
      success: fcmResult.success || dbResult
    };
    
  } catch (error) {
    console.error(`❌ Error in sendCompleteNotification:`, error.message);
    return { success: false, error: error.message };
  }
}

module.exports = {
  sendFCMToUser,
  saveNotificationToDB,
  sendCompleteNotification,
  NOTIFICATION_TEMPLATES
};