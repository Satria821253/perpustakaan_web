-- Migration: Update borrowings table untuk sistem peminjaman online/offline
USE ei_book;

-- 1. Tambah kolom kanal (offline/online)
ALTER TABLE borrowings 
ADD COLUMN kanal ENUM('offline', 'online') DEFAULT 'offline' AFTER status;

-- 2. Tambah kolom petugas_id (siapa yang memproses)
ALTER TABLE borrowings 
ADD COLUMN petugas_id INT DEFAULT NULL AFTER user_id;

-- 3. Tambah kolom expired_at (batas waktu ambil buku untuk online)
ALTER TABLE borrowings 
ADD COLUMN expired_at DATETIME DEFAULT NULL AFTER tanggal_kembali;

-- 4. Update enum status (tambah menunggu_diambil dan expired)
ALTER TABLE borrowings 
MODIFY COLUMN status ENUM('menunggu_diambil', 'dipinjam', 'dikembalikan', 'terlambat', 'expired') DEFAULT 'dipinjam';

-- 5. Tambah foreign key untuk petugas_id
ALTER TABLE borrowings 
ADD CONSTRAINT fk_borrowings_petugas 
FOREIGN KEY (petugas_id) REFERENCES users(id) ON DELETE SET NULL;

-- 6. Tambah index untuk performa
CREATE INDEX idx_borrowings_kanal ON borrowings(kanal);
CREATE INDEX idx_borrowings_petugas ON borrowings(petugas_id);
CREATE INDEX idx_borrowings_expired ON borrowings(expired_at);

-- 7. Update settings untuk max perpanjangan (ubah dari 1 ke 3)
UPDATE settings SET setting_value = '3' WHERE setting_key = 'max_perpanjangan';

-- Selesai! Table borrowings siap untuk sistem peminjaman online/offline
