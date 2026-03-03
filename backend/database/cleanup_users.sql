-- Cleanup: Remove anggota columns from users table

-- 1. Remove anggota-specific columns
ALTER TABLE users
  DROP COLUMN nomor_anggota,
  DROP COLUMN no_telepon,
  DROP COLUMN koin,
  DROP COLUMN points,
  DROP COLUMN status;

-- 2. Delete anggota records from users (keep only admin/petugas)
DELETE FROM users WHERE role = 'anggota';

-- 3. Update users role enum (remove anggota)
ALTER TABLE users 
  MODIFY COLUMN role ENUM('admin', 'petugas') NOT NULL DEFAULT 'petugas';
