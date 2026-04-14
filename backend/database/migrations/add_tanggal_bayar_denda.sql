-- Migration: Tambah kolom tanggal_bayar_denda untuk grace period
-- File: add_tanggal_bayar_denda.sql

ALTER TABLE borrowings 
ADD COLUMN tanggal_bayar_denda DATETIME NULL 
COMMENT 'Tanggal pembayaran denda untuk implementasi grace period 24 jam';

-- Update existing records yang sudah bayar denda tapi belum ada tanggal
UPDATE borrowings 
SET tanggal_bayar_denda = updated_at 
WHERE denda_dibayar = TRUE AND tanggal_bayar_denda IS NULL;