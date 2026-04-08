-- Script untuk membuat Sword Art Online menjadi buku populer
USE ei_book;

-- Update statistik Sword Art Online
UPDATE books 
SET 
  total_dipinjam = 500,
  total_dibaca = 750,
  rating = 4.8,
  total_rating = 250,
  stok = 10,
  status = 'tersedia'
WHERE judul LIKE '%Sword Art Online%';

-- Tampilkan hasil
SELECT id, judul, pengarang, total_dipinjam, total_dibaca, rating, total_rating, stok, status
FROM books 
WHERE judul LIKE '%Sword Art Online%';
