# Ei-Book Backend - Setup Database

## 1. Buat Database
Jalankan file `database/schema.sql` di MySQL:

```bash
mysql -u root -p < database/schema.sql
```

Atau import manual via phpMyAdmin/MySQL Workbench

## 2. Jalankan Migration
Seperti Laravel migrate:
```bash
npm run migrate
```

## 3. Generate Password Hash
```bash
node scripts/hashPassword.js
```

Copy hash yang dihasilkan, lalu update di `schema.sql` untuk admin & petugas

## 3. Default Login

**Admin:**
- Email: admin@eibook.com
- Password: admin123

**Petugas:**
- Email: petugas@eibook.com
- Password: admin123

## 4. API Documentation

### Swagger UI
Akses dokumentasi API lengkap di:
```
http://localhost:5000/api-docs
```

**Endpoint tersedia:**
- Mobile - Auth (Register, Login Anggota)
- Mobile - Profile (Get, Update, Upload Photo)
- Web - Auth (Login Admin & Petugas)

## 5. API Endpoints

### Auth
- `POST /api/auth/register` - Register anggota baru
- `POST /api/auth/login` - Login semua role
- `GET /api/auth/me` - Get user profile (butuh token)

### Books
- `GET /api/books` - Get semua buku
