-- Migration: Tambah kolom quantity di borrowings
-- Untuk support peminjaman lebih dari 1 stock buku yang sama

USE ei_book;

-- Tambah kolom quantity di borrowings
ALTER TABLE borrowings 
ADD COLUMN quantity INT DEFAULT 1 AFTER book_id;

-- Update existing data
UPDATE borrowings SET quantity = 1 WHERE quantity IS NULL;
