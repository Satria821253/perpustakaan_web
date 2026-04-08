import { useState, useEffect } from "react";

export function useDashboardPetugas() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    peminjamanHariIni: 0, pengembalianHariIni: 0, peminjamanAktif: 0,
    mendekatiJatuhTempo: 0, dendaBelumLunas: 0, totalDenda: 0
  });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [requestPerpanjangan, setRequestPerpanjangan] = useState([]);
  const [dendaAktif, setDendaAktif] = useState([]);
  const [availableBooks, setAvailableBooks] = useState(0);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user"));
    setUser(userData);
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/dashboard/petugas', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (!response.ok) throw new Error('Failed to fetch dashboard data');
      
      const data = await response.json();
      
      setStats({
        peminjamanHariIni: data.stats.peminjamanHariIni,
        selisihPeminjaman: data.stats.selisihPeminjaman,
        pengembalianHariIni: data.stats.pengembalianHariIni,
        selisihPengembalian: data.stats.selisihPengembalian,
        peminjamanAktif: data.stats.peminjamanAktif,
        mendekatiJatuhTempo: data.stats.mendekatiJatuhTempo,
        dendaBelumLunas: data.stats.dendaBelumLunas.kasus,
        totalDenda: data.stats.dendaBelumLunas.total
      });
      
      const formattedTransactions = data.transaksiHariIni.map(t => ({
        id: t.id || 1, idPeminjaman: t.nomor_anggota,
        waktu: new Date(t.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        nama: t.user_nama, photo: t.photo_profile, buku: t.book_judul,
        kanal: t.kanal, tipe: t.status === 'dipinjam' ? 'pinjam' : 'kembali',
        petugas: t.petugas_nama || 'System', denda: t.denda || null
      }));
      setRecentTransactions(formattedTransactions);
      
      const formattedRequests = data.requestPerpanjangan.map(r => ({
        id: r.id, borrowingId: r.borrowing_id, nama: r.user_nama, photo: r.photo_profile,
        idAnggota: r.nomor_anggota, buku: r.book_judul,
        tglPinjam: new Date(r.tanggal_pinjam).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
        jatuhTempo: new Date(r.tanggal_kembali).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
        jatuhTempoBaru: new Date(new Date(r.tanggal_kembali).getTime() + (r.durasi_hari || 7)*24*60*60*1000).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
        perpanjangan: `${r.perpanjangan_count}/3`,
        waktu: new Date(r.request_time).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        hasDenda: r.denda > 0 && !r.denda_dibayar, status: r.status, durasiHari: r.durasi_hari || 7
      }));
      setRequestPerpanjangan(formattedRequests);
      
      const formattedDenda = data.dendaAktif.map(d => ({
        id: d.nomor_anggota, nama: d.user_nama, photo: d.photo_profile,
        buku: d.book_judul, tipe: 'terlambat', hari: d.hari_terlambat, amount: d.denda
      }));
      setDendaAktif(formattedDenda);
      
      const booksRes = await fetch('http://localhost:5000/api/books?limit=1000', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (booksRes.ok) {
        const booksData = await booksRes.json();
        const available = booksData.books.filter(b => b.stok > 0).length;
        setAvailableBooks(available);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setStats({
        peminjamanHariIni: 1, pengembalianHariIni: 0, peminjamanAktif: 1,
        mendekatiJatuhTempo: 0, dendaBelumLunas: 0, totalDenda: 0
      });
    } finally {
      setLoading(false);
    }
  };

  const statsData = [
    {
      icon: { 
        bg:"#eff6ff", 
        svg: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/>', 
        color: "#2563eb" 
      },
      label:"Peminjaman Hari Ini", 
      value:stats.peminjamanHariIni,
      trend: stats.selisihPeminjaman >= 0 ? `\u2191 +${stats.selisihPeminjaman} dari kemarin` : `\u2193 ${stats.selisihPeminjaman} dari kemarin`,
      trendType: stats.selisihPeminjaman >= 0 ? "up" : "danger"
    },
    {
      icon: { 
        bg:"#f0fdf4", 
        svg: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.5"/>', 
        color: "#16a34a" 
      },
      label:"Pengembalian Hari Ini", 
      value:stats.pengembalianHariIni,
      trend: stats.selisihPengembalian >= 0 ? `\u2191 +${stats.selisihPengembalian} dari kemarin` : `\u2193 ${stats.selisihPengembalian} dari kemarin`,
      trendType: stats.selisihPengembalian >= 0 ? "up" : "danger"
    },
    {
      icon: { 
        bg:"#fffbeb", 
        svg: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>', 
        color: "#d97706" 
      },
      label:"Peminjaman Aktif", 
      value:stats.peminjamanAktif,
      trend:`${stats.mendekatiJatuhTempo} mendekati jatuh tempo`, 
      trendType:"warn"
    },
    {
      icon: { 
        bg:"#fff1f2", 
        svg: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>', 
        color: "#ef4444" 
      },
      label:"Denda Aktif", 
      value:dendaAktif.length,
      trend:dendaAktif.length > 0 ? `Rp ${dendaAktif.reduce((sum, d) => sum + d.amount, 0).toLocaleString('id')} tertunggak` : 'Tidak ada denda',
      trendType:dendaAktif.length > 0 ? "danger" : "up"
    },
  ];

  return {
    loading, user, stats, recentTransactions, requestPerpanjangan,
    dendaAktif, availableBooks, statsData
  };
}
