# Ei-Book - Sistem Perpustakaan Digital

Aplikasi perpustakaan digital dengan fitur lengkap untuk manajemen buku, peminjaman, dan gamifikasi.

## Fitur Utama

### 📚 Manajemen Buku
- CRUD buku dengan cover & preview PDF
- Upload cover image (JPG/PNG)
- Upload preview PDF dengan auto-detect jumlah halaman
- Multi-genre support
- Filter & search advanced

### 📖 Sistem Peminjaman
- Peminjaman buku (7 hari default)
- Perpanjangan (max 3x, +7 hari/perpanjangan)
- Pengembalian online/offline
- Timeline aktivitas lengkap

### 💰 Sistem Denda & Pembayaran
- Denda keterlambatan otomatis
- Denda kerusakan (ringan/berat/hilang)
- Pembayaran via koin atau e-wallet
- Transaksi online/offline

### 🎮 Gamifikasi
- Sistem poin & koin
- Challenges bulanan
- Reward untuk peminjaman tepat waktu

## Tech Stack

### Backend
- Node.js + Express 5
- MySQL2
- JWT Authentication
- Multer (file upload)
- PDF-Parse (detect halaman PDF)
- Swagger UI (API documentation)

### Frontend
- React 19
- Vite
- React Router DOM
- Axios
- PDF.js (preview PDF)
- Lucide React (icons)

## Setup

### 1. Database
```bash
cd backend
mysql -u root -p < database/schema.sql
```

### 2. Backend
```bash
cd backend
npm install
npm start
```
Server: http://localhost:5000

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend: http://localhost:5173

## Default Login

**Admin:**
- Email: admin@eibook.com
- Password: admin123

**Petugas:**
- Email: petugas@eibook.com
- Password: admin123

## API Documentation

Swagger UI: http://localhost:5000/api-docs

## Struktur Project

```
ei-book/
├── backend/
│   ├── config/          # Database config
│   ├── database/        # Schema & migrations
│   ├── middleware/      # Auth middleware
│   ├── routes/          # API routes
│   ├── uploads/         # File uploads
│   └── index.js         # Entry point
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── layouts/     # Layout components
│   │   ├── pages/       # Page components
│   │   ├── routes/      # Route config
│   │   ├── services/    # API services
│   │   └── App.jsx      # Main app
│   └── vite.config.js
└── README.md
```

## Fitur Detail

### Upload & Preview
- Cover buku: JPG/PNG max 5MB
- Preview PDF: PDF max 10MB dengan auto-detect jumlah halaman
- Preview PDF di browser sebelum simpan

### Filter & Search
- Filter by kategori (Novel, Komik, dll)
- Filter by genre (Romance, Fantasy, dll)
- Filter by status (Tersedia, Habis)
- Search by judul, pengarang, ISBN
- Sort by terbaru, terpopuler, rating

### Manajemen Buku
- Tambah buku dengan cover & PDF
- Edit buku (semua field termasuk cover & PDF)
- Detail buku dengan preview PDF
- Hapus buku

## License

MIT
