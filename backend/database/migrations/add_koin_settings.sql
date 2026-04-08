-- Migration: Add koin settings
-- Date: 2024

USE ei_book;

-- Insert koin settings jika belum ada
INSERT IGNORE INTO settings (setting_key, setting_value, description) VALUES
('koin_pinjam_buku', '5', 'Koin untuk pinjam buku'),
('koin_kembalikan_tepat_waktu', '10', 'Bonus koin kembalikan buku tepat waktu'),
('koin_daftar_pertama', '20', 'Bonus koin daftar pertama kali'),
('koin_review_buku', '5', 'Koin untuk review buku (deprecated - review tidak dapat koin)'),
('koin_baca_buku', '2', 'Koin untuk baca buku (belum implementasi)');

-- Verifikasi
SELECT setting_key, setting_value, description 
FROM settings 
WHERE setting_key LIKE 'koin_%'
ORDER BY setting_key;
