-- Jalankan migration coin_config via shell
USE ei_book;

-- Buat tabel jika belum ada
CREATE TABLE IF NOT EXISTS coin_config (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nilai_koin_rupiah INT NOT NULL DEFAULT 1000,
  deskripsi VARCHAR(255) DEFAULT 'Nilai 1 koin = Rp X',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Set default (1 koin = Rp 1000)
INSERT INTO coin_config (nilai_koin_rupiah) VALUES (1000)
ON DUPLICATE KEY UPDATE nilai_koin_rupiah = 1000;

-- Verifikasi
SELECT * FROM coin_config;

-- Update semua users koin jadi 100 (demo)
UPDATE users SET koin = 100 WHERE role = 'anggota';

SELECT 'Migration selesai! 1 koin = Rp 1000' as status;
