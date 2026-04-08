const db = require('../config/database');
const { sendNotification } = require('../config/fcm');

async function checkDueDateReminders() {
  try {
    console.log('[CRON] Cek jatuh tempo peminjaman...');

    // Ambil peminjaman yang jatuh tempo 3 hari lagi dan 1 hari lagi
    const [borrowings] = await db.query(`
      SELECT b.id, b.tanggal_kembali,
             DATEDIFF(b.tanggal_kembali, CURDATE()) as hari_tersisa,
             a.user_id,
             u.fcm_token, u.nama,
             bk.judul
      FROM borrowings b
      JOIN anggota a ON b.anggota_id = a.id
      JOIN users u ON a.user_id = u.id
      JOIN books bk ON b.book_id = bk.id
      WHERE b.status = 'dipinjam'
        AND DATEDIFF(b.tanggal_kembali, CURDATE()) IN (3, 1, 0)
    `);

    for (const b of borrowings) {
      let title, message;

      if (b.hari_tersisa === 0) {
        title = '⚠️ Buku Harus Dikembalikan Hari Ini!';
        message = `"${b.judul}" harus dikembalikan hari ini. Segera kembalikan untuk menghindari denda.`;
      } else if (b.hari_tersisa === 1) {
        title = '⏰ Besok Jatuh Tempo!';
        message = `"${b.judul}" harus dikembalikan besok (${new Date(b.tanggal_kembali).toLocaleDateString('id-ID')}).`;
      } else {
        title = '📅 Pengingat Jatuh Tempo';
        message = `"${b.judul}" harus dikembalikan dalam ${b.hari_tersisa} hari (${new Date(b.tanggal_kembali).toLocaleDateString('id-ID')}).`;
      }

      // Cek apakah notifikasi hari ini sudah dikirim (hindari duplikat)
      const [existing] = await db.query(
        `SELECT id FROM notifications 
         WHERE user_id = ? AND type = 'reminder' 
           AND message LIKE ? AND DATE(created_at) = CURDATE()`,
        [b.user_id, `%${b.judul}%`]
      );

      if (existing.length > 0) continue;

      // Simpan ke tabel notifications
      await db.query(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [b.user_id, title, message, 'reminder']
      );

      // Kirim FCM push notification
      await sendNotification(
        b.fcm_token,
        title,
        message,
        {
          type: 'reminder_due_soon',
          borrowing_id: String(b.id),
          book_title: b.judul,
          days_remaining: String(b.hari_tersisa),
          due_date: new Date(b.tanggal_kembali).toISOString().split('T')[0]
        }
      );

      console.log(`[CRON] Notifikasi terkirim ke user ${b.user_id} - ${b.judul} (${b.hari_tersisa} hari)`);
    }

    // Cek peminjaman yang sudah terlambat dan belum dapat notifikasi denda hari ini
    const [overdue] = await db.query(`
      SELECT b.id, b.tanggal_kembali,
             DATEDIFF(CURDATE(), b.tanggal_kembali) as hari_terlambat,
             a.user_id,
             u.fcm_token,
             bk.judul,
             s.setting_value as denda_per_hari
      FROM borrowings b
      JOIN anggota a ON b.anggota_id = a.id
      JOIN users u ON a.user_id = u.id
      JOIN books bk ON b.book_id = bk.id
      JOIN settings s ON s.setting_key = 'denda_per_hari'
      WHERE b.status = 'dipinjam'
        AND b.tanggal_kembali < CURDATE()
        AND b.denda_dibayar = FALSE
    `);

    for (const b of overdue) {
      const totalDenda = b.hari_terlambat * parseInt(b.denda_per_hari);

      const [existing] = await db.query(
        `SELECT id FROM notifications 
         WHERE user_id = ? AND type = 'denda' 
           AND message LIKE ? AND DATE(created_at) = CURDATE()`,
        [b.user_id, `%${b.judul}%`]
      );

      if (existing.length > 0) continue;

      const title = '🚨 Buku Terlambat Dikembalikan!';
      const message = `"${b.judul}" terlambat ${b.hari_terlambat} hari. Denda saat ini: Rp ${totalDenda.toLocaleString('id-ID')}.`;

      await db.query(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [b.user_id, title, message, 'denda']
      );

      await sendNotification(
        b.fcm_token,
        title,
        message,
        {
          type: 'alert_overdue',
          borrowing_id: String(b.id),
          book_title: b.judul,
          days_overdue: String(b.hari_terlambat),
          fine_amount: String(totalDenda)
        }
      );

      console.log(`[CRON] Notifikasi denda terkirim ke user ${b.user_id} - ${b.judul}`);
    }

    console.log('[CRON] Selesai.');
  } catch (error) {
    console.error('[CRON] Error:', error.message);
  } finally {
    process.exit(0);
  }
}

checkDueDateReminders();
