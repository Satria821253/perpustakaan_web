# Sistem Peminjaman Buku - Dokumentasi Lengkap

## Fitur yang Telah Diimplementasikan

### 1. **Peminjaman Buku**
- Durasi default: 7 hari
- Otomatis log timeline saat peminjaman
- Update stok buku
- Reward poin untuk peminjam

### 2. **Perpanjangan Buku**
- Maksimal 3x perpanjangan
- Setiap perpanjangan: 7 hari
- Request perpanjangan dari user
- Approve/Reject oleh petugas
- Detail perpanjangan tersimpan (perpanjangan ke berapa, tanggal, petugas)
- Timeline perpanjangan tercatat

### 3. **Pengembalian Buku**

**A. Pengembalian Online:**
- User request pengembalian via mobile app
- Petugas terima notifikasi request
- User datang ke perpustakaan serahkan buku
- Petugas cek kondisi & approve request
- Sistem hitung denda otomatis

**B. Pengembalian Offline:**
- User langsung datang ke perpustakaan
- Petugas terima buku & input langsung di sistem
- Petugas input kondisi buku
- Sistem hitung denda otomatis

**Kedua cara:**
- Detail pengembalian tersimpan (online/offline)
- Reward 10 koin jika tepat waktu & kondisi baik
- Update stok buku (kecuali hilang)
- Jika ada denda: user bayar via mobile app

### 4. **Pembayaran Denda**

**A. Pembayaran Online (via Mobile App):**
- User bayar via mobile app
- Metode: Koin atau E-Wallet (DANA, GoPay, OVO, ShopeePay)
- Otomatis update status

**B. Pembayaran Offline (di Perpustakaan):**
- User datang ke perpustakaan
- Bayar tunai/transfer ke petugas
- Petugas input pembayaran di sistem

**Kedua cara:**
- Detail transaksi tersimpan (online/offline)
- Status pembayaran: pending, success, failed
- Timeline pembayaran tercatat

### 5. **Detail & Timeline**
- Timeline lengkap setiap peminjaman
- Detail perpanjangan (siapa, kapan, berapa kali)
- Detail pengembalian (kondisi, denda, catatan)
- Detail pembayaran (metode, status, transaction ID)

## Database Schema

### Tabel Baru:
1. **extension_requests** - Request perpanjangan dari user
2. **extension_details** - Detail setiap perpanjangan
3. **return_details** - Detail pengembalian buku
4. **payment_transactions** - Transaksi pembayaran denda
5. **borrowing_timeline** - Timeline aktivitas peminjaman

### Settings Baru:
- `max_perpanjangan`: 3 (maksimal perpanjangan)
- `denda_rusak_ringan`: 10000
- `denda_rusak_berat`: 50000
- `denda_hilang`: 100000

## API Endpoints

### Borrowings
- `GET /api/borrowings/all` - Semua peminjaman (petugas)
- `POST /api/borrowings/:id/return` - Proses pengembalian
- `GET /api/borrowings/:id/details` - Detail lengkap peminjaman
- `POST /api/borrowings/:id/extend` - Request perpanjangan (user)
- `GET /api/borrowings/extension-requests` - List request perpanjangan
- `POST /api/borrowings/extension-requests/:id/approve` - Approve request
- `POST /api/borrowings/extension-requests/:id/reject` - Reject request

### Payments
- `POST /api/payments/denda` - Bayar denda (koin/e-wallet)
- `POST /api/payments/callback` - Callback payment gateway
- `GET /api/payments/history` - Riwayat pembayaran

## Frontend Components

### Komponen Baru:
1. **BorrowingDetailModal** - Modal detail peminjaman lengkap
2. **PaymentModal** - Modal pembayaran denda
3. **ExtensionRequestsManagement** - Halaman kelola request perpanjangan

### Halaman yang Diupdate:
1. **LoansManagement** - Tambah tombol detail & bayar denda
2. **Returns** - Integrasi API pengembalian

## Cara Menggunakan

### 1. Jalankan Migration Database
```bash
cd backend
mysql -u root -p ei_book < database/migration_borrowing_system.sql
```

### 2. Jalankan Backend
```bash
cd backend
npm install
npm start
```

### 3. Jalankan Frontend
```bash
cd frontend
npm install
npm run dev
```

## Alur Lengkap

### Alur Peminjaman:
1. User pinjam buku (7 hari)
2. Timeline: "dipinjam"
3. Stok buku berkurang
4. User dapat poin

### Alur Perpanjangan:
1. User request perpanjangan (max 3x)
2. Petugas approve/reject
3. Jika approve: tanggal kembali +7 hari
4. Detail perpanjangan tersimpan
5. Timeline: "diperpanjang"

### Alur Pengembalian:
1. **User datang ke perpustakaan** dengan buku fisik
2. **Petugas** terima buku dan cek kondisi
3. **Petugas** input kondisi buku & catatan di sistem
4. Sistem hitung denda (keterlambatan + kerusakan)
5. Detail pengembalian tersimpan
6. Stok buku bertambah (kecuali hilang)
7. Timeline: "dikembalikan"
8. Jika tepat waktu & baik: user dapat +10 koin
9. Jika ada denda: user bayar via mobile app

### Alur Pembayaran Denda:
1. User pilih metode (koin/e-wallet)
2. Jika koin: langsung potong saldo
3. Jika e-wallet: redirect ke payment gateway
4. Payment gateway callback update status
5. Detail pembayaran tersimpan
6. Timeline: "denda_dibayar"

## Status Peminjaman
- **dipinjam** - Sedang dipinjam, belum jatuh tempo
- **terlambat** - Sudah jatuh tempo, ada denda
- **dikembalikan** - Sudah dikembalikan
- **hilang** - Buku hilang

## Kondisi Buku
- **baik** - Tidak ada denda kerusakan
- **rusak_ringan** - Denda Rp 10.000
- **rusak_berat** - Denda Rp 50.000
- **hilang** - Denda Rp 100.000

## Metode Pembayaran
- **koin** - Bayar dengan koin (langsung)
- **dana** - DANA (via payment gateway)
- **gopay** - GoPay (via payment gateway)
- **ovo** - OVO (via payment gateway)
- **shopeepay** - ShopeePay (via payment gateway)

## Catatan Penting
1. Perpanjangan hanya bisa dilakukan sebelum jatuh tempo
2. Maksimal 3x perpanjangan per peminjaman
3. Setiap perpanjangan menambah 7 hari
4. Denda keterlambatan dihitung per hari (default Rp 1.000/hari)
5. Reward koin hanya diberikan jika tepat waktu & kondisi baik
6. Buku hilang tidak menambah stok saat pengembalian
7. Payment gateway adalah simulasi (perlu integrasi real)
