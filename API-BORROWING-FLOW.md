# 📚 API FLOW - PEMINJAMAN & PENGEMBALIAN

## 🎯 KONSEP PEMISAHAN ONLINE & OFFLINE

### **OFFLINE** = Transaksi langsung di perpustakaan
### **ONLINE** = Reservasi via mobile, ambil di perpustakaan dengan kode

---

## 📖 ALUR PEMINJAMAN

### **A. PEMINJAMAN OFFLINE (Petugas)**

**Skenario:** Anggota datang langsung ke perpustakaan

```
1. Anggota datang ke perpustakaan
2. Petugas input data peminjaman
3. Langsung jadi peminjaman (status: dipinjam)
```

**Endpoint:**
```http
POST /api/borrowings/borrow-offline
Authorization: Bearer {token_petugas}

Body:
{
  "user_id": 123,
  "book_id": 456
}

Response:
{
  "message": "Peminjaman berhasil",
  "borrowing_id": 789,
  "tanggal_kembali": "14 hari dari sekarang"
}
```

---

### **B. PEMINJAMAN ONLINE (Reservasi via Mobile)**

**Skenario:** Anggota reservasi via mobile, ambil di perpustakaan

```
STEP 1: Anggota Reservasi Buku (Mobile)
↓
STEP 2: Dapat Kode BRW-YYYYMMDD-XXX
↓
STEP 3: Datang ke Perpustakaan dengan Kode
↓
STEP 4: Petugas Scan/Input Kode
↓
STEP 5: Petugas Verify Kode
↓
STEP 6: Petugas Konfirmasi → Jadi Peminjaman
```

#### **STEP 1: Reservasi Buku (Anggota via Mobile)**

```http
POST /api/borrowings/reserve-book
Authorization: Bearer {token_anggota}

Body:
{
  "book_id": 456
}

Response:
{
  "message": "Reservasi berhasil",
  "code": "BRW-20260331-123",
  "expires_at": "2026-04-01T10:00:00.000Z",
  "book_judul": "Harry Potter"
}
```

#### **STEP 2: Lihat Reservasi Aktif (Anggota)**

```http
GET /api/borrowings/reservations?status=active
Authorization: Bearer {token_anggota}

Response:
{
  "reservations": [
    {
      "id": 1,
      "code": "BRW-20260331-123",
      "book_judul": "Harry Potter",
      "status": "active",
      "expires_at": "2026-04-01T10:00:00.000Z"
    }
  ]
}
```

#### **STEP 3: Cancel Reservasi (Opsional)**

```http
POST /api/borrowings/cancel-reservation/1
Authorization: Bearer {token_anggota}

Response:
{
  "message": "Reservasi berhasil dibatalkan"
}
```

#### **STEP 4: Verify Kode Reservasi (Petugas)**

```http
POST /api/borrowings/verify-reservation
Authorization: Bearer {token_petugas}

Body:
{
  "code": "BRW-20260331-123"
}

Response:
{
  "message": "Kode reservasi valid",
  "reservation": {
    "user_nama": "John Doe",
    "nomor_anggota": "A001",
    "book_judul": "Harry Potter",
    "book_id": 456,
    "expires_at": "2026-04-01T10:00:00.000Z"
  }
}
```

#### **STEP 5: Konfirmasi Reservasi (Petugas)**

```http
POST /api/borrowings/confirm-reservation
Authorization: Bearer {token_petugas}

Body:
{
  "code": "BRW-20260331-123"
}

Response:
{
  "message": "Reservasi berhasil dikonfirmasi",
  "borrowing_id": 789,
  "book_judul": "Harry Potter",
  "tanggal_kembali": "14 hari dari sekarang",
  "points_earned": 2
}
```

---

## 🔄 ALUR PENGEMBALIAN

### **A. PENGEMBALIAN OFFLINE (Petugas)**

**Skenario:** Anggota datang langsung ke perpustakaan

```
1. Anggota datang ke perpustakaan dengan buku
2. Petugas input data pengembalian
3. Langsung dikembalikan (status: dikembalikan)
```

**Endpoint:**
```http
POST /api/borrowings/return-offline
Authorization: Bearer {token_petugas}

Body:
{
  "borrowing_id": 789,
  "kondisi_buku": "baik"
}

Response:
{
  "message": "Pengembalian berhasil",
  "denda": 0,
  "days_late": 0
}
```

---

### **B. PENGEMBALIAN ONLINE (Generate Kode via Mobile)**

**Skenario:** Anggota generate kode via mobile, kembalikan di perpustakaan

```
STEP 1: Cek Denda (jika terlambat)
↓
STEP 2: Bayar Denda (jika ada)
↓
STEP 3: Generate Kode RTN-YYYYMMDD-XXX
↓
STEP 4: Datang ke Perpustakaan dengan Kode
↓
STEP 5: Petugas Scan/Input Kode
↓
STEP 6: Petugas Verify Kode
↓
STEP 7: Petugas Konfirmasi → Dikembalikan
```

#### **STEP 1: Bayar Denda (Jika Terlambat)**

```http
POST /api/borrowings/pay-fine-before-return
Authorization: Bearer {token_anggota}

Body:
{
  "borrowing_id": 789,
  "payment_method": "dana"
}

Response:
{
  "message": "Pembayaran denda berhasil",
  "amount": 20000,
  "days_late": 4,
  "payment_method": "dana",
  "transaction_id": "TRX-1234567890-123"
}
```

**Payment Methods:**
- `koin` - Bayar dengan koin (saldo anggota)
- `dana` - DANA
- `gopay` - GoPay
- `ovo` - OVO
- `shopeepay` - ShopeePay
- `qris` - QRIS

#### **STEP 2: Generate Kode Pengembalian**

```http
POST /api/borrowings/generate-return-code
Authorization: Bearer {token_anggota}

Body:
{
  "borrowing_id": 789
}

Response:
{
  "message": "Kode pengembalian berhasil dibuat",
  "code": "RTN-20260331-456",
  "expires_at": "2026-04-01T10:00:00.000Z",
  "borrowing_id": 789
}
```

**Error jika ada denda belum dibayar:**
```json
{
  "error": "Buku terlambat. Bayar denda terlebih dahulu.",
  "estimasi_denda": 20000,
  "hari_terlambat": 4,
  "denda_per_hari": 5000
}
```

#### **STEP 3: Verify Kode Pengembalian (Petugas)**

```http
POST /api/borrowings/verify-return-code
Authorization: Bearer {token_petugas}

Body:
{
  "code": "RTN-20260331-456"
}

Response:
{
  "message": "Kode valid",
  "borrowing": {
    "id": 789,
    "user_nama": "John Doe",
    "book_judul": "Harry Potter",
    "tanggal_pinjam": "2026-03-17",
    "tanggal_kembali": "2026-03-31",
    "denda": 0,
    "status": "dipinjam"
  }
}
```

#### **STEP 4: Konfirmasi Pengembalian (Petugas)**

```http
POST /api/borrowings/return-with-code
Authorization: Bearer {token_petugas}

Body:
{
  "code": "RTN-20260331-456",
  "kondisi_buku": "baik"
}

Response:
{
  "message": "Pengembalian berhasil",
  "denda": 0,
  "days_late": 0,
  "kondisi_buku": "baik"
}
```

---

## 📊 ENDPOINT LAINNYA

### **Get List Peminjaman**

```http
GET /api/borrowings/borrowings?status=dipinjam&kanal=online
Authorization: Bearer {token}

Query Params:
- status: dipinjam | dikembalikan | terlambat
- kanal: online | offline
- user_id: filter by user
- page: pagination
- limit: items per page

Response:
{
  "borrowings": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

### **Get Detail Peminjaman**

```http
GET /api/borrowings/borrowings/789
Authorization: Bearer {token}

Response:
{
  "borrowing": {...},
  "timeline": [...]
}
```

### **Get List Reservasi**

```http
GET /api/borrowings/reservations?status=active
Authorization: Bearer {token}

Response:
{
  "reservations": [...],
  "pagination": {...}
}
```

---

## ⚠️ VALIDASI PEMINJAMAN

Sebelum bisa pinjam/reservasi, sistem akan cek:

1. ✅ Status anggota harus `active`
2. ✅ Maksimal 3 buku bersamaan
3. ✅ Tidak ada buku terlambat
4. ✅ Tidak ada denda belum lunas
5. ✅ Stok buku tersedia

---

## 🔐 AUTHORIZATION

- **Anggota**: Hanya bisa akses data sendiri
- **Petugas**: Bisa akses semua data
- **Admin**: Bisa akses semua data

---

## 📱 MOBILE APP FLOW

### **Peminjaman:**
1. Browse buku
2. Klik "Reservasi"
3. Dapat kode BRW-XXX
4. Datang ke perpustakaan
5. Tunjukkan kode ke petugas
6. Petugas scan → Konfirmasi
7. Buku dipinjam ✅

### **Pengembalian:**
1. Lihat peminjaman aktif
2. Klik "Kembalikan"
3. Bayar denda (jika ada)
4. Generate kode RTN-XXX
5. Datang ke perpustakaan
6. Tunjukkan kode ke petugas
7. Petugas scan → Konfirmasi
8. Buku dikembalikan ✅

---

## 🎨 UI/UX RECOMMENDATIONS

### **Mobile App:**
- Tab "Peminjaman Aktif" → List buku yang sedang dipinjam
- Tab "Reservasi" → List reservasi yang belum dikonfirmasi
- Button "Reservasi Buku" → Generate kode BRW
- Button "Kembalikan" → Generate kode RTN
- QR Code display untuk kode BRW & RTN

### **Petugas Dashboard:**
- Input field untuk scan/input kode
- Button "Verify Kode"
- Tampilkan detail peminjaman/reservasi
- Button "Konfirmasi"

---

## 📝 DATABASE TABLES

### **borrowings**
- `kanal`: 'online' | 'offline'
- `status`: 'dipinjam' | 'dikembalikan' | 'terlambat'
- `petugas_id`: ID petugas yang proses

### **reservation_codes**
- `code`: BRW-YYYYMMDD-XXX
- `status`: 'active' | 'confirmed' | 'expired' | 'cancelled'
- `expires_at`: 24 jam dari created_at
- `borrowing_id`: Link ke borrowings setelah dikonfirmasi

### **return_codes**
- `code`: RTN-YYYYMMDD-XXX
- `status`: 'active' | 'used' | 'expired'
- `expires_at`: 24 jam dari created_at

---

## ✅ CHECKLIST IMPLEMENTASI

### Backend:
- [x] Disable `/borrow-online` endpoint
- [x] Add `/reservations` endpoint
- [x] Add `/cancel-reservation` endpoint
- [ ] Add migration untuk table `reservation_codes`
- [ ] Add migration untuk table `return_codes`

### Frontend:
- [ ] Update mobile app untuk gunakan reservasi
- [ ] Tambah halaman "Reservasi Saya"
- [ ] Tambah QR Code display
- [ ] Update petugas dashboard untuk scan kode
- [ ] Tambah halaman verify reservasi
- [ ] Tambah halaman verify pengembalian

### Testing:
- [ ] Test alur reservasi lengkap
- [ ] Test alur pengembalian dengan kode
- [ ] Test validasi denda
- [ ] Test expiry kode (24 jam)
- [ ] Test cancel reservasi

---

**Last Updated:** 2026-03-31
**Version:** 2.0
