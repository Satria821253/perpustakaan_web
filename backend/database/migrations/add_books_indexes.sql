-- Migration: Add indexes for book sorting optimization
-- Date: 2024
-- Description: Menambahkan index untuk optimize query sorting buku (terbaru, populer, rating)

USE ei_book;

-- Index untuk sorting buku terbaru (created_at)
CREATE INDEX IF NOT EXISTS idx_books_created ON books(created_at);

-- Composite index untuk filter kategori + sorting terbaru
CREATE INDEX IF NOT EXISTS idx_books_kategori_created ON books(kategori, created_at);

-- Composite index untuk filter kategori + sorting populer
CREATE INDEX IF NOT EXISTS idx_books_kategori_popular ON books(kategori, total_dipinjam);

-- Composite index untuk filter kategori + sorting rating
CREATE INDEX IF NOT EXISTS idx_books_kategori_rating ON books(kategori, rating);

-- Index untuk status buku (optimize filter buku tersedia)
CREATE INDEX IF NOT EXISTS idx_books_status ON books(status);

-- Composite index untuk kategori + status (optimize query buku tersedia per kategori)
CREATE INDEX IF NOT EXISTS idx_books_kategori_status ON books(kategori, status);
