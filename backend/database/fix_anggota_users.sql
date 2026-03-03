-- Fix: Restore anggota role in users table

-- 1. Update role enum to include anggota again
ALTER TABLE users 
  MODIFY COLUMN role ENUM('admin', 'petugas', 'anggota') NOT NULL DEFAULT 'anggota';

-- 2. Re-insert anggota users from anggota table
INSERT INTO users (id, email, password, nama, role, created_at)
SELECT 
  a.user_id,
  CONCAT('anggota', a.id, '@temp.com'),
  '$2a$10$placeholder',
  'Anggota ' || a.nomor_anggota,
  'anggota',
  a.tanggal_daftar
FROM anggota a
WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.id = a.user_id);
