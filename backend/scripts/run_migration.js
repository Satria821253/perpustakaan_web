const db = require('../config/database');

async function runMigration() {
  try {
    const [cols] = await db.query(`SHOW COLUMNS FROM extension_requests LIKE 'durasi_hari'`);
    if (cols.length === 0) {
      await db.query(`ALTER TABLE extension_requests ADD COLUMN durasi_hari INT DEFAULT 7`);
    }
    console.log('✅ Kolom durasi_hari ditambahkan ke extension_requests');

    await db.query(`ALTER TABLE borrowing_timeline MODIFY COLUMN activity ENUM(
      'dipinjam','diperpanjang','dikembalikan','terlambat',
      'denda_dibayar','bayar_denda','request_perpanjangan',
      'perpanjangan_disetujui','perpanjangan_ditolak'
    ) NOT NULL`);
    console.log('✅ ENUM activity di borrowing_timeline diupdate');

    await db.query(`ALTER TABLE notifications MODIFY COLUMN type ENUM(
      'reminder','denda','info','point',
      'perpanjang_approved','perpanjang_rejected',
      'buku_dikembalikan','reservasi_dikonfirmasi'
    ) NOT NULL`);
    console.log('✅ ENUM type di notifications diupdate');

    // Tambah kolom quantity di borrowings
    const [colsBorrowing] = await db.query(`SHOW COLUMNS FROM borrowings LIKE 'quantity'`);
    if (colsBorrowing.length === 0) {
      await db.query(`ALTER TABLE borrowings ADD COLUMN quantity INT DEFAULT 1 AFTER book_id`);
      await db.query(`UPDATE borrowings SET quantity = 1 WHERE quantity IS NULL`);
      console.log('✅ Kolom quantity ditambahkan ke borrowings');
    } else {
      console.log('✅ Kolom quantity sudah ada di borrowings');
    }

    // Tambah kolom quantity di reservation_codes
    const [colsReservation] = await db.query(`SHOW COLUMNS FROM reservation_codes LIKE 'quantity'`);
    if (colsReservation.length === 0) {
      await db.query(`ALTER TABLE reservation_codes ADD COLUMN quantity INT DEFAULT 1 AFTER book_id`);
      await db.query(`UPDATE reservation_codes SET quantity = 1 WHERE quantity IS NULL`);
      console.log('✅ Kolom quantity ditambahkan ke reservation_codes');
    } else {
      console.log('✅ Kolom quantity sudah ada di reservation_codes');
    }

    // Update setting max pinjaman dari 3 menjadi 5
    await db.query(`UPDATE settings SET setting_value = '5', description = 'Maksimal stock buku yang bisa dipinjam per user' WHERE setting_key = 'max_pinjam_per_user'`);
    console.log('✅ Setting max_pinjam_per_user diupdate menjadi 5 stock');

    console.log('\n🎉 Migration selesai! Sistem sekarang support peminjaman dengan quantity.');
    process.exit(0);
  } catch (err) {
    console.error('Migration error:', err.message);
    process.exit(1);
  }
}

runMigration();
