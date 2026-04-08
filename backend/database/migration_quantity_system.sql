-- Migration: Update sistem peminjaman untuk support quantity
-- Jalankan file ini untuk update database

USE ei_book;

-- 1. Tambah kolom quantity di borrowings
ALTER TABLE borrowings 
ADD COLUMN IF NOT EXISTS quantity INT DEFAULT 1 AFTER book_id;

-- 2. Tambah kolom quantity di reservation_codes
ALTER TABLE reservation_codes 
ADD COLUMN IF NOT EXISTS quantity INT DEFAULT 1 AFTER book_id;

-- 3. Update existing data
UPDATE borrowings SET quantity = 1 WHERE quantity IS NULL;
UPDATE reservation_codes SET quantity = 1 WHERE quantity IS NULL;

-- 4. Update setting max pinjaman dari 3 menjadi 5 stock
UPDATE settings 
SET setting_value = '5', 
    description = 'Maksimal stock buku yang bisa dipinjam per user'
WHERE setting_key = 'max_pinjam_per_user';

-- Selesai
SELECT 'Migration berhasil! Sistem sekarang support peminjaman dengan quantity.' as status;
