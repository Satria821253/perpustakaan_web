-- Script untuk membuat buku populer dan mengelola denda (Corrected)
USE ei_book;

-- 1. Membuat buku-buku populer dengan menambah data peminjaman dan rating tinggi
-- Cari atau buat buku Naruto
INSERT INTO books (judul, pengarang, penerbit, tahun_terbit, isbn, deskripsi, cover_image, stok, total_dipinjam, total_dibaca, rating, total_rating, status, category_id) 
VALUES 
('Naruto', 'Masashi Kishimoto', 'Shueisha', 2000, '978-4-08-872840-1', 'Manga tentang ninja muda yang bermimpi menjadi Hokage', '/covers/naruto.jpg', 10, 150, 300, 4.8, 120, 'tersedia', 2)
ON DUPLICATE KEY UPDATE 
total_dipinjam = 150, total_dibaca = 300, rating = 4.8, total_rating = 120;

-- Dilan
INSERT INTO books (judul, pengarang, penerbit, tahun_terbit, isbn, deskripsi, cover_image, stok, total_dipinjam, total_dibaca, rating, total_rating, status, category_id) 
VALUES 
('Dilan 1990', 'Pidi Baiq', 'Pastel Books', 2014, '978-602-291-103-7', 'Novel romantis tentang kisah cinta di tahun 1990', '/covers/dilan.jpg', 8, 180, 350, 4.7, 140, 'tersedia', 1)
ON DUPLICATE KEY UPDATE 
total_dipinjam = 180, total_dibaca = 350, rating = 4.7, total_rating = 140;

-- Jujutsu Kaisen
INSERT INTO books (judul, pengarang, penerbit, tahun_terbit, isbn, deskripsi, cover_image, stok, total_dipinjam, total_dibaca, rating, total_rating, status, category_id) 
VALUES 
('Jujutsu Kaisen', 'Gege Akutami', 'Shueisha', 2018, '978-4-08-881675-2', 'Manga supernatural tentang penyihir yang melawan kutukan', '/covers/jujutsu.jpg', 12, 200, 400, 4.9, 160, 'tersedia', 2)
ON DUPLICATE KEY UPDATE 
total_dipinjam = 200, total_dibaca = 400, rating = 4.9, total_rating = 160;

-- Sword Art Online
INSERT INTO books (judul, pengarang, penerbit, tahun_terbit, isbn, deskripsi, cover_image, stok, total_dipinjam, total_dibaca, rating, total_rating, status, category_id) 
VALUES 
('Sword Art Online', 'Reki Kawahara', 'ASCII Media Works', 2009, '978-4-04-867765-4', 'Light novel tentang dunia virtual reality MMORPG', '/covers/sao.jpg', 15, 170, 320, 4.6, 130, 'tersedia', 1)
ON DUPLICATE KEY UPDATE 
total_dipinjam = 170, total_dibaca = 320, rating = 4.6, total_rating = 130;

-- One Piece
INSERT INTO books (judul, pengarang, penerbit, tahun_terbit, isbn, deskripsi, cover_image, stok, total_dipinjam, total_dibaca, rating, total_rating, status, category_id) 
VALUES 
('One Piece', 'Eiichiro Oda', 'Shueisha', 1997, '978-4-08-872509-7', 'Manga petualangan bajak laut mencari harta karun legendaris', '/covers/onepiece.jpg', 20, 250, 500, 4.9, 200, 'tersedia', 2)
ON DUPLICATE KEY UPDATE 
total_dipinjam = 250, total_dibaca = 500, rating = 4.9, total_rating = 200;

-- 2. Menghapus semua denda yang ada
UPDATE borrowings SET denda = 0, denda_dibayar = TRUE WHERE denda > 0;

-- Hapus transaksi pembayaran denda yang pending
DELETE FROM payment_transactions WHERE payment_status = 'pending';

-- Update status borrowings yang terlambat menjadi dikembalikan
UPDATE borrowings SET status = 'dikembalikan' WHERE status = 'terlambat';

-- 3. Menambahkan 1 peminjaman dengan denda untuk user ID 18
-- Pastikan user ID 18 ada, jika tidak buat user dummy
INSERT INTO users (id, email, password, nama, role) 
VALUES (18, 'user18@eibook.com', '$2b$10$ww0LiAD6q8sYjFcX6qZbKubknoHgP8BRC4RTvvib1mGPHdaU78W06', 'User Denda', 'anggota')
ON DUPLICATE KEY UPDATE nama = 'User Denda';

-- Pastikan anggota ID 18 ada
INSERT INTO anggota (id, user_id, nomor_anggota, nama, email, no_telepon, alamat, status) 
VALUES (18, 18, 'A00018', 'User Denda', 'user18@eibook.com', '081234567918', 'Alamat User Denda', 'active')
ON DUPLICATE KEY UPDATE nama = 'User Denda';

-- Ambil ID buku Naruto untuk peminjaman dengan denda
SET @book_id = (SELECT id FROM books WHERE judul = 'Naruto' LIMIT 1);

-- Buat peminjaman yang terlambat dengan denda
INSERT INTO borrowings (anggota_id, book_id, tanggal_pinjam, tanggal_kembali, durasi_pinjam, status, denda, denda_dibayar) 
VALUES (18, @book_id, DATE_SUB(CURDATE(), INTERVAL 20 DAY), DATE_SUB(CURDATE(), INTERVAL 6 DAY), 14, 'terlambat', 6000, FALSE);

-- Tambahkan timeline untuk peminjaman ini
SET @borrowing_id = LAST_INSERT_ID();
INSERT INTO borrowing_timeline (borrowing_id, activity, description) VALUES
(@borrowing_id, 'dipinjam', 'Buku dipinjam oleh user'),
(@borrowing_id, 'terlambat', 'Buku terlambat dikembalikan, denda dikenakan');

-- Buat notifikasi denda untuk user 18
INSERT INTO notifications (user_id, title, message, type) VALUES
(18, 'Denda Keterlambatan', 'Anda memiliki denda sebesar Rp 6.000 untuk buku Naruto. Silakan lakukan pembayaran.', 'denda');

-- Update statistik buku untuk memastikan popularitas
UPDATE books SET 
  total_dipinjam = total_dipinjam + 1,
  updated_at = CURRENT_TIMESTAMP 
WHERE id = @book_id;

-- Tambahkan beberapa review untuk buku populer
INSERT INTO book_reviews (book_id, user_id, rating, review) VALUES
((SELECT id FROM books WHERE judul = 'Naruto' LIMIT 1), 1, 5, 'Manga terbaik sepanjang masa! Cerita yang sangat menginspirasi.'),
((SELECT id FROM books WHERE judul = 'Dilan 1990' LIMIT 1), 2, 5, 'Novel romantis yang sangat menyentuh hati.'),
((SELECT id FROM books WHERE judul = 'Jujutsu Kaisen' LIMIT 1), 1, 5, 'Manga horror terbaik dengan plot yang menarik.'),
((SELECT id FROM books WHERE judul = 'Sword Art Online' LIMIT 1), 2, 4, 'Light novel dengan konsep VR yang menarik.'),
((SELECT id FROM books WHERE judul = 'One Piece' LIMIT 1), 1, 5, 'Petualangan bajak laut terbaik yang pernah ada!');

-- Tambahkan data peminjaman historis untuk membuat buku terlihat populer
INSERT INTO borrowings (anggota_id, book_id, tanggal_pinjam, tanggal_kembali, tanggal_dikembalikan, status) VALUES
-- Naruto
(1, (SELECT id FROM books WHERE judul = 'Naruto' LIMIT 1), DATE_SUB(CURDATE(), INTERVAL 30 DAY), DATE_SUB(CURDATE(), INTERVAL 16 DAY), DATE_SUB(CURDATE(), INTERVAL 16 DAY), 'dikembalikan'),
(2, (SELECT id FROM books WHERE judul = 'Naruto' LIMIT 1), DATE_SUB(CURDATE(), INTERVAL 25 DAY), DATE_SUB(CURDATE(), INTERVAL 11 DAY), DATE_SUB(CURDATE(), INTERVAL 11 DAY), 'dikembalikan'),
-- Dilan
(1, (SELECT id FROM books WHERE judul = 'Dilan 1990' LIMIT 1), DATE_SUB(CURDATE(), INTERVAL 28 DAY), DATE_SUB(CURDATE(), INTERVAL 14 DAY), DATE_SUB(CURDATE(), INTERVAL 14 DAY), 'dikembalikan'),
(2, (SELECT id FROM books WHERE judul = 'Dilan 1990' LIMIT 1), DATE_SUB(CURDATE(), INTERVAL 22 DAY), DATE_SUB(CURDATE(), INTERVAL 8 DAY), DATE_SUB(CURDATE(), INTERVAL 8 DAY), 'dikembalikan'),
-- Jujutsu Kaisen
(1, (SELECT id FROM books WHERE judul = 'Jujutsu Kaisen' LIMIT 1), DATE_SUB(CURDATE(), INTERVAL 26 DAY), DATE_SUB(CURDATE(), INTERVAL 12 DAY), DATE_SUB(CURDATE(), INTERVAL 12 DAY), 'dikembalikan'),
(2, (SELECT id FROM books WHERE judul = 'Jujutsu Kaisen' LIMIT 1), DATE_SUB(CURDATE(), INTERVAL 20 DAY), DATE_SUB(CURDATE(), INTERVAL 6 DAY), DATE_SUB(CURDATE(), INTERVAL 6 DAY), 'dikembalikan'),
-- SAO
(1, (SELECT id FROM books WHERE judul = 'Sword Art Online' LIMIT 1), DATE_SUB(CURDATE(), INTERVAL 24 DAY), DATE_SUB(CURDATE(), INTERVAL 10 DAY), DATE_SUB(CURDATE(), INTERVAL 10 DAY), 'dikembalikan'),
(2, (SELECT id FROM books WHERE judul = 'Sword Art Online' LIMIT 1), DATE_SUB(CURDATE(), INTERVAL 18 DAY), DATE_SUB(CURDATE(), INTERVAL 4 DAY), DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'dikembalikan'),
-- One Piece
(1, (SELECT id FROM books WHERE judul = 'One Piece' LIMIT 1), DATE_SUB(CURDATE(), INTERVAL 32 DAY), DATE_SUB(CURDATE(), INTERVAL 18 DAY), DATE_SUB(CURDATE(), INTERVAL 18 DAY), 'dikembalikan'),
(2, (SELECT id FROM books WHERE judul = 'One Piece' LIMIT 1), DATE_SUB(CURDATE(), INTERVAL 15 DAY), DATE_SUB(CURDATE(), INTERVAL 1 DAY), DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'dikembalikan');

COMMIT;

-- Tampilkan hasil
SELECT 'Buku Populer:' as info;
SELECT judul, pengarang, total_dipinjam, total_dibaca, rating FROM books 
WHERE judul IN ('Naruto', 'Dilan 1990', 'Jujutsu Kaisen', 'Sword Art Online', 'One Piece')
ORDER BY total_dipinjam DESC;

SELECT 'User dengan Denda:' as info;
SELECT a.nama, b.judul, br.denda, br.status 
FROM borrowings br 
JOIN anggota a ON br.anggota_id = a.id 
JOIN books b ON br.book_id = b.id 
WHERE br.denda > 0 AND br.denda_dibayar = FALSE;