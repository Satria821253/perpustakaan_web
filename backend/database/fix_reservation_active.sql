-- Fix: Hapus atau cancel reservasi aktif yang menghalangi
-- User ID: 18, Book ID: 6

USE ei_book;

-- Cek reservasi aktif
SELECT * FROM reservation_codes 
WHERE user_id = 18 AND book_id = 6 AND status = 'active';

-- Ubah status jadi cancelled (atau bisa DELETE)
UPDATE reservation_codes 
SET status = 'cancelled' 
WHERE user_id = 18 AND book_id = 6 AND status = 'active';

-- Verifikasi
SELECT * FROM reservation_codes 
WHERE user_id = 18 AND book_id = 6;
