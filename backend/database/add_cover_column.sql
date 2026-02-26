-- Cek dan tambah kolom jika belum ada
ALTER TABLE books ADD COLUMN IF NOT EXISTS cover_image VARCHAR(255) NULL;
ALTER TABLE books ADD COLUMN IF NOT EXISTS preview_pdf VARCHAR(255) NULL;
ALTER TABLE books ADD COLUMN IF NOT EXISTS jumlah_halaman INT DEFAULT 0;
