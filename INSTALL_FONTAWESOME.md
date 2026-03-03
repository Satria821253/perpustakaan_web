# Instalasi Font Awesome

## Langkah-langkah:

1. **Stop dev server** (Ctrl+C di terminal)

2. Install packages:
```bash
cd frontend
npm install
```

3. **Hapus cache Vite & restart:**
```bash
rmdir /s /q node_modules\.vite
npm run dev
```

## Perubahan yang dilakukan:

✅ Mengganti `lucide-react` dengan Font Awesome
✅ Update file `PinjamOffline.jsx` dengan icon Font Awesome:
  - faArrowLeft (tombol kembali)
  - faSearch (icon pencarian)
  - faUsers (icon anggota)
  - faBook (icon buku)
  - faChevronRight (tombol lanjut)
  - faCheck (icon sukses)

## Icon yang digunakan:

- `faArrowLeft` - Tombol kembali
- `faSearch` - Input pencarian
- `faUsers` - Empty state anggota
- `faBook` - Empty state buku
- `faChevronRight` - Tombol navigasi
- `faCheck` - Indikator sukses & step selesai
