-- Migration: Create extension_requests table
-- Tabel untuk menyimpan request perpanjangan peminjaman

CREATE TABLE IF NOT EXISTS extension_requests (
  id INT PRIMARY KEY AUTO_INCREMENT,
  borrowing_id INT NOT NULL,
  requested_by INT NOT NULL COMMENT 'user_id yang request (anggota)',
  reason TEXT COMMENT 'Alasan perpanjangan',
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  approved_by INT COMMENT 'user_id petugas yang approve/reject',
  rejection_reason TEXT COMMENT 'Alasan penolakan',
  approved_at DATETIME COMMENT 'Waktu approve/reject',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (borrowing_id) REFERENCES borrowings(id) ON DELETE CASCADE,
  FOREIGN KEY (requested_by) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL,
  
  INDEX idx_borrowing (borrowing_id),
  INDEX idx_status (status),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
