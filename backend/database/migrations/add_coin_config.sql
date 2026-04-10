-- Migration: Add coin configuration table
USE ei_book;

-- Tabel konfigurasi nilai koin (1 koin = berapa Rupiah)
CREATE TABLE IF NOT EXISTS coin_config (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nilai_koin_rupiah INT NOT NULL DEFAULT 1000 COMMENT '1 koin = Rp X',
  deskripsi VARCHAR(255) DEFAULT 'Nilai konversi koin ke Rupiah',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default value (1 koin = Rp 1.000)
INSERT INTO coin_config (nilai_koin_rupiah, deskripsi) 
VALUES (1000, 'Default: 1 koin = Rp 1.000')
ON DUPLICATE KEY UPDATE 
nilai_koin_rupiah = 1000,
deskripsi = 'Default: 1 koin = Rp 1.000';

-- Tampilkan hasil
SELECT 'Coin Config Created' as status, nilai_koin_rupiah as current_value FROM coin_config LIMIT 1;
