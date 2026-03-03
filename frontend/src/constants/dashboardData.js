export const statsData = [
  { label: "Total Buku", value: "2.400", subtitle: "↑ 12 buku baru bulan ini", subtitleColor: "#16a34a" },
  { label: "Total Anggota", value: "850", subtitle: "↑ 8 anggota baru minggu ini", subtitleColor: "#16a34a" },
  { label: "Sedang Dipinjam", value: "120", subtitle: "Dari 38 judul berbeda" },
  { label: "Terlambat", value: "15", subtitle: "Rp 375.000 total denda aktif", subtitleColor: "#ef4444" }
];

export const staffData = [
  { nama: "Budi Wibowo", init: "BW", bg: "#eff6ff", color: "#2563eb", pinjam: 18, kembali: 12, denda: 3, input: 4 },
  { nama: "Sari Rahayu", init: "SR", bg: "#f0fdf4", color: "#16a34a", pinjam: 14, kembali: 9, denda: 2, input: 1 },
  { nama: "Andi Pratama", init: "AP", bg: "#fff7ed", color: "#d97706", pinjam: 9, kembali: 7, denda: 0, input: 2 }
];

export const activityLogs = [
  { type: "borrowing", actor: "Budi Wibowo", role: "Petugas", action: "Memproses peminjaman buku", target: "Rina Kartika", book: "Laskar Pelangi", time: "5m", color: "#16a34a" },
  { type: "return", actor: "Sari Rahayu", role: "Petugas", action: "Memproses pengembalian buku", target: "Ahmad Fauzi", book: "Bumi Manusia", time: "12m", color: "#16a34a" },
  { type: "payment", actor: "Rina Kartika", role: "Anggota", action: "Membayar denda via DANA", amount: "Rp 35.000", time: "25m", color: "#f59e0b" },
  { type: "book", actor: "Super Admin", role: "Admin", action: "Menambahkan buku baru", book: "Atomic Habits", qty: "5 eks", time: "1j", color: "#2563eb" },
  { type: "late", actor: "Sistem", role: "Auto", action: "Mendeteksi keterlambatan", count: "3 peminjaman", time: "2j", color: "#ef4444" }
];

export const transactionData = [
  { waktu: "19.10 · Hari ini", nama: "Rina Kartika", buku: "Laskar Pelangi", petugas: "Budi W.", status: "Dipinjam", variant: "info" },
  { waktu: "18.45 · Hari ini", nama: "Dewi Rahayu", buku: "Atomic Habits", petugas: "Sari R.", status: "Kembali", variant: "success" },
  { waktu: "17.30 · Hari ini", nama: "Ahmad Fauzi", buku: "Bumi Manusia", petugas: "Budi W.", status: "Terlambat", variant: "danger" },
  { waktu: "16.15 · Hari ini", nama: "Siti Nurhaya", buku: "Harry Potter", petugas: "Andi P.", status: "Perpanjang", variant: "warning" },
  { waktu: "15.00 · Hari ini", nama: "Budi Santoso", buku: "Filosofi Teras", petugas: "Sari R.", status: "Dipinjam", variant: "info" }
];
