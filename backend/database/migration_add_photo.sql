-- Migration: Add photo_profile column
-- Jalankan query ini jika database sudah ada sebelumnya

USE ei_book;

ALTER TABLE users 
ADD COLUMN photo_profile VARCHAR(255) DEFAULT NULL 
AFTER nomor_anggota;
