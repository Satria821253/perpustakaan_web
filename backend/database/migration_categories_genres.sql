USE ei_book;

-- Tabel categories (Kategori Buku)
CREATE TABLE IF NOT EXISTS categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  color VARCHAR(7) DEFAULT '#3b82f6',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabel genres (Genre Buku)
CREATE TABLE IF NOT EXISTS genres (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  color VARCHAR(7) DEFAULT '#3b82f6',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabel book_genres (Relasi Many-to-Many antara books dan genres)
CREATE TABLE IF NOT EXISTS book_genres (
  id INT PRIMARY KEY AUTO_INCREMENT,
  book_id INT NOT NULL,
  genre_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  FOREIGN KEY (genre_id) REFERENCES genres(id) ON DELETE CASCADE,
  UNIQUE KEY unique_book_genre (book_id, genre_id)
);

-- Insert default categories
INSERT INTO categories (name, slug, description, color) VALUES
('Novel', 'novel', 'Karya fiksi prosa panjang yang menceritakan kisah kehidupan', '#3b82f6'),
('Komik', 'komik', 'Cerita bergambar dengan panel-panel berurutan', '#10b981'),
('Cerpen', 'cerpen', 'Cerita pendek dengan alur yang singkat dan padat', '#f59e0b'),
('Majalah', 'majalah', 'Publikasi berkala yang berisi berbagai artikel', '#ef4444'),
('Ensiklopedia', 'ensiklopedia', 'Kumpulan informasi atau pengetahuan yang disusun sistematis', '#8b5cf6'),
('Buku Pelajaran', 'buku_pelajaran', 'Buku yang digunakan untuk pembelajaran di sekolah', '#ec4899'),
('Biografi', 'biografi', 'Kisah hidup seseorang yang ditulis oleh orang lain', '#06b6d4');

-- Insert default genres
INSERT INTO genres (name, slug, description, color) VALUES
('Romance', 'romance', 'Cerita yang berfokus pada hubungan percintaan', '#ec4899'),
('Fantasy', 'fantasy', 'Cerita dengan unsur magis dan dunia khayalan', '#8b5cf6'),
('Sci-Fi', 'sci_fi', 'Cerita dengan unsur ilmu pengetahuan dan teknologi', '#06b6d4'),
('Mystery', 'mystery', 'Cerita dengan unsur teka-teki dan misteri', '#64748b'),
('Horror', 'horror', 'Cerita yang menakutkan dan menyeramkan', '#ef4444'),
('Thriller', 'thriller', 'Cerita yang menegangkan dan penuh suspense', '#d97706'),
('Fiksi', 'fiksi', 'Karya sastra yang bersifat imajinatif', '#3b82f6'),
('Sejarah', 'sejarah', 'Cerita atau informasi tentang peristiwa masa lalu', '#10b981'),
('Pendidikan', 'pendidikan', 'Buku yang bersifat edukatif dan pembelajaran', '#f59e0b'),
('Anak-anak', 'anak_anak', 'Cerita yang ditujukan untuk anak-anak', '#fbbf24'),
('Remaja', 'remaja', 'Cerita yang ditujukan untuk pembaca remaja', '#a855f7'),
('Agama', 'agama', 'Buku yang berkaitan dengan ajaran agama', '#16a34a');

-- Ubah struktur tabel books
ALTER TABLE books 
  ADD COLUMN category_id INT DEFAULT NULL AFTER isbn,
  ADD FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL;

-- Migrasi data kategori dari ENUM ke category_id
UPDATE books SET category_id = (SELECT id FROM categories WHERE name = 'Novel') WHERE kategori = 'novel';
UPDATE books SET category_id = (SELECT id FROM categories WHERE name = 'Komik') WHERE kategori = 'komik';
UPDATE books SET category_id = (SELECT id FROM categories WHERE name = 'Cerpen') WHERE kategori = 'cerpen';
UPDATE books SET category_id = (SELECT id FROM categories WHERE name = 'Majalah') WHERE kategori = 'majalah';
UPDATE books SET category_id = (SELECT id FROM categories WHERE name = 'Ensiklopedia') WHERE kategori = 'ensiklopedia';
UPDATE books SET category_id = (SELECT id FROM categories WHERE name = 'Buku Pelajaran') WHERE kategori = 'buku_pelajaran';
UPDATE books SET category_id = (SELECT id FROM categories WHERE name = 'Biografi') WHERE kategori = 'biografi';

-- Migrasi data genre dari VARCHAR ke tabel book_genres
-- Ini akan dihandle oleh backend karena genre bisa multiple (dipisah koma)

-- Index untuk performa (akan skip jika sudah ada)
CREATE INDEX idx_books_category ON books(category_id);
CREATE INDEX idx_book_genres_book ON book_genres(book_id);
CREATE INDEX idx_book_genres_genre ON book_genres(genre_id);
