-- Fix 1: Tambah kolom durasi_hari ke extension_requests
ALTER TABLE extension_requests 
ADD COLUMN IF NOT EXISTS durasi_hari INT DEFAULT 7 COMMENT 'Durasi perpanjangan yang diminta (7/14/21 hari)';

-- Fix 2: Update ENUM activity di borrowing_timeline agar support semua activity
ALTER TABLE borrowing_timeline 
MODIFY COLUMN activity ENUM(
  'dipinjam',
  'diperpanjang', 
  'dikembalikan',
  'terlambat',
  'denda_dibayar',
  'bayar_denda',
  'request_perpanjangan',
  'perpanjangan_disetujui',
  'perpanjangan_ditolak'
) NOT NULL;
