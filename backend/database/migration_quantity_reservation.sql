-- Migration: Tambah kolom quantity di reservation_codes
-- Untuk support reservasi lebih dari 1 stock buku yang sama

USE ei_book;

-- Tambah kolom quantity di reservation_codes
ALTER TABLE reservation_codes 
ADD COLUMN quantity INT DEFAULT 1 AFTER book_id;

-- Update existing data
UPDATE reservation_codes SET quantity = 1 WHERE quantity IS NULL;
