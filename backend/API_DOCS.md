# Ei-Book API Documentation

## Akses Swagger UI
```
http://localhost:5000/api-docs
```

## Endpoints Books (Clean & Complete)

### Mobile - Books
| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| GET | `/api/books` | Daftar buku (filter, sort, search, pagination) | No |
| GET | `/api/books/:id` | Detail buku | No |

**Query Parameters untuk GET /api/books:**
- `kategori`: novel, komik, cerpen, majalah, ensiklopedia, buku_pelajaran, biografi
- `sort`: popular, newest, rating (default: newest)
- `search`: cari judul/pengarang
- `page`: halaman (default: 1)
- `limit`: jumlah per halaman (default: 20)

**Contoh:**
```
GET /api/books?kategori=novel&sort=popular&limit=10
GET /api/books?search=harry&page=1
GET /api/books/1
```

### Admin - Books
| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| POST | `/api/books` | Tambah buku baru | Admin/Petugas |
| PUT | `/api/books/:id` | Update buku | Admin/Petugas |
| DELETE | `/api/books/:id` | Hapus buku | Admin/Petugas |

## Semua Endpoints Lainnya

### Mobile - Auth
- POST `/api/auth/register` - Register anggota
- POST `/api/auth/login` - Login anggota

### Mobile - Profile
- GET `/api/auth/me` - Get profile
- POST `/api/auth/upload-photo` - Upload foto profil
- PUT `/api/auth/update-profile` - Update profile
- PUT `/api/auth/change-password` - Ganti password

### Mobile - Borrowings
- POST `/api/borrowings` - Pinjam buku
- GET `/api/borrowings/history` - Riwayat peminjaman
- GET `/api/borrowings/active` - Peminjaman aktif
- POST `/api/borrowings/:id/extend` - Request perpanjangan
- GET `/api/borrowings/:id/timeline` - Timeline peminjaman

### Mobile - Favorites
- GET `/api/favorites` - Daftar favorit
- POST `/api/favorites` - Tambah favorit
- DELETE `/api/favorites/:book_id` - Hapus favorit
- GET `/api/favorites/check/:book_id` - Cek status favorit

### Mobile - Reviews
- POST `/api/reviews` - Beri review (+10 poin)
- GET `/api/reviews/book/:book_id` - Review buku
- GET `/api/reviews/my-reviews` - Review saya
- GET `/api/reviews/book/:book_id/stats` - Statistik rating

### Mobile - Notifications
- GET `/api/notifications` - Daftar notifikasi
- PUT `/api/notifications/:id/read` - Tandai dibaca
- PUT `/api/notifications/mark-all-read` - Tandai semua dibaca
- GET `/api/notifications/unread-count` - Hitung belum dibaca

### Mobile - Challenges
- GET `/api/challenges` - Challenge aktif
- GET `/api/challenges/leaderboard` - Leaderboard poin
- GET `/api/challenges/my-progress` - Progress saya

### Mobile - Points
- GET `/api/points/history` - Riwayat poin
- GET `/api/points/summary` - Summary poin & koin

### Mobile - Payments
- POST `/api/payments/denda` - Bayar denda
- GET `/api/payments/history` - Riwayat pembayaran

### Web - Auth
- POST `/api/auth/login-web` - Login admin/petugas

### Web - Borrowings
- GET `/api/borrowings/all` - Semua peminjaman
- GET `/api/borrowings/extension-requests` - Request perpanjangan
- POST `/api/borrowings/extension-requests/:id/approve` - Approve request
- POST `/api/borrowings/extension-requests/:id/reject` - Reject request

### Payments (Web)
- POST `/api/payments/denda/verify` - Verifikasi pembayaran
- POST `/api/payments/callback` - Payment gateway callback

## Response Format

### Success
```json
{
  "message": "Success message",
  "data": {}
}
```

### Error
```json
{
  "message": "Error message"
}
```

## Authentication
Gunakan Bearer Token di header:
```
Authorization: Bearer <token>
```
