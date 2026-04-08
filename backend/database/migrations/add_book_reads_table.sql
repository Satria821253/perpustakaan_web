-- Migration: Add book_reads table untuk tracking unique readers
-- File: database/migrations/add_book_reads_table.sql

USE ei_book;

-- Tabel book_reads (Tracking siapa yang sudah baca buku)
CREATE TABLE IF NOT EXISTS book_reads (
  id INT PRIMARY KEY AUTO_INCREMENT,
  book_id INT NOT NULL,
  user_id INT NOT NULL,
  read_type ENUM('pdf', 'text', 'full') DEFAULT 'pdf',
  first_read_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_read_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  total_views INT DEFAULT 1,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_book_read (user_id, book_id)
);

-- Add index untuk performa
CREATE INDEX idx_book_reads_book ON book_reads(book_id);
CREATE INDEX idx_book_reads_user ON book_reads(user_id);

-- Add column untuk unique readers di tabel books
ALTER TABLE books ADD COLUMN IF NOT EXISTS unique_readers INT DEFAULT 0 AFTER total_dibaca;

-- Update unique_readers count untuk buku yang sudah ada
UPDATE books b 
SET unique_readers = (
  SELECT COUNT(DISTINCT user_id) 
  FROM book_reads 
  WHERE book_id = b.id
);

SELECT 'Migration completed: book_reads table created' as status;
