# 💰 CARA MENDAPATKAN KOIN - DOKUMENTASI LENGKAP

## 📊 RINGKASAN SEMUA SUMBER KOIN

| No | Aktivitas | Koin | Status | Endpoint/Trigger |
|----|-----------|------|--------|------------------|
| 1 | **Daftar Pertama Kali** | +100 koin | ✅ AKTIF | `POST /api/auth/register` |
| 2 | **Pinjam Buku (Konfirmasi Reservasi)** | +5 koin | ✅ AKTIF | `POST /api/borrowings/confirm-reservation` |
| 3 | **Kembalikan Buku Tepat Waktu** | +10 koin | ✅ AKTIF | `POST /api/borrowings/return-offline` & `process-return-code` |
| 4 | **Selesaikan Monthly Challenge** | Sesuai reward | ✅ AKTIF | Auto-tracked system |

---

## 1️⃣ DAFTAR PERTAMA KALI → +100 KOIN

### 📍 Lokasi Kode:
**File**: `backend/routes/auth.js`  
**Endpoint**: `POST /api/auth/register`  
**Line**: ~140

### 💻 Implementasi:
```javascript
// Insert ke tabel anggota dengan bonus 100 koin
await connection.query(
  "INSERT INTO anggota (user_id, nomor_anggota, no_telepon, koin, status) VALUES (?, ?, ?, 100, 'active')",
  [userId, nomorAnggota, no_telepon]
);
```

### 📝 Response:
```json
{
  "message": "Registrasi berhasil! Bonus 100 koin 🎉",
  "userId": 18,
  "nomorAnggota": "ANG-2024-0001"
}
```

### 🧪 Test:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@example.com",
    "password": "password123",
    "nama": "User Baru",
    "no_telepon": "081234567890"
  }'
```

### ✅ Verifikasi:
```sql
SELECT u.nama, a.koin, a.nomor_anggota, a.tanggal_daftar
FROM users u
JOIN anggota a ON u.id = a.user_id
WHERE u.email = 'newuser@example.com';
```

Expected: `koin = 100`

---

## 2️⃣ PINJAM BUKU (KONFIRMASI RESERVASI) → +5 KOIN

### 📍 Lokasi Kode:
**File**: `backend/routes/borrowings.js`  
**Endpoint**: `POST /api/borrowings/confirm-reservation`  
**Line**: ~1850

### 💻 Implementasi:
```javascript
// Tambah koin untuk peminjaman buku
const [koinSettings] = await connection.query(
  'SELECT setting_value FROM settings WHERE setting_key = "koin_pinjam_buku"'
);
const koin = parseInt(koinSettings[0]?.setting_value || 5);

await connection.query('UPDATE anggota SET koin = koin + ? WHERE user_id = ?', [koin, r.user_id]);
```

### 📝 Response:
```json
{
  "message": "Reservasi berhasil dikonfirmasi",
  "borrowing_id": 123,
  "book_judul": "Harry Potter",
  "tanggal_kembali": "14 hari dari sekarang",
  "koin_earned": 5
}
```

### 🧪 Test:

**Step 1: Anggota Reservasi Buku**
```bash
curl -X POST http://localhost:5000/api/borrowings/reserve-book \
  -H "Authorization: Bearer ANGGOTA_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"book_id": 1}'
```

Response:
```json
{
  "message": "Reservasi berhasil",
  "code": "BRW-20240331-123",
  "expires_at": "2024-04-01T10:00:00.000Z"
}
```

**Step 2: Petugas Konfirmasi Reservasi**
```bash
curl -X POST http://localhost:5000/api/borrowings/confirm-reservation \
  -H "Authorization: Bearer PETUGAS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"code": "BRW-20240331-123"}'
```

### ✅ Verifikasi:
```sql
SELECT a.koin, u.nama
FROM anggota a
JOIN users u ON a.user_id = u.id
WHERE u.id = 18;
```

Expected: Koin bertambah +5

---

## 3️⃣ KEMBALIKAN BUKU TEPAT WAKTU → +10 KOIN

### 📍 Lokasi Kode:
**File**: `backend/routes/borrowings.js`  
**Endpoint**: 
- `POST /api/borrowings/return-offline` (Line ~650)
- `POST /api/borrowings/process-return-code` (Line ~1450)

### 💻 Implementasi:
```javascript
// ✅ BONUS KOIN: Kembalikan tepat waktu
let koinEarned = 0;
if (daysLate === 0) {
  const [koinSettings] = await connection.query(
    'SELECT setting_value FROM settings WHERE setting_key = "koin_kembalikan_tepat_waktu"'
  );
  koinEarned = parseInt(koinSettings[0]?.setting_value || 10);
  
  await connection.query(
    'UPDATE anggota SET koin = koin + ? WHERE id = ?',
    [koinEarned, b.anggota_id]
  );

  // Insert timeline bonus koin
  await connection.query(
    'INSERT INTO borrowing_timeline (borrowing_id, activity, description) VALUES (?, "dikembalikan", ?)',
    [borrowing_id, `Bonus +${koinEarned} koin (kembalikan tepat waktu)`]
  );

  // Insert notifikasi
  await connection.query(
    'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, "info")',
    [user_id, 'Bonus Koin!', `Selamat! Anda mendapat +${koinEarned} koin karena mengembalikan buku tepat waktu.`]
  );
}
```

### 📝 Response:
```json
{
  "message": "Pengembalian berhasil",
  "denda": 0,
  "days_late": 0,
  "koin_earned": 10
}
```

### 🧪 Test:

**Metode 1: Return Offline (Petugas)**
```bash
curl -X POST http://localhost:5000/api/borrowings/return-offline \
  -H "Authorization: Bearer PETUGAS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "borrowing_id": 123,
    "kondisi_buku": "baik"
  }'
```

**Metode 2: Return dengan Kode RTN**
```bash
# Step 1: Anggota generate kode
curl -X POST http://localhost:5000/api/borrowings/generate-return-code \
  -H "Authorization: Bearer ANGGOTA_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"borrowing_id": 123}'

# Step 2: Petugas proses pengembalian
curl -X POST http://localhost:5000/api/borrowings/process-return-code \
  -H "Authorization: Bearer PETUGAS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "RTN-20240331-456",
    "kondisi_buku": "baik"
  }'
```

### ⚠️ KONDISI TIDAK DAPAT BONUS:
- Terlambat (daysLate > 0) → koin_earned = 0
- Ada denda → koin_earned = 0

### ✅ Verifikasi:
```sql
-- Cek koin bertambah
SELECT a.koin FROM anggota a WHERE a.id = 1;

-- Cek timeline
SELECT * FROM borrowing_timeline 
WHERE borrowing_id = 123 
  AND description LIKE '%Bonus%koin%';

-- Cek notifikasi
SELECT * FROM notifications 
WHERE user_id = 18 
  AND title = 'Bonus Koin!' 
ORDER BY created_at DESC LIMIT 1;
```

---

## 4️⃣ SELESAIKAN MONTHLY CHALLENGE → SESUAI REWARD

### 📍 Lokasi Kode:
**File**: `backend/routes/challenges.js`  
**Endpoint**: `GET /api/challenges`

### 💻 Cara Kerja:
1. Admin membuat challenge bulanan dengan target & reward
2. Sistem auto-track progress user saat pinjam buku
3. Saat target tercapai, user dapat reward koin

### 📝 Contoh Challenge:
```sql
SELECT * FROM monthly_challenges WHERE is_active = TRUE;
```

| ID | Title | Target | Reward Koin | Month | Year |
|----|-------|--------|-------------|-------|------|
| 1 | Pembaca Rajin | 5 buku | 50 koin | 3 | 2024 |
| 2 | Pembaca Aktif | 3 buku | 20 koin | 3 | 2024 |

### 🧪 Test:
```bash
# Cek challenge aktif
curl -X GET http://localhost:5000/api/challenges \
  -H "Authorization: Bearer ANGGOTA_TOKEN"
```

Response:
```json
{
  "challenges": [
    {
      "id": 1,
      "title": "Pembaca Rajin",
      "description": "Baca 5 buku dalam sebulan",
      "target_books": 5,
      "reward_koin": 50,
      "user_progress": 3,
      "is_completed": false
    }
  ]
}
```

### ✅ Verifikasi Progress:
```sql
SELECT 
  u.nama,
  c.title as challenge,
  p.books_read,
  c.target_books,
  p.is_completed,
  c.reward_koin
FROM user_challenge_progress p
JOIN users u ON p.user_id = u.id
JOIN monthly_challenges c ON p.challenge_id = c.id
WHERE u.id = 18;
```

---

## 📊 QUERY MONITORING KOIN

### 1. Cek Total Koin User
```sql
SELECT 
  u.nama,
  u.email,
  a.koin as saldo_koin,
  a.nomor_anggota,
  a.tanggal_daftar
FROM users u
JOIN anggota a ON u.id = a.user_id
WHERE u.id = 18;
```

### 2. Cek Riwayat Perolehan Koin Hari Ini
```sql
-- Dari pengembalian tepat waktu
SELECT 
  u.nama,
  b.id as borrowing_id,
  bt.description,
  bt.created_at
FROM borrowing_timeline bt
JOIN borrowings b ON bt.borrowing_id = b.id
JOIN anggota a ON b.anggota_id = a.id
JOIN users u ON a.user_id = u.id
WHERE bt.description LIKE '%Bonus%koin%'
  AND DATE(bt.created_at) = CURDATE();
```

### 3. Cek User dengan Koin Terbanyak
```sql
SELECT 
  u.nama,
  u.email,
  a.koin,
  a.nomor_anggota
FROM users u
JOIN anggota a ON u.id = a.user_id
WHERE u.role = 'anggota'
ORDER BY a.koin DESC
LIMIT 10;
```

### 4. Cek Total Koin yang Diberikan Sistem
```sql
-- Total koin dari registrasi (100 koin per user)
SELECT COUNT(*) * 100 as total_koin_registrasi
FROM anggota;

-- Total koin dari pengembalian tepat waktu
SELECT COUNT(*) * 10 as total_koin_pengembalian
FROM borrowing_timeline
WHERE description LIKE '%Bonus%koin%';
```

---

## 🔧 SETTINGS KOIN (Admin bisa ubah)

```sql
SELECT * FROM settings WHERE setting_key LIKE 'koin_%';
```

| Setting Key | Default | Deskripsi |
|-------------|---------|-----------|
| `koin_pinjam_buku` | 5 | Koin untuk pinjam buku |
| `koin_kembalikan_tepat_waktu` | 10 | Bonus kembalikan tepat waktu |
| `koin_daftar_pertama` | 100 | Bonus daftar pertama kali (hardcoded) |
| `koin_review_buku` | 5 | Deprecated - review tidak dapat koin |
| `koin_baca_buku` | 2 | Belum implementasi |

### Cara Ubah Setting:
```sql
-- Ubah bonus kembalikan tepat waktu jadi 15 koin
UPDATE settings 
SET setting_value = '15' 
WHERE setting_key = 'koin_kembalikan_tepat_waktu';

-- Ubah bonus pinjam buku jadi 10 koin
UPDATE settings 
SET setting_value = '10' 
WHERE setting_key = 'koin_pinjam_buku';
```

---

## 💸 KEGUNAAN KOIN

### 1. Bayar Denda Keterlambatan
```bash
curl -X POST http://localhost:5000/api/borrowings/pay-fine-before-return \
  -H "Authorization: Bearer ANGGOTA_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "borrowing_id": 123,
    "payment_method": "koin"
  }'
```

### 2. Bayar Denda di Perpustakaan
```bash
curl -X POST http://localhost:5000/api/borrowings/process-return-code \
  -H "Authorization: Bearer PETUGAS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "RTN-20240331-456",
    "payment_method": "koin"
  }'
```

---

## 📈 SIMULASI PEROLEHAN KOIN

### Skenario: User Aktif 1 Bulan

| Aktivitas | Koin | Keterangan |
|-----------|------|------------|
| Daftar pertama kali | +100 | Sekali saat registrasi |
| Pinjam 10 buku | +50 | 10 × 5 koin |
| Kembalikan 8 buku tepat waktu | +80 | 8 × 10 koin |
| Kembalikan 2 buku terlambat | 0 | Tidak dapat bonus |
| Selesaikan challenge (5 buku) | +50 | Reward challenge |
| **TOTAL** | **280 koin** | Dalam 1 bulan |

### Penggunaan Koin:
| Aktivitas | Koin | Keterangan |
|-----------|------|------------|
| Bayar denda 3 hari terlambat | -3000 | 3 × Rp 1000 (jika 1 koin = Rp 1) |
| **Sisa** | **-2720** | Koin tidak cukup, harus bayar cash |

**Note**: Koin lebih cocok untuk denda kecil (1-2 hari terlambat)

---

## ✅ CHECKLIST IMPLEMENTASI

- [x] Bonus 100 koin saat registrasi
- [x] Bonus 5 koin saat pinjam buku
- [x] Bonus 10 koin kembalikan tepat waktu
- [x] Challenge system dengan reward koin
- [x] Bayar denda pakai koin
- [x] Notifikasi saat dapat koin
- [x] Timeline tracking koin
- [x] Settings dinamis untuk admin

---

## 🐛 TROUBLESHOOTING

### Koin tidak bertambah saat registrasi?
```sql
-- Cek apakah data masuk ke tabel anggota
SELECT * FROM anggota WHERE user_id = 18;
```

### Koin tidak bertambah saat pinjam buku?
```sql
-- Cek setting
SELECT * FROM settings WHERE setting_key = 'koin_pinjam_buku';

-- Cek apakah pakai endpoint confirm-reservation (bukan borrow-offline)
```

### Koin tidak bertambah saat kembalikan tepat waktu?
```sql
-- Cek apakah benar-benar tepat waktu
SELECT 
  id,
  tanggal_kembali,
  tanggal_dikembalikan,
  DATEDIFF(tanggal_dikembalikan, tanggal_kembali) as days_late,
  denda
FROM borrowings 
WHERE id = 123;

-- Jika days_late > 0, tidak dapat bonus
```

---

## 📞 SUPPORT

Jika ada pertanyaan atau bug, hubungi:
- Email: admin@eibook.com
- GitHub Issues: [Link Repository]
