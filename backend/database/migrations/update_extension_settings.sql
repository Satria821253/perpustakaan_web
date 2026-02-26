-- Update setting perpanjangan
-- Max perpanjangan: 4x
-- Durasi perpanjangan: 7 hari

USE ei_book;

UPDATE settings 
SET setting_value = '4' 
WHERE setting_key = 'max_perpanjangan';

UPDATE settings 
SET setting_value = '7' 
WHERE setting_key = 'durasi_perpanjangan_default';

-- Verifikasi
SELECT * FROM settings WHERE setting_key IN ('max_perpanjangan', 'durasi_perpanjangan_default');
