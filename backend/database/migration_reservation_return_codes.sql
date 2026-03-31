-- ============================================
-- MIGRATION: RESERVATION & RETURN CODES
-- Created: 2026-03-31
-- Purpose: Memisahkan alur peminjaman online (reservasi) dan offline
-- ============================================

-- Table untuk kode reservasi peminjaman online
CREATE TABLE IF NOT EXISTS reservation_codes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  book_id INT NOT NULL,
  code VARCHAR(50) UNIQUE NOT NULL,
  status ENUM('active', 'confirmed', 'expired', 'cancelled') DEFAULT 'active',
  expires_at DATETIME NOT NULL,
  confirmed_at DATETIME NULL,
  borrowing_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  FOREIGN KEY (borrowing_id) REFERENCES borrowings(id) ON DELETE SET NULL,
  
  INDEX idx_code (code),
  INDEX idx_user_id (user_id),
  INDEX idx_status (status),
  INDEX idx_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table untuk kode pengembalian online
CREATE TABLE IF NOT EXISTS return_codes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  borrowing_id INT NOT NULL,
  code VARCHAR(50) UNIQUE NOT NULL,
  status ENUM('active', 'used', 'expired') DEFAULT 'active',
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (borrowing_id) REFERENCES borrowings(id) ON DELETE CASCADE,
  
  INDEX idx_code (code),
  INDEX idx_borrowing_id (borrowing_id),
  INDEX idx_status (status),
  INDEX idx_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add payment_transactions table if not exists (untuk pembayaran denda)
CREATE TABLE IF NOT EXISTS payment_transactions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  borrowing_id INT NULL,
  amount DECIMAL(10,2) NOT NULL,
  payment_method ENUM('koin', 'dana', 'gopay', 'ovo', 'shopeepay', 'qris') NOT NULL,
  payment_type ENUM('denda', 'topup', 'other') DEFAULT 'denda',
  payment_status ENUM('pending', 'success', 'failed') DEFAULT 'pending',
  description TEXT NULL,
  transaction_id VARCHAR(100) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (borrowing_id) REFERENCES borrowings(id) ON DELETE SET NULL,
  
  INDEX idx_user_id (user_id),
  INDEX idx_transaction_id (transaction_id),
  INDEX idx_payment_status (payment_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add columns to borrowings table if not exists
ALTER TABLE borrowings 
ADD COLUMN IF NOT EXISTS metode_bayar_denda ENUM('koin', 'dana', 'gopay', 'ovo', 'shopeepay', 'qris', 'cash') NULL AFTER denda_dibayar;

-- Add settings untuk denda per hari jika belum ada
INSERT IGNORE INTO settings (setting_key, setting_value, description) 
VALUES ('denda_per_hari', '5000', 'Denda keterlambatan per hari dalam Rupiah');

-- Add settings untuk durasi pinjam default jika belum ada
INSERT IGNORE INTO settings (setting_key, setting_value, description) 
VALUES ('durasi_pinjam_default', '14', 'Durasi peminjaman default dalam hari');

-- Add settings untuk point pinjam buku jika belum ada
INSERT IGNORE INTO settings (setting_key, setting_value, description) 
VALUES ('point_pinjam_buku', '2', 'Point yang didapat saat meminjam buku');

-- ============================================
-- SAMPLE DATA (Optional - untuk testing)
-- ============================================

-- Sample reservation code (expired)
-- INSERT INTO reservation_codes (user_id, book_id, code, status, expires_at) 
-- VALUES (1, 1, 'BRW-20260331-001', 'expired', DATE_SUB(NOW(), INTERVAL 1 DAY));

-- Sample reservation code (active)
-- INSERT INTO reservation_codes (user_id, book_id, code, status, expires_at) 
-- VALUES (1, 2, 'BRW-20260331-002', 'active', DATE_ADD(NOW(), INTERVAL 1 DAY));

-- ============================================
-- CLEANUP OLD DATA (Optional)
-- ============================================

-- Auto-expire reservasi yang sudah lewat 24 jam
-- UPDATE reservation_codes 
-- SET status = 'expired' 
-- WHERE status = 'active' AND expires_at < NOW();

-- Auto-expire return codes yang sudah lewat 24 jam
-- UPDATE return_codes 
-- SET status = 'expired' 
-- WHERE status = 'active' AND expires_at < NOW();

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Index untuk query yang sering digunakan
CREATE INDEX IF NOT EXISTS idx_borrowings_kanal ON borrowings(kanal);
CREATE INDEX IF NOT EXISTS idx_borrowings_status_kanal ON borrowings(status, kanal);
CREATE INDEX IF NOT EXISTS idx_borrowings_anggota_status ON borrowings(anggota_id, status);

-- ============================================
-- VIEWS (Optional - untuk reporting)
-- ============================================

-- View untuk reservasi aktif
CREATE OR REPLACE VIEW v_active_reservations AS
SELECT 
  rc.*,
  u.nama as user_nama,
  u.email,
  a.nomor_anggota,
  b.judul as book_judul,
  b.cover_image,
  TIMESTAMPDIFF(HOUR, NOW(), rc.expires_at) as hours_remaining
FROM reservation_codes rc
JOIN users u ON rc.user_id = u.id
JOIN anggota a ON u.id = a.user_id
JOIN books b ON rc.book_id = b.id
WHERE rc.status = 'active' AND rc.expires_at > NOW();

-- View untuk peminjaman online vs offline
CREATE OR REPLACE VIEW v_borrowing_stats AS
SELECT 
  kanal,
  status,
  COUNT(*) as total,
  SUM(CASE WHEN denda > 0 THEN 1 ELSE 0 END) as total_dengan_denda,
  SUM(denda) as total_denda
FROM borrowings
GROUP BY kanal, status;

-- ============================================
-- TRIGGERS (Optional - untuk auto-cleanup)
-- ============================================

-- Trigger untuk auto-expire reservasi saat di-query
DELIMITER $$

CREATE TRIGGER IF NOT EXISTS before_reservation_select
BEFORE SELECT ON reservation_codes
FOR EACH ROW
BEGIN
  IF NEW.status = 'active' AND NEW.expires_at < NOW() THEN
    SET NEW.status = 'expired';
  END IF;
END$$

DELIMITER ;

-- ============================================
-- STORED PROCEDURES (Optional)
-- ============================================

-- Procedure untuk cleanup expired codes
DELIMITER $$

CREATE PROCEDURE IF NOT EXISTS cleanup_expired_codes()
BEGIN
  -- Expire old reservation codes
  UPDATE reservation_codes 
  SET status = 'expired' 
  WHERE status = 'active' AND expires_at < NOW();
  
  -- Expire old return codes
  UPDATE return_codes 
  SET status = 'expired' 
  WHERE status = 'active' AND expires_at < NOW();
  
  SELECT 
    'Cleanup completed' as message,
    (SELECT COUNT(*) FROM reservation_codes WHERE status = 'expired') as expired_reservations,
    (SELECT COUNT(*) FROM return_codes WHERE status = 'expired') as expired_return_codes;
END$$

DELIMITER ;

-- ============================================
-- CRON JOB RECOMMENDATION
-- ============================================
-- Jalankan cleanup setiap 1 jam:
-- CALL cleanup_expired_codes();
-- 
-- Atau setup event scheduler:
-- SET GLOBAL event_scheduler = ON;
-- 
-- CREATE EVENT IF NOT EXISTS cleanup_codes_hourly
-- ON SCHEDULE EVERY 1 HOUR
-- DO CALL cleanup_expired_codes();

-- ============================================
-- ROLLBACK (Jika perlu)
-- ============================================
-- DROP TABLE IF EXISTS return_codes;
-- DROP TABLE IF EXISTS reservation_codes;
-- DROP TABLE IF EXISTS payment_transactions;
-- DROP VIEW IF EXISTS v_active_reservations;
-- DROP VIEW IF EXISTS v_borrowing_stats;
-- DROP PROCEDURE IF EXISTS cleanup_expired_codes;
-- DROP EVENT IF EXISTS cleanup_codes_hourly;
