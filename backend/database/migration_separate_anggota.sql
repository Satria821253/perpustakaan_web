-- Migration: Separate anggota table from users
-- Date: 2024

-- 1. Create anggota table
CREATE TABLE IF NOT EXISTS anggota (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL UNIQUE,
  nomor_anggota VARCHAR(50) NOT NULL UNIQUE,
  no_telepon VARCHAR(20),
  koin INT DEFAULT 0,
  points INT DEFAULT 0,
  status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
  tanggal_daftar TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_nomor_anggota (nomor_anggota),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Migrate existing anggota data from users to anggota table
INSERT IGNORE INTO anggota (user_id, nomor_anggota, no_telepon, koin, points, status)
SELECT id, nomor_anggota, no_telepon, COALESCE(koin, 100), COALESCE(points, 0), COALESCE(status, 'active')
FROM users 
WHERE role = 'anggota' AND nomor_anggota IS NOT NULL;

-- 3. Update borrowings table to reference anggota instead of users
ALTER TABLE borrowings 
  ADD COLUMN IF NOT EXISTS anggota_id INT AFTER id;

-- Copy user_id to anggota_id via JOIN
UPDATE borrowings b
INNER JOIN anggota a ON b.user_id = a.user_id
SET b.anggota_id = a.id;

-- Make anggota_id NOT NULL and add foreign key
ALTER TABLE borrowings
  MODIFY COLUMN anggota_id INT NOT NULL,
  ADD CONSTRAINT fk_borrowings_anggota FOREIGN KEY (anggota_id) REFERENCES anggota(id) ON DELETE CASCADE;

-- Drop old foreign key and user_id column
ALTER TABLE borrowings
  DROP FOREIGN KEY borrowings_ibfk_1;

ALTER TABLE borrowings
  DROP COLUMN user_id;

-- 4. Remove anggota-specific columns from users table
ALTER TABLE users
  DROP COLUMN nomor_anggota,
  DROP COLUMN no_telepon,
  DROP COLUMN koin,
  DROP COLUMN points,
  DROP COLUMN status;

-- 5. Update users role enum to keep anggota
ALTER TABLE users 
  MODIFY COLUMN role ENUM('admin', 'petugas', 'anggota') NOT NULL DEFAULT 'anggota';
