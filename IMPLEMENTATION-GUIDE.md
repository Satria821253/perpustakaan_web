# 🚀 IMPLEMENTASI PEMISAHAN ONLINE & OFFLINE

## 📋 OVERVIEW

Sistem peminjaman dan pengembalian telah dipisahkan menjadi 2 alur:

### **OFFLINE** 
Transaksi langsung di perpustakaan tanpa kode

### **ONLINE** 
Reservasi via mobile → Generate kode → Ambil di perpustakaan

---

## ✅ YANG SUDAH DILAKUKAN

### Backend:
- ✅ Disable endpoint `/borrow-online` (redirect ke reservasi)
- ✅ Tambah endpoint `/reservations` (list reservasi)
- ✅ Tambah endpoint `/cancel-reservation` (cancel reservasi)
- ✅ Endpoint reservasi sudah ada: `/reserve-book`
- ✅ Endpoint verify reservasi: `/verify-reservation`
- ✅ Endpoint konfirmasi reservasi: `/confirm-reservation`
- ✅ Endpoint generate return code: `/generate-return-code`
- ✅ Endpoint verify return code: `/verify-return-code`
- ✅ Endpoint return with code: `/return-with-code`
- ✅ Endpoint bayar denda: `/pay-fine-before-return`

### Database:
- ✅ Migration file created: `migration_reservation_return_codes.sql`
- ✅ Table `reservation_codes` (kode reservasi)
- ✅ Table `return_codes` (kode pengembalian)
- ✅ Table `payment_transactions` (transaksi pembayaran)
- ✅ Views untuk reporting
- ✅ Stored procedures untuk cleanup

### Documentation:
- ✅ API Flow documentation: `API-BORROWING-FLOW.md`
- ✅ Complete endpoint documentation
- ✅ Mobile app flow recommendation

---

## 🔧 LANGKAH IMPLEMENTASI

### **1. Jalankan Migration Database**

```bash
# Masuk ke MySQL
mysql -u root -p ei_book

# Jalankan migration
source backend/database/migration_reservation_return_codes.sql

# Atau via command line
mysql -u root -p ei_book < backend/database/migration_reservation_return_codes.sql
```

**Verify migration:**
```sql
SHOW TABLES LIKE '%codes%';
-- Harus muncul: reservation_codes, return_codes

DESCRIBE reservation_codes;
DESCRIBE return_codes;
DESCRIBE payment_transactions;
```

---

### **2. Test Backend Endpoints**

#### **Test Reservasi:**

```bash
# 1. Reservasi buku (Anggota)
curl -X POST http://localhost:5000/api/borrowings/reserve-book \
  -H "Authorization: Bearer {token_anggota}" \
  -H "Content-Type: application/json" \
  -d '{"book_id": 1}'

# Response: { "code": "BRW-20260331-123", ... }

# 2. Lihat reservasi
curl -X GET http://localhost:5000/api/borrowings/reservations?status=active \
  -H "Authorization: Bearer {token_anggota}"

# 3. Verify kode (Petugas)
curl -X POST http://localhost:5000/api/borrowings/verify-reservation \
  -H "Authorization: Bearer {token_petugas}" \
  -H "Content-Type: application/json" \
  -d '{"code": "BRW-20260331-123"}'

# 4. Konfirmasi reservasi (Petugas)
curl -X POST http://localhost:5000/api/borrowings/confirm-reservation \
  -H "Authorization: Bearer {token_petugas}" \
  -H "Content-Type: application/json" \
  -d '{"code": "BRW-20260331-123"}'
```

#### **Test Pengembalian:**

```bash
# 1. Generate kode pengembalian (Anggota)
curl -X POST http://localhost:5000/api/borrowings/generate-return-code \
  -H "Authorization: Bearer {token_anggota}" \
  -H "Content-Type: application/json" \
  -d '{"borrowing_id": 1}'

# Response: { "code": "RTN-20260331-456", ... }

# 2. Verify kode (Petugas)
curl -X POST http://localhost:5000/api/borrowings/verify-return-code \
  -H "Authorization: Bearer {token_petugas}" \
  -H "Content-Type: application/json" \
  -d '{"code": "RTN-20260331-456"}'

# 3. Konfirmasi pengembalian (Petugas)
curl -X POST http://localhost:5000/api/borrowings/return-with-code \
  -H "Authorization: Bearer {token_petugas}" \
  -H "Content-Type: application/json" \
  -d '{"code": "RTN-20260331-456", "kondisi_buku": "baik"}'
```

---

### **3. Update Frontend (TODO)**

#### **Mobile App (Anggota):**

**A. Halaman Peminjaman:**
```jsx
// pages/BorrowBook.jsx
const handleReserve = async (bookId) => {
  const response = await fetch('/api/borrowings/reserve-book', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ book_id: bookId })
  });
  
  const data = await response.json();
  
  // Tampilkan kode reservasi
  showReservationCode(data.code, data.expires_at);
};
```

**B. Halaman Reservasi Saya:**
```jsx
// pages/MyReservations.jsx
const fetchReservations = async () => {
  const response = await fetch('/api/borrowings/reservations?status=active', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  const data = await response.json();
  setReservations(data.reservations);
};

// Tampilkan QR Code untuk setiap reservasi
<QRCode value={reservation.code} />
```

**C. Halaman Pengembalian:**
```jsx
// pages/ReturnBook.jsx
const handleGenerateReturnCode = async (borrowingId) => {
  // Cek denda dulu
  const borrowing = await fetchBorrowingDetail(borrowingId);
  
  if (borrowing.estimasi_denda > 0 && !borrowing.denda_dibayar) {
    // Tampilkan modal bayar denda
    showPayFineModal(borrowing);
  } else {
    // Generate kode
    const response = await fetch('/api/borrowings/generate-return-code', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ borrowing_id: borrowingId })
    });
    
    const data = await response.json();
    showReturnCode(data.code, data.expires_at);
  }
};
```

#### **Petugas Dashboard:**

**A. Halaman Scan Kode:**
```jsx
// pages/ScanCode.jsx
const handleScanCode = async (code) => {
  // Detect code type
  const isReservation = code.startsWith('BRW-');
  const isReturn = code.startsWith('RTN-');
  
  if (isReservation) {
    // Verify reservasi
    const response = await fetch('/api/borrowings/verify-reservation', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ code })
    });
    
    const data = await response.json();
    showReservationDetail(data.reservation);
  } else if (isReturn) {
    // Verify pengembalian
    const response = await fetch('/api/borrowings/verify-return-code', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ code })
    });
    
    const data = await response.json();
    showReturnDetail(data.borrowing);
  }
};

const handleConfirmReservation = async (code) => {
  await fetch('/api/borrowings/confirm-reservation', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ code })
  });
  
  showSuccess('Reservasi berhasil dikonfirmasi');
};

const handleConfirmReturn = async (code, kondisiBuku) => {
  await fetch('/api/borrowings/return-with-code', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ code, kondisi_buku: kondisiBuku })
  });
  
  showSuccess('Pengembalian berhasil');
};
```

---

### **4. Setup Cron Job (Optional)**

Untuk auto-expire kode yang sudah lewat 24 jam:

```bash
# Edit crontab
crontab -e

# Tambahkan (jalankan setiap 1 jam)
0 * * * * mysql -u root -p{password} ei_book -e "CALL cleanup_expired_codes();"
```

Atau gunakan Node.js scheduler:

```javascript
// backend/scheduler.js
const cron = require('node-cron');
const db = require('./config/database');

// Jalankan setiap 1 jam
cron.schedule('0 * * * *', async () => {
  try {
    await db.query('CALL cleanup_expired_codes()');
    console.log('Expired codes cleaned up');
  } catch (error) {
    console.error('Cleanup error:', error);
  }
});
```

---

## 📊 MONITORING & REPORTING

### **Query untuk Monitoring:**

```sql
-- Reservasi aktif
SELECT * FROM v_active_reservations;

-- Stats peminjaman online vs offline
SELECT * FROM v_borrowing_stats;

-- Reservasi yang akan expire dalam 2 jam
SELECT * FROM reservation_codes 
WHERE status = 'active' 
AND expires_at BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 2 HOUR);

-- Return codes yang belum digunakan
SELECT * FROM return_codes 
WHERE status = 'active' 
ORDER BY created_at DESC;
```

---

## 🐛 TROUBLESHOOTING

### **Problem: Kode tidak bisa di-verify**

**Solution:**
```sql
-- Cek status kode
SELECT * FROM reservation_codes WHERE code = 'BRW-XXX';
SELECT * FROM return_codes WHERE code = 'RTN-XXX';

-- Cek apakah expired
SELECT *, 
  CASE 
    WHEN expires_at < NOW() THEN 'EXPIRED'
    ELSE 'ACTIVE'
  END as actual_status
FROM reservation_codes 
WHERE code = 'BRW-XXX';
```

### **Problem: Reservasi tidak bisa dikonfirmasi**

**Solution:**
```sql
-- Cek stok buku
SELECT id, judul, stok FROM books WHERE id = {book_id};

-- Cek status anggota
SELECT a.*, u.nama 
FROM anggota a 
JOIN users u ON a.user_id = u.id 
WHERE u.id = {user_id};

-- Cek peminjaman aktif
SELECT COUNT(*) as total 
FROM borrowings b
JOIN anggota a ON b.anggota_id = a.id
WHERE a.user_id = {user_id} AND b.status = 'dipinjam';
```

### **Problem: Generate return code error (ada denda)**

**Solution:**
```sql
-- Cek denda
SELECT 
  b.*,
  DATEDIFF(CURDATE(), b.tanggal_kembali) as days_late,
  DATEDIFF(CURDATE(), b.tanggal_kembali) * 5000 as estimasi_denda
FROM borrowings b
WHERE b.id = {borrowing_id};

-- Bayar denda dulu via endpoint /pay-fine-before-return
```

---

## 📈 METRICS TO TRACK

1. **Conversion Rate:** Reservasi → Konfirmasi
2. **Expiry Rate:** Berapa % reservasi yang expire
3. **Average Time:** Waktu dari reservasi sampai konfirmasi
4. **Return Code Usage:** Berapa % yang pakai kode vs offline
5. **Fine Payment:** Metode pembayaran denda yang paling banyak digunakan

---

## 🎯 NEXT STEPS

### **Phase 1: Core Implementation** (Current)
- [x] Backend API
- [x] Database migration
- [x] Documentation
- [ ] Frontend mobile app
- [ ] Frontend petugas dashboard

### **Phase 2: Enhancement**
- [ ] QR Code scanner integration
- [ ] Push notification saat kode akan expire
- [ ] Payment gateway integration (DANA, GoPay, dll)
- [ ] Auto-reminder untuk pengembalian
- [ ] Analytics dashboard

### **Phase 3: Advanced Features**
- [ ] Booking slot waktu pengambilan
- [ ] Pickup location selection
- [ ] Digital library card
- [ ] Gamification (badges, achievements)

---

## 📞 SUPPORT

Jika ada pertanyaan atau issue:
1. Cek dokumentasi: `API-BORROWING-FLOW.md`
2. Cek migration file: `migration_reservation_return_codes.sql`
3. Test endpoints dengan Postman/curl
4. Check database logs

---

**Last Updated:** 2026-03-31  
**Version:** 2.0  
**Status:** ✅ Backend Ready | ⏳ Frontend Pending
