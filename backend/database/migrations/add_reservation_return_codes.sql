-- Migration: Add reservation_codes and return_codes tables
-- Untuk sistem kode reservasi dan pengembalian buku

USE ei_book;

-- 1. Tabel reservation_codes (Kode Reservasi Buku untuk Peminjaman Online)
CREATE TABLE IF NOT EXISTS reservation_codes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL COMMENT 'ID user yang reservasi',
  book_id INT NOT NULL COMMENT 'ID buku yang direservasi',
  code VARCHAR(50) NOT NULL UNIQUE COMMENT 'Kode unik: BRW-YYYYMMDD-XXX',
  status ENUM('active', 'confirmed', 'expired', 'cancelled') DEFAULT 'active',
  expires_at DATETIME NOT NULL COMMENT 'Kadaluarsa dalam 24 jam',
  confirmed_at DATETIME DEFAULT NULL COMMENT 'Waktu dikonfirmasi petugas',
  borrowing_id INT DEFAULT NULL COMMENT 'ID peminjaman setelah dikonfirmasi',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  FOREIGN KEY (borrowing_id) REFERENCES borrowings(id) ON DELETE SET NULL,
  
  INDEX idx_code (code),
  INDEX idx_user (user_id),
  INDEX idx_status (status),
  INDEX idx_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Tabel return_codes (Kode Pengembalian Buku untuk Pengembalian Online)
CREATE TABLE IF NOT EXISTS return_codes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  borrowing_id INT NOT NULL COMMENT 'ID peminjaman yang akan dikembalikan',
  code VARCHAR(50) NOT NULL UNIQUE COMMENT 'Kode unik: RTN-YYYYMMDD-XXX',
  status ENUM('active', 'used', 'expired') DEFAULT 'active',
  expires_at DATETIME NOT NULL COMMENT 'Kadaluarsa dalam 24 jam',
  used_at DATETIME DEFAULT NULL COMMENT 'Waktu digunakan petugas',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (borrowing_id) REFERENCES borrowings(id) ON DELETE CASCADE,
  
  INDEX idx_code (code),
  INDEX idx_borrowing (borrowing_id),
  INDEX idx_status (status),
  INDEX idx_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Tambah kolom kondisi_buku di borrowings (untuk tracking kondisi saat dikembalikan)
ALTER TABLE borrowings 
ADD COLUMN IF NOT EXISTS kondisi_buku ENUM('baik', 'rusak', 'hilang') DEFAULT 'baik' AFTER status;

-- 4. Tambah kolom payment_type di payment_transactions
ALTER TABLE payment_transactions 
ADD COLUMN IF NOT EXISTS payment_type ENUM('denda', 'deposit', 'lainnya') DEFAULT 'denda' AFTER payment_method;

-- 5. Tambah kolom description di payment_transactions
ALTER TABLE payment_transactions 
ADD COLUMN IF NOT EXISTS description TEXT AFTER payment_type;

-- 6. Update borrowing_timeline enum untuk aktivitas baru
ALTER TABLE borrowing_timeline 
MODIFY COLUMN activity ENUM(
  'dipinjam', 
  'diperpanjang', 
  'dikembalikan', 
  'terlambat', 
  'denda_dibayar',
  'request_perpanjangan',
  'perpanjangan_disetujui',
  'perpanjangan_ditolak',
  'bayar_denda',
  'generate_kode_pengembalian'
) NOT NULL;

-- 7. Tambah kolom durasi_hari di extension_requests
ALTER TABLE extension_requests 
ADD COLUMN IF NOT EXISTS durasi_hari INT DEFAULT 7 COMMENT 'Durasi perpanjangan yang diminta (7/14/21 hari)' AFTER reason;

-- Selesai! Tables untuk kode reservasi dan pengembalian sudah dibuat
