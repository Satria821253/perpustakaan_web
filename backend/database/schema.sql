CREATE DATABASE IF NOT EXISTS ei_book;
USE ei_book;

-- Tabel users
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  nama VARCHAR(255) NOT NULL,
  no_telepon VARCHAR(20),
  nomor_anggota VARCHAR(50) UNIQUE,
  photo_profile VARCHAR(255) DEFAULT NULL,
  fcm_token TEXT DEFAULT NULL,
  role ENUM('admin', 'petugas', 'anggota') DEFAULT 'anggota',
  koin INT DEFAULT 100,
  points INT DEFAULT 0,
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default admin & petugas
INSERT INTO users (email, password, nama, no_telepon, role, koin) VALUES
('admin@eibook.com', '$2b$10$ww0LiAD6q8sYjFcX6qZbKubknoHgP8BRC4RTvvib1mGPHdaU78W06', 'Super Admin', '081234567890', 'admin', 0),
('petugas@eibook.com', '$2b$10$ww0LiAD6q8sYjFcX6qZbKubknoHgP8BRC4RTvvib1mGPHdaU78W06', 'Petugas Perpustakaan', '081234567891', 'petugas', 0);

-- Tabel books
CREATE TABLE IF NOT EXISTS books (
  id INT PRIMARY KEY AUTO_INCREMENT,
  judul VARCHAR(255) NOT NULL,
  pengarang VARCHAR(255) NOT NULL,
  pengarang_photo VARCHAR(255) DEFAULT NULL,
  penerbit VARCHAR(255),
  tahun_terbit YEAR,
  isbn VARCHAR(50) UNIQUE,
  kategori ENUM('novel', 'komik', 'cerpen', 'majalah', 'ensiklopedia', 'buku_pelajaran', 'biografi') NOT NULL,
  genre VARCHAR(100),
  deskripsi TEXT,
  cover_image VARCHAR(255),
  preview_pdf VARCHAR(255),
  jumlah_halaman INT DEFAULT 0,
  stok INT DEFAULT 0,
  total_dibaca INT DEFAULT 0,
  total_dipinjam INT DEFAULT 0,
  rating DECIMAL(3,2) DEFAULT 0.00,
  total_rating INT DEFAULT 0,
  status ENUM('tersedia', 'habis', 'rusak') DEFAULT 'tersedia',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabel book_reviews (Ulasan Buku)
CREATE TABLE IF NOT EXISTS book_reviews (
  id INT PRIMARY KEY AUTO_INCREMENT,
  book_id INT NOT NULL,
  user_id INT NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabel review_replies (Balasan Ulasan)
CREATE TABLE IF NOT EXISTS review_replies (
  id INT PRIMARY KEY AUTO_INCREMENT,
  review_id INT NOT NULL,
  user_id INT NOT NULL,
  reply TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (review_id) REFERENCES book_reviews(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabel user_preferences (Preferensi User untuk Rekomendasi)
CREATE TABLE IF NOT EXISTS user_preferences (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  preference_type ENUM('kategori', 'genre', 'pengarang') NOT NULL,
  preference_value VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_preference (user_id, preference_type, preference_value)
);

-- Tabel messages (Chat dengan Admin)
CREATE TABLE IF NOT EXISTS messages (
  id INT PRIMARY KEY AUTO_INCREMENT,
  sender_id INT NOT NULL,
  receiver_id INT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabel borrowings (Peminjaman Buku)
CREATE TABLE IF NOT EXISTS borrowings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  book_id INT NOT NULL,
  tanggal_pinjam DATE NOT NULL,
  tanggal_kembali DATE NOT NULL,
  tanggal_dikembalikan DATE DEFAULT NULL,
  durasi_pinjam INT DEFAULT 7,
  diperpanjang BOOLEAN DEFAULT FALSE,
  jumlah_perpanjangan INT DEFAULT 0,
  durasi_perpanjangan INT DEFAULT NULL,
  status ENUM('dipinjam', 'dikembalikan', 'terlambat') DEFAULT 'dipinjam',
  denda INT DEFAULT 0,
  denda_dibayar BOOLEAN DEFAULT FALSE,
  metode_bayar_denda ENUM('koin', 'dana', 'gopay', 'ovo', 'shopeepay', 'qris') DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

-- Tabel favorites (Buku Favorit)
CREATE TABLE IF NOT EXISTS favorites (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  book_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_book (user_id, book_id)
);

-- Tabel notifications (Notifikasi)
CREATE TABLE IF NOT EXISTS notifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type ENUM('reminder', 'denda', 'info', 'point') NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabel point_history (History Point)
CREATE TABLE IF NOT EXISTS point_history (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  points INT NOT NULL,
  activity VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabel payment_transactions (Transaksi Pembayaran Denda)
CREATE TABLE IF NOT EXISTS payment_transactions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  borrowing_id INT NOT NULL,
  user_id INT NOT NULL,
  amount INT NOT NULL,
  payment_method ENUM('koin', 'dana', 'gopay', 'ovo', 'shopeepay', 'qris') NOT NULL,
  payment_status ENUM('pending', 'success', 'failed') DEFAULT 'pending',
  transaction_id VARCHAR(255),
  qr_code VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (borrowing_id) REFERENCES borrowings(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabel settings (Konfigurasi Sistem)
CREATE TABLE IF NOT EXISTS settings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  setting_key VARCHAR(100) UNIQUE NOT NULL,
  setting_value TEXT NOT NULL,
  description VARCHAR(255),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default settings
INSERT INTO settings (setting_key, setting_value, description) VALUES
('durasi_pinjam_default', '14', 'Durasi peminjaman default (hari)'),
('denda_per_hari', '1000', 'Denda keterlambatan per hari (Rupiah)'),
('max_pinjam_per_user', '3', 'Maksimal buku yang bisa dipinjam per user'),
('point_baca_preview', '5', 'Point untuk membaca preview buku'),
('point_review_buku', '10', 'Point untuk memberikan review buku'),
('point_pinjam_buku', '2', 'Point untuk meminjam buku'),
('durasi_perpanjangan_default', '7', 'Durasi perpanjangan default (hari)'),
('max_perpanjangan', '1', 'Maksimal berapa kali bisa perpanjang');

-- Tabel monthly_challenges (Event Bulanan)
CREATE TABLE IF NOT EXISTS monthly_challenges (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  target_books INT NOT NULL,
  reward_points INT NOT NULL,
  month INT NOT NULL,
  year INT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabel user_challenge_progress (Progress User di Challenge)
CREATE TABLE IF NOT EXISTS user_challenge_progress (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  challenge_id INT NOT NULL,
  books_read INT DEFAULT 0,
  is_completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (challenge_id) REFERENCES monthly_challenges(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_challenge (user_id, challenge_id)
);

-- Insert default monthly challenges
INSERT INTO monthly_challenges (title, description, target_books, reward_points, month, year) VALUES
('Pembaca Rajin', 'Baca 5 buku dalam sebulan dan dapatkan 500 poin!', 5, 500, MONTH(CURDATE()), YEAR(CURDATE())),
('Pembaca Aktif', 'Baca 3 buku dalam sebulan dan dapatkan 200 poin!', 3, 200, MONTH(CURDATE()), YEAR(CURDATE()));

-- Tabel borrowing_timeline (Timeline Riwayat Peminjaman)
CREATE TABLE IF NOT EXISTS borrowing_timeline (
  id INT PRIMARY KEY AUTO_INCREMENT,
  borrowing_id INT NOT NULL,
  activity ENUM('dipinjam', 'diperpanjang', 'dikembalikan', 'terlambat', 'denda_dibayar') NOT NULL,
  description TEXT,
  notes VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (borrowing_id) REFERENCES borrowings(id) ON DELETE CASCADE
);

-- Index untuk performa
CREATE INDEX idx_books_kategori ON books(kategori);
CREATE INDEX idx_books_rating ON books(rating);
CREATE INDEX idx_books_popular ON books(total_dipinjam);
CREATE INDEX idx_borrowings_status ON borrowings(status);
CREATE INDEX idx_borrowings_user ON borrowings(user_id);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
CREATE INDEX idx_challenges_active ON monthly_challenges(is_active, month, year);
CREATE INDEX idx_user_progress ON user_challenge_progress(user_id, challenge_id);
CREATE INDEX idx_timeline_borrowing ON borrowing_timeline(borrowing_id);
