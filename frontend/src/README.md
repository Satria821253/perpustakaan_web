# Ei-Book Frontend - Struktur Project

## 📁 Struktur Folder

```
src/
├── assets/           # Gambar, logo, dan file statis
├── components/       # Komponen React yang reusable
├── constants/        # Data konstanta & dummy data
├── hooks/            # Custom React hooks
├── layouts/          # Layout wrapper components
├── pages/            # Halaman utama aplikasi
├── routes/           # Route guards & proteksi
├── services/         # API services & endpoints
├── styles/           # File CSS global
└── utils/            # Helper functions & utilities
```

## 📂 Penjelasan Folder

### `/services`
Berisi API services dan endpoints:
- `api.js` - Konfigurasi API dan fungsi untuk fetch data

### `/assets`
Menyimpan file statis seperti logo, banner, dan gambar.

### `/components`
Komponen React yang dapat digunakan ulang:
- `Badge.jsx` - Komponen badge untuk status
- `Card.jsx` - Komponen card wrapper
- `DataTable.jsx` - Komponen tabel data
- `DashboardSidebar.jsx` - Sidebar dashboard
- `DashboardTopbar.jsx` - Topbar dashboard
- dll.

### `/constants`
Data konstanta dan dummy data:
- `dashboardData.js` - Data untuk dashboard (stats, logs, dll)

### `/hooks`
Custom React hooks:
- `useAuth.js` - Hook untuk autentikasi

### `/layouts`
Layout wrapper untuk halaman:
- `DashboardLayout.jsx` - Layout untuk halaman dashboard

### `/pages`
Halaman utama aplikasi:
- `LandingPage.jsx` - Halaman landing
- `Login.jsx` - Halaman login
- `DashboardAdmin.jsx` - Dashboard admin
- `ExtensionRequests.jsx` - Halaman request perpanjangan

### `/routes`
Route guards dan proteksi:
- `ProtectedRoute.jsx` - Component untuk proteksi route

### `/styles`
File CSS global:
- `dashboard.css` - Style untuk dashboard
- `modal.css` - Style untuk modal

### `/utils`
Helper functions:
- `formatters.js` - Fungsi format currency, date, dll

## 🚀 Cara Penggunaan

### Import API Services
```javascript
import { booksAPI } from "../services/api";
```

### Import Constants
```javascript
import { statsData, activityLogs } from "../constants/dashboardData";
```

### Import Utils
```javascript
import { formatCurrency, formatDate } from "../utils/formatters";
```

### Gunakan Layout
```javascript
import DashboardLayout from "../layouts/DashboardLayout";
```

### Proteksi Route
```javascript
import ProtectedRoute from "../routes/ProtectedRoute";

<ProtectedRoute allowedRoles={["admin"]}>
  <DashboardAdmin />
</ProtectedRoute>
```

## 📝 Naming Convention

- **Components**: PascalCase (e.g., `DashboardSidebar.jsx`)
- **Utils**: camelCase (e.g., `formatters.js`)
- **Constants**: camelCase (e.g., `dashboardData.js`)
- **Styles**: kebab-case (e.g., `dashboard.css`)

## ✅ Best Practices

1. **Pisahkan data dari component** - Gunakan folder `constants/`
2. **Buat helper functions** - Gunakan folder `utils/`
3. **Reusable components** - Simpan di folder `components/`
4. **Layout wrapper** - Gunakan folder `layouts/` untuk menghindari duplikasi
5. **Route protection** - Gunakan `ProtectedRoute` untuk keamanan
