-- Migration: Update max pinjaman dari 3 menjadi 5 stock
USE ei_book;

-- Update setting max pinjaman
UPDATE settings 
SET setting_value = '5', 
    description = 'Maksimal stock buku yang bisa dipinjam per user'
WHERE setting_key = 'max_pinjam_per_user';
