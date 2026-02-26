-- Tabel extension_requests (Request Perpanjangan)
CREATE TABLE IF NOT EXISTS extension_requests (
  id INT PRIMARY KEY AUTO_INCREMENT,
  borrowing_id INT NOT NULL,
  user_id INT NOT NULL,
  reason TEXT,
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  approved_by INT DEFAULT NULL,
  approved_at TIMESTAMP NULL,
  rejection_reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (borrowing_id) REFERENCES borrowings(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Index untuk performa
CREATE INDEX idx_extension_status ON extension_requests(status);
CREATE INDEX idx_extension_borrowing ON extension_requests(borrowing_id);
CREATE INDEX idx_extension_user ON extension_requests(user_id);
