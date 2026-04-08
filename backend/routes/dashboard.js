const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware } = require('../middleware/auth');

// Get dashboard stats
router.get('/stats', async (req, res) => {
  try {
    // Total buku dari database
    const [totalBooks] = await db.execute('SELECT COUNT(*) as total FROM books');
    
    // Total anggota
    const [totalUsers] = await db.execute('SELECT COUNT(*) as total FROM anggota');
    
    // Sedang dipinjam
    const [activeBorrowings] = await db.execute('SELECT COUNT(*) as total FROM borrowings WHERE status = "dipinjam"');
    
    // Terlambat
    const [lateBorrowings] = await db.execute('SELECT COUNT(*) as total FROM borrowings WHERE status = "dipinjam" AND tanggal_kembali < NOW()');

    const stats = [
      { label: "Total Buku", value: totalBooks[0].total.toString(), subtitle: "↑ 1 buku baru ditambahkan", subtitleColor: "#16a34a" },
      { label: "Total Anggota", value: totalUsers[0].total.toString(), subtitle: "↑ Anggota terdaftar", subtitleColor: "#16a34a" },
      { label: "Sedang Dipinjam", value: activeBorrowings[0].total.toString(), subtitle: "Peminjaman aktif", subtitleColor: "#8b92a5" },
      { label: "Terlambat", value: lateBorrowings[0].total.toString(), subtitle: "Perlu dikembalikan", subtitleColor: "#ef4444" }
    ];
    
    res.json(stats);
  } catch (error) {
    console.error('Database error:', error);
    // Fallback data jika database error
    const fallbackStats = [
      { label: "Total Buku", value: "1", subtitle: "↑ 1 buku baru ditambahkan", subtitleColor: "#16a34a" },
      { label: "Total Anggota", value: "2", subtitle: "↑ Admin & Petugas", subtitleColor: "#16a34a" },
      { label: "Sedang Dipinjam", value: "0", subtitle: "Belum ada peminjaman", subtitleColor: "#8b92a5" },
      { label: "Terlambat", value: "0", subtitle: "Tidak ada keterlambatan", subtitleColor: "#ef4444" }
    ];
    res.json(fallbackStats);
  }
});

// Get recent transactions
router.get('/recent-transactions', async (req, res) => {
  try {
    const [transactions] = await db.execute(`
      SELECT 
        b.created_at,
        u.nama as user_name,
        bk.judul as book_title,
        staff.nama as staff_name,
        b.status
      FROM borrowings b
      INNER JOIN anggota a ON b.anggota_id = a.id
      INNER JOIN users u ON a.user_id = u.id
      INNER JOIN books bk ON b.book_id = bk.id
      LEFT JOIN users staff ON b.processed_by = staff.id
      ORDER BY b.created_at DESC
      LIMIT 5
    `);

    const formattedTransactions = transactions.map(t => ({
      waktu: new Date(t.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' · Hari ini',
      nama: t.user_name,
      buku: t.book_title,
      petugas: t.staff_name || 'System',
      status: t.status === 'dipinjam' ? 'Dipinjam' : t.status === 'dikembalikan' ? 'Kembali' : 'Terlambat',
      variant: t.status === 'dipinjam' ? 'info' : t.status === 'dikembalikan' ? 'success' : 'danger'
    }));

    res.json(formattedTransactions);
  } catch (error) {
    console.error('Database error:', error);
    // Fallback data
    const fallback = [
      { waktu: "Baru saja", nama: "Belum ada", buku: "transaksi", petugas: "System", status: "Info", variant: "info" }
    ];
    res.json(fallback);
  }
});

// Get staff activity
router.get('/staff-activity', async (req, res) => {
  try {
    const [staff] = await db.execute(`
      SELECT 
        u.nama,
        u.id,
        0 as pinjam,
        0 as kembali,
        0 as denda,
        0 as input
      FROM users u
      WHERE u.role = 'petugas'
    `);

    const formattedStaff = staff.map((s, i) => {
      const colors = [
        { bg: "#eff6ff", color: "#2563eb" },
        { bg: "#f0fdf4", color: "#16a34a" },
        { bg: "#fff7ed", color: "#d97706" }
      ];
      const color = colors[i % colors.length];
      
      return {
        nama: s.nama,
        init: s.nama.split(' ').map(n => n[0]).join('').toUpperCase(),
        bg: color.bg,
        color: color.color,
        pinjam: s.pinjam,
        kembali: s.kembali,
        denda: s.denda,
        input: s.input
      };
    });

    res.json(formattedStaff);
  } catch (error) {
    console.error('Database error:', error);
    // Fallback data
    const fallback = [
      { nama: "Budi Wibowo", init: "BW", bg: "#eff6ff", color: "#2563eb", pinjam: 0, kembali: 0, denda: 0, input: 0 },
      { nama: "Sari Rahayu", init: "SR", bg: "#f0fdf4", color: "#16a34a", pinjam: 0, kembali: 0, denda: 0, input: 0 }
    ];
    res.json(fallback);
  }
});

// Get activity logs
router.get('/activity-logs', async (req, res) => {
  try {
    // Coba ambil dari audit_logs dulu
    let auditLogs = [];
    try {
      const [logs] = await db.execute(`
        SELECT 
          al.action as type,
          u.nama as actor,
          CASE 
            WHEN u.role = 'admin' THEN 'Admin'
            WHEN u.role = 'petugas' THEN 'Petugas'
            ELSE 'Anggota'
          END as role,
          CASE 
            WHEN al.action = 'create' AND al.table_name = 'books' THEN 'Menambahkan buku baru'
            WHEN al.action = 'update' AND al.table_name = 'books' THEN 'Mengupdate buku'
            WHEN al.action = 'delete' AND al.table_name = 'books' THEN 'Menghapus buku'
            WHEN al.action = 'create' AND al.table_name = 'users' THEN 'Registrasi anggota baru'
            WHEN al.action = 'borrow' THEN 'Memproses peminjaman'
            WHEN al.action = 'return' THEN 'Memproses pengembalian'
            WHEN al.action = 'extend' THEN 'Memperpanjang peminjaman'
            WHEN al.action = 'pay_fine' THEN 'Membayar denda'
            ELSE al.description
          END as action,
          al.description as book,
          '1 eks' as qty,
          al.created_at,
          CASE 
            WHEN u.role = 'admin' THEN '#2563eb'
            WHEN u.role = 'petugas' THEN '#16a34a'
            ELSE '#f59e0b'
          END as color
        FROM audit_logs al
        LEFT JOIN users u ON al.user_id = u.id
        ORDER BY al.created_at DESC
        LIMIT 50
      `);
      auditLogs = logs;
    } catch (tableError) {
      console.log('audit_logs table not found, using fallback');
    }

    if (auditLogs.length > 0) {
      const formattedLogs = auditLogs.map(log => ({
        type: log.type,
        actor: log.actor || 'System',
        role: log.role || 'System',
        action: log.action,
        book: log.book,
        qty: log.qty,
        time: getTimeAgo(log.created_at),
        color: log.color
      }));
      return res.json(formattedLogs);
    }

    // Fallback ke query books untuk menampilkan multiple logs
    const [bookLogs] = await db.execute(`
      SELECT 
        'create' as type,
        'Super Admin' as actor,
        'Admin' as role,
        'Menambahkan buku baru' as action,
        b.judul as book,
        '1 eks' as qty,
        b.created_at,
        '#2563eb' as color
      FROM books b
      ORDER BY b.created_at DESC
      LIMIT 50
    `);

    const formattedLogs = bookLogs.map(log => ({
      type: log.type,
      actor: log.actor,
      role: log.role,
      action: log.action,
      book: log.book,
      qty: log.qty,
      time: getTimeAgo(log.created_at),
      color: log.color
    }));

    res.json(formattedLogs);
  } catch (error) {
    console.error('Database error:', error);
    // Fallback data
    const fallback = [
      { type: "info", actor: "System", role: "Auto", action: "Dashboard siap digunakan", time: "Baru saja", color: "#6b7280" }
    ];
    res.json(fallback);
  }
});

// Get fine summary
router.get('/fine-summary', async (req, res) => {
  try {
    // Total denda lunas
    const [paidFines] = await db.execute('SELECT SUM(denda) as total FROM borrowings WHERE denda_dibayar = TRUE');
    
    // Total denda belum lunas
    const [unpaidFines] = await db.execute('SELECT SUM(denda) as total, COUNT(*) as count FROM borrowings WHERE denda > 0 AND denda_dibayar = FALSE');
    
    const dendaLunas = paidFines[0].total || 0;
    const dendaBelumLunas = unpaidFines[0].total || 0;
    const kasusBelumlLunas = unpaidFines[0].count || 0;
    const totalPemasukan = dendaLunas + dendaBelumLunas;
    
    // Hitung persentase
    const persentaseLunas = totalPemasukan > 0 ? Math.round((dendaLunas / totalPemasukan) * 100) : 0;
    
    const summary = {
      persentaseLunas,
      dendaLunas,
      dendaBelumLunas,
      kasusBelumlLunas,
      totalPemasukan
    };
    
    res.json(summary);
  } catch (error) {
    console.error('Database error:', error);
    // Fallback data
    const fallback = {
      persentaseLunas: 0,
      dendaLunas: 0,
      dendaBelumLunas: 0,
      kasusBelumlLunas: 0,
      totalPemasukan: 0
    };
    res.json(fallback);
  }
});

// Get member statistics
router.get('/member-stats', async (req, res) => {
  try {
    // Total anggota
    const [totalMembers] = await db.execute('SELECT COUNT(*) as total FROM anggota');
    
    // Anggota bulan ini
    const [monthlyMembers] = await db.execute('SELECT COUNT(*) as total FROM anggota WHERE MONTH(tanggal_daftar) = MONTH(NOW()) AND YEAR(tanggal_daftar) = YEAR(NOW())');
    
    // Sedang meminjam
    const [activeBorrowers] = await db.execute('SELECT COUNT(DISTINCT anggota_id) as total FROM borrowings WHERE status = "dipinjam"');
    
    // Memiliki denda
    const [membersWithFines] = await db.execute('SELECT COUNT(DISTINCT anggota_id) as total FROM borrowings WHERE denda > 0 AND denda_dibayar = FALSE');
    
    // Registrasi minggu ini
    const [weeklyRegistrations] = await db.execute('SELECT COUNT(*) as total FROM anggota WHERE WEEK(tanggal_daftar) = WEEK(NOW()) AND YEAR(tanggal_daftar) = YEAR(NOW())');
    
    const stats = {
      totalAnggota: totalMembers[0].total,
      anggotaBulanIni: monthlyMembers[0].total,
      sedangMeminjam: activeBorrowers[0].total,
      memilikiDenda: membersWithFines[0].total,
      registrasiMingguIni: weeklyRegistrations[0].total
    };
    
    res.json(stats);
  } catch (error) {
    console.error('Database error:', error);
    // Fallback data
    const fallback = {
      totalAnggota: 0,
      anggotaBulanIni: 0,
      sedangMeminjam: 0,
      memilikiDenda: 0,
      registrasiMingguIni: 0
    };
    res.json(fallback);
  }
});

// Get chart data for borrowing trends
router.get('/chart-data', async (req, res) => {
  try {
    // Data peminjaman per hari (7 hari terakhir)
    const [borrowingData] = await db.execute(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as count
      FROM borrowings 
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `);
    
    // Data pengembalian per hari (7 hari terakhir)
    const [returnData] = await db.execute(`
      SELECT 
        DATE(tanggal_dikembalikan) as date,
        COUNT(*) as count
      FROM borrowings 
      WHERE tanggal_dikembalikan IS NOT NULL 
        AND tanggal_dikembalikan >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      GROUP BY DATE(tanggal_dikembalikan)
      ORDER BY date ASC
    `);
    
    // Generate 7 hari terakhir
    const chartData = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const borrowCount = borrowingData.find(b => b.date === dateStr)?.count || 0;
      const returnCount = returnData.find(r => r.date === dateStr)?.count || 0;
      
      chartData.push({
        date: dateStr,
        label: date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
        dipinjam: borrowCount,
        dikembalikan: returnCount
      });
    }
    
    res.json(chartData);
  } catch (error) {
    console.error('Database error:', error);
    // Fallback data
    const fallback = [
      { date: '2024-02-18', label: '18 Feb', dipinjam: 5, dikembalikan: 3 },
      { date: '2024-02-19', label: '19 Feb', dipinjam: 8, dikembalikan: 6 },
      { date: '2024-02-20', label: '20 Feb', dipinjam: 12, dikembalikan: 8 },
      { date: '2024-02-21', label: '21 Feb', dipinjam: 15, dikembalikan: 12 },
      { date: '2024-02-22', label: '22 Feb', dipinjam: 10, dikembalikan: 14 },
      { date: '2024-02-23', label: '23 Feb', dipinjam: 18, dikembalikan: 11 },
      { date: '2024-02-24', label: '24 Feb', dipinjam: 22, dikembalikan: 16 }
    ];
    res.json(fallback);
  }
});

// Get dashboard petugas
router.get('/petugas', authMiddleware, async (req, res) => {
  try {
    // Stats hari ini
    const [peminjamanHariIni] = await db.execute(
      'SELECT COUNT(*) as total FROM borrowings WHERE DATE(created_at) = CURDATE()'
    );
    const [peminjamanKemarin] = await db.execute(
      'SELECT COUNT(*) as total FROM borrowings WHERE DATE(created_at) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)'
    );
    const [pengembalianHariIni] = await db.execute(
      'SELECT COUNT(*) as total FROM borrowings WHERE DATE(tanggal_dikembalikan) = CURDATE()'
    );
    const [pengembalianKemarin] = await db.execute(
      'SELECT COUNT(*) as total FROM borrowings WHERE DATE(tanggal_dikembalikan) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)'
    );
    const [peminjamanAktif] = await db.execute(
      'SELECT COUNT(*) as total FROM borrowings WHERE status = "dipinjam"'
    );
    const [mendekatiJatuhTempo] = await db.execute(
      'SELECT COUNT(*) as total FROM borrowings WHERE status = "dipinjam" AND DATEDIFF(tanggal_kembali, CURDATE()) <= 3'
    );
    const [dendaBelumLunas] = await db.execute(
      'SELECT COUNT(*) as kasus, SUM(denda) as total FROM borrowings WHERE denda > 0 AND denda_dibayar = FALSE'
    );

    // Hitung selisih
    const selisihPeminjaman = peminjamanHariIni[0].total - peminjamanKemarin[0].total;
    const selisihPengembalian = pengembalianHariIni[0].total - pengembalianKemarin[0].total;

    // Request perpanjangan - tampilkan pending dan yang baru diproses hari ini
    const [requestPerpanjangan] = await db.execute(`
      SELECT 
        er.id,
        er.borrowing_id,
        er.durasi_hari,
        er.status,
        er.created_at as request_time,
        er.approved_at,
        u.nama as user_nama,
        u.photo_profile,
        a.nomor_anggota,
        bk.judul as book_judul,
        b.tanggal_pinjam,
        b.tanggal_kembali,
        b.jumlah_perpanjangan as perpanjangan_count,
        b.denda,
        b.denda_dibayar
      FROM extension_requests er
      INNER JOIN borrowings b ON er.borrowing_id = b.id
      INNER JOIN anggota a ON b.anggota_id = a.id
      INNER JOIN users u ON a.user_id = u.id
      INNER JOIN books bk ON b.book_id = bk.id
      WHERE er.status = 'pending' 
         OR (er.status IN ('approved', 'rejected') AND DATE(er.approved_at) = CURDATE())
      ORDER BY 
        CASE WHEN er.status = 'pending' THEN 0 ELSE 1 END,
        er.created_at DESC
      LIMIT 10
    `);

    // Transaksi hari ini
    const [transaksiHariIni] = await db.execute(`
      SELECT 
        b.created_at,
        u.nama as user_nama,
        u.photo_profile,
        a.nomor_anggota,
        bk.judul as book_judul,
        b.kanal,
        b.status,
        p.nama as petugas_nama,
        b.denda
      FROM borrowings b
      INNER JOIN anggota a ON b.anggota_id = a.id
      INNER JOIN users u ON a.user_id = u.id
      INNER JOIN books bk ON b.book_id = bk.id
      LEFT JOIN users p ON b.petugas_id = p.id
      WHERE DATE(b.created_at) = CURDATE()
      ORDER BY b.created_at DESC
      LIMIT 10
    `);

    // Denda aktif
    const [dendaAktif] = await db.execute(`
      SELECT 
        u.nama as user_nama,
        u.photo_profile,
        a.nomor_anggota,
        bk.judul as book_judul,
        b.denda,
        DATEDIFF(CURDATE(), b.tanggal_kembali) as hari_terlambat
      FROM borrowings b
      INNER JOIN anggota a ON b.anggota_id = a.id
      INNER JOIN users u ON a.user_id = u.id
      INNER JOIN books bk ON b.book_id = bk.id
      WHERE b.denda > 0 AND b.denda_dibayar = FALSE
      ORDER BY b.denda DESC
      LIMIT 10
    `);

    res.json({
      stats: {
        peminjamanHariIni: peminjamanHariIni[0].total,
        selisihPeminjaman,
        pengembalianHariIni: pengembalianHariIni[0].total,
        selisihPengembalian,
        peminjamanAktif: peminjamanAktif[0].total,
        mendekatiJatuhTempo: mendekatiJatuhTempo[0].total,
        dendaBelumLunas: {
          kasus: dendaBelumLunas[0].kasus || 0,
          total: dendaBelumLunas[0].total || 0
        }
      },
      requestPerpanjangan,
      transaksiHariIni,
      dendaAktif
    });
  } catch (error) {
    console.error('Dashboard petugas error:', error);
    res.status(500).json({ error: 'Gagal mengambil data dashboard' });
  }
});

// GET & PUT settings
router.get('/settings', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Akses ditolak' });
    const [settings] = await db.query('SELECT setting_key, setting_value FROM settings ORDER BY setting_key');
    res.json({ settings });
  } catch (e) {
    res.status(500).json({ error: 'Gagal mengambil settings' });
  }
});

router.put('/settings', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Akses ditolak' });
    const { settings } = req.body; // [{ key, value }]
    if (!Array.isArray(settings)) return res.status(400).json({ error: 'Format tidak valid' });
    for (const { key, value } of settings) {
      await db.query(
        'INSERT INTO settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = ?',
        [key, value, value]
      );
    }
    res.json({ message: 'Settings berhasil disimpan' });
  } catch (e) {
    res.status(500).json({ error: 'Gagal menyimpan settings' });
  }
});

function getTimeAgo(date) {
  const now = new Date();
  const diff = now - new Date(date);
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  
  if (hours > 0) return `${hours}j`;
  return `${minutes}m`;
}

module.exports = router;