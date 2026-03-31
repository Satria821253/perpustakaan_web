import { useState, useEffect } from "react";
import DashboardSidebarPetugas from "../components/DashboardSidebarPetugas";
import DashboardTopbar from "../components/DashboardTopbar";
import { useNavigate } from "react-router-dom";
import "../styles/dashboard.css";

const AVATAR_COLORS = ["#3b82f6","#10b981","#8b5cf6","#ec4899","#f59e0b","#06b6d4","#ef4444","#16a34a"];
const avatarColor = (name) => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
const initials = (name) => name.split(" ").slice(0,2).map(w=>w[0]).join("").toUpperCase();

function Avatar({ name, photo, size = 30 }) {
  if (photo) {
    return (
      <div style={{
        width: size, height: size, borderRadius: "50%",
        overflow: "hidden",
        flexShrink: 0,
        border: "2px solid #e8eaed"
      }}>
        <img 
          src={photo.startsWith('http') ? photo : `http://localhost:5000${photo}`} 
          alt={name}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          onError={(e) => {
            // Fallback to initials if image fails to load
            e.target.style.display = 'none';
            e.target.parentElement.innerHTML = `<div style="width:100%;height:100%;background:${avatarColor(name)};display:flex;align-items:center;justify-content:center;color:white;font-weight:700;font-size:${size * 0.38}px">${initials(name)}</div>`;
          }}
        />
      </div>
    );
  }
  
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: avatarColor(name),
      display:"flex", alignItems:"center", justifyContent:"center",
      color:"white", fontWeight:700, fontSize: size * 0.38,
      flexShrink: 0
    }}>
      {initials(name)}
    </div>
  );
}

function Chip({ children, color }) {
  const map = {
    blue:   { bg:"#eff6ff",  text:"#2563eb" },
    green:  { bg:"#f0fdf4",  text:"#16a34a" },
    red:    { bg:"#fff1f2",  text:"#ef4444" },
    amber:  { bg:"#fffbeb",  text:"#d97706" },
    purple: { bg:"#f5f3ff",  text:"#7c3aed" },
    pink:   { bg:"#fdf2f8",  text:"#be185d" },
    gray:   { bg:"#f3f4f6",  text:"#6b7280" },
  };
  const s = map[color] || map.gray;
  return (
    <span style={{
      display:"inline-flex", alignItems:"center", gap:4,
      padding:"3px 9px", borderRadius:6,
      fontSize:11.5, fontWeight:500,
      background: s.bg, color: s.text, whiteSpace:"nowrap"
    }}>
      {children}
    </span>
  );
}

function StatCard({ icon, label, value, trend, trendType = "up" }) {
  const trendColor = trendType === "up" ? "#16a34a" : trendType === "warn" ? "#d97706" : "#ef4444";
  return (
    <div style={{
      background:"#fff", border:"1px solid #e8eaed", borderRadius:10,
      padding:"16px", display:"flex", alignItems:"center", gap:12
    }}>
      <div style={{
        width:42, height:42, borderRadius:11,
        background: icon.bg,
        display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0
      }}>
        {icon.svg}
      </div>
      <div>
        <div style={{ fontSize:24, fontWeight:700, color:"#1a1d23", letterSpacing:-0.5, lineHeight:1 }}>{value}</div>
        <div style={{ fontSize:12, color:"#8b92a5", marginTop:3 }}>{label}</div>
        <div style={{ fontSize:11.5, color: trendColor, marginTop:4, fontWeight:500 }}>{trend}</div>
      </div>
    </div>
  );
}

export default function DashboardPetugas() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    peminjamanHariIni: 0,
    pengembalianHariIni: 0,
    peminjamanAktif: 0,
    mendekatiJatuhTempo: 0,
    dendaBelumLunas: 0,
    totalDenda: 0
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
        headers: {
          'Authorization': `Bearer ${token}`
        }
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
      
      // Format transaksi
      const formattedTransactions = data.transaksiHariIni.map(t => ({
        id: t.id || 1,
        idPeminjaman: t.nomor_anggota,
        waktu: new Date(t.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        nama: t.user_nama,
        photo: t.photo_profile,
        buku: t.book_judul,
        kanal: t.kanal,
        tipe: t.status === 'dipinjam' ? 'pinjam' : 'kembali',
        petugas: t.petugas_nama || 'System',
        denda: t.denda || null
      }));
      
      setRecentTransactions(formattedTransactions);
      
      // Format request perpanjangan
      const formattedRequests = data.requestPerpanjangan.map(r => ({
        id: r.id,
        borrowingId: r.borrowing_id,
        nama: r.user_nama,
        photo: r.photo_profile,
        idAnggota: r.nomor_anggota,
        buku: r.book_judul,
        tglPinjam: new Date(r.tanggal_pinjam).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
        jatuhTempo: new Date(r.tanggal_kembali).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
        jatuhTempoBaru: new Date(new Date(r.tanggal_kembali).getTime() + (r.durasi_hari || 7)*24*60*60*1000).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
        perpanjangan: `${r.perpanjangan_count}/3`,
        waktu: new Date(r.request_time).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        hasDenda: r.denda > 0 && !r.denda_dibayar,
        status: r.status,
        durasiHari: r.durasi_hari || 7
      }));
      
      setRequestPerpanjangan(formattedRequests);
      
      // Format denda aktif
      const formattedDenda = data.dendaAktif.map(d => ({
        id: d.nomor_anggota,
        nama: d.user_nama,
        photo: d.photo_profile,
        buku: d.book_judul,
        tipe: 'terlambat',
        hari: d.hari_terlambat,
        amount: d.denda
      }));
      
      setDendaAktif(formattedDenda);
      
      // Fetch available books
      const booksRes = await fetch('http://localhost:5000/api/books?limit=1000', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (booksRes.ok) {
        const booksData = await booksRes.json();
        const available = booksData.books.filter(b => b.stok > 0).length;
        setAvailableBooks(available);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      // Fallback ke data dummy
      setStats({
        peminjamanHariIni: 1,
        pengembalianHariIni: 0,
        peminjamanAktif: 1,
        mendekatiJatuhTempo: 0,
        dendaBelumLunas: 0,
        totalDenda: 0
      });
    } finally {
      setLoading(false);
    }
  };

  const statsData = [
    {
      icon: { bg:"#eff6ff", svg: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg> },
      label:"Peminjaman Hari Ini", 
      value:stats.peminjamanHariIni, 
      trend: stats.selisihPeminjaman >= 0 ? `↑ +${stats.selisihPeminjaman} dari kemarin` : `↓ ${stats.selisihPeminjaman} dari kemarin`,
      trendType: stats.selisihPeminjaman >= 0 ? "up" : "danger"
    },
    {
      icon: { bg:"#f0fdf4", svg: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.5"/></svg> },
      label:"Pengembalian Hari Ini", 
      value:stats.pengembalianHariIni, 
      trend: stats.selisihPengembalian >= 0 ? `↑ +${stats.selisihPengembalian} dari kemarin` : `↓ ${stats.selisihPengembalian} dari kemarin`,
      trendType: stats.selisihPengembalian >= 0 ? "up" : "danger"
    },
    {
      icon: { bg:"#fffbeb", svg: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg> },
      label:"Peminjaman Aktif", 
      value:stats.peminjamanAktif, 
      trend:`${stats.mendekatiJatuhTempo} mendekati jatuh tempo`, 
      trendType:"warn"
    },
    {
      icon: { bg:"#fff1f2", svg: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg> },
      label:"Denda Aktif", 
      value:dendaAktif.length, 
      trend:dendaAktif.length > 0 ? `Rp ${dendaAktif.reduce((sum, d) => sum + d.amount, 0).toLocaleString('id')} tertunggak` : 'Tidak ada denda', 
      trendType:dendaAktif.length > 0 ? "danger" : "up"
    },
  ];

  if (loading) {
    return (
      <div className="dashboard-container">
        <DashboardSidebarPetugas />
        <div className="main">
          <DashboardTopbar title="Dashboard" />
          <div className="content">
            <div style={{ padding: "40px", textAlign: "center", color: "#8b92a5" }}>Memuat...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <DashboardSidebarPetugas />
      <div className="main">
        <DashboardTopbar title="Dashboard" />
        <div className="content">
          <div style={{ marginBottom: "16px" }}>
            <h2 style={{ fontWeight: 600, fontSize: "20px", color: "#1a1d23", margin: 0 }}>
              Selamat datang, {user?.nama || "Petugas"} 👋
            </h2>
            <p style={{ color: "#8b92a5", fontSize: "13px", marginTop: "3px", margin: 0 }}>
              Ringkasan aktivitas peminjaman hari ini — Selasa, 24 Februari 2026.
            </p>
          </div>

          {/* Alert Banner - Dinamis dari data denda aktif */}
          {dendaAktif.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ background: "#fff1f2", border: "1px solid #fecdd3", borderRadius: 8, padding: "12px 14px" }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#ef4444", flexShrink: 0, marginTop: 5 }} />
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1d23" }}>
                        {dendaAktif[0].nama} — {dendaAktif[0].tipe === 'hilang' ? 'buku hilang' : `terlambat ${dendaAktif[0].hari} hari`}
                      </div>
                      <div style={{ fontSize: 11.5, color: "#8b92a5", marginTop: 2 }}>
                        {dendaAktif[0].buku} · Denda Rp {dendaAktif[0].amount.toLocaleString('id')}
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => navigate('/dashboard/petugas/denda')}
                    style={{ 
                      fontSize: 11, 
                      color: "#ef4444", 
                      background: "white", 
                      border: "1px solid #fecdd3",
                      borderRadius: 6,
                      padding: "4px 10px",
                      cursor: "pointer", 
                      fontFamily: "inherit", 
                      fontWeight: 500,
                      whiteSpace: "nowrap", 
                      marginLeft: 12 
                    }}
                  >
                    Lihat Detail
                  </button>
                </div>
              </div>
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "20px" }}>
            {statsData.map((stat, i) => (
              <StatCard key={i} {...stat} />
            ))}
          </div>

          <div style={{ marginBottom: "20px" }}>
            <div style={{ fontSize: "13.5px", fontWeight: 600, color: "#1a1d23", marginBottom: "12px" }}>Aksi Cepat</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "10px" }}>
              {[
                { key: "pinjam-offline", label: "Pinjam Baru", sub: "Offline", color: "#2563eb", bg: "#eff6ff", path: "/dashboard/petugas/pinjam-offline" },
                { key: "kembali-offline", label: "Pengembalian", sub: "Offline", color: "#16a34a", bg: "#f0fdf4", path: "/dashboard/petugas/kembali-offline" },
                { key: "perpanjangan", label: "Perpanjangan", sub: "Request", color: "#d97706", bg: "#fffbeb", path: "/dashboard/petugas/perpanjangan" },
                { key: "denda", label: "Bayar Denda", sub: "Terlambat/Hilang", color: "#ef4444", bg: "#fff1f2", path: "/dashboard/petugas/denda" },
              ].map((qa) => (
                <button
                  key={qa.key}
                  onClick={() => navigate(qa.path)}
                  style={{
                    padding: "16px 10px",
                    background: "#fff",
                    border: "1px solid #e8eaed",
                    borderRadius: 10, cursor: "pointer",
                    display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
                    transition: "all 0.15s", fontFamily: "inherit", textAlign: "center"
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = qa.color; e.currentTarget.style.background = qa.bg; e.currentTarget.style.transform = "translateY(-1px)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#e8eaed"; e.currentTarget.style.background = "#fff"; e.currentTarget.style.transform = "none"; }}
                >
                  <div style={{ width: 42, height: 42, borderRadius: 11, background: qa.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" }}>📚</div>
                  <div style={{ fontSize: 12.5, fontWeight: 500, color: "#1a1d23" }}>{qa.label}</div>
                  <div style={{ fontSize: 11, color: "#8b92a5", marginTop: -4 }}>{qa.sub}</div>
                </button>
              ))}
            </div>
          </div>

          <div style={{ fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.6px", color: "#b0b7c3", margin: "20px 0 12px", display: "flex", alignItems: "center", gap: 8 }}>
            Menunggu Konfirmasi
            <div style={{ flex: 1, height: 1, background: "#e8eaed" }} />
          </div>

          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: 12, overflow: "hidden", marginBottom: 16 }}>
            <div style={{ padding: "14px 18px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 13.5, fontWeight: 600, color: "#1a1d23" }}>Request Perpanjangan</span>
                <Chip color="blue">{requestPerpanjangan.filter(r => r.status === 'pending').length} baru</Chip>
              </div>
              <button onClick={() => navigate("/dashboard/petugas/perpanjangan")} style={{ fontSize: 12, color: "#2563eb", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", fontWeight: 500 }}>Lihat semua</button>
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {["Anggota", "Judul Buku", "Tgl Pinjam", "Jatuh Tempo", "Perpanjangan", "Request", "Status", "Aksi"].map(h => (
                    <th key={h} style={{ padding: "10px 16px", textAlign: h === "Perpanjangan" || h === "Status" || h === "Aksi" ? "center" : "left", fontSize: 11, fontWeight: 600, color: "#b0b7c3", textTransform: "uppercase", letterSpacing: "0.5px", background: "#f9fafb", borderBottom: "1px solid #f3f4f6" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {requestPerpanjangan.slice(0, 2).map((r, i) => (
                  <tr key={i} style={{ borderBottom: i < 1 ? "1px solid #f9fafb" : "none", transition: "background 0.12s" }} onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                        <Avatar name={r.nama} photo={r.photo} size={30} />
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 500, color: "#1a1d23" }}>{r.nama}</div>
                          <div style={{ fontSize: 11, color: "#8b92a5" }}>{r.idAnggota}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: "#1a1d23" }}>{r.buku}</div>
                      <div style={{ fontSize: 11, color: "#8b92a5", marginTop: 2 }}>+{r.durasiHari} hari</div>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 12, color: "#6b7280" }}>{r.tglPinjam}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ fontSize: 12, fontWeight: 500, color: "#1a1d23" }}>{r.jatuhTempo}</div>
                      <div style={{ fontSize: 10.5, color: "#16a34a", marginTop: 2 }}>→ {r.jatuhTempoBaru}</div>
                    </td>
                    <td style={{ padding: "12px 16px", textAlign: "center" }}>
                      <span style={{ display: "inline-flex", padding: "3px 8px", borderRadius: 5, fontSize: 11.5, fontWeight: 600, background: "#f0fdf4", color: "#16a34a" }}>{r.perpanjangan}</span>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ fontSize: 12, color: "#1a1d23" }}>Hari ini</div>
                      <div style={{ fontSize: 11, color: "#8b92a5" }}>{r.waktu}</div>
                    </td>
                    <td style={{ padding: "12px 16px", textAlign: "center" }}>
                      {r.status === 'approved' ? (
                        <Chip color="green">✓ Disetujui</Chip>
                      ) : r.status === 'rejected' ? (
                        <Chip color="red">✗ Ditolak</Chip>
                      ) : r.hasDenda ? (
                        <span style={{ display: "inline-flex", padding: "3px 8px", borderRadius: 5, fontSize: 11, fontWeight: 600, background: "#fff1f2", color: "#ef4444" }}>⚠️ Denda</span>
                      ) : (
                        <span style={{ fontSize: 11, color: "#8b92a5" }}>—</span>
                      )}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      {r.status === 'pending' ? (
                        <div style={{ display: "flex", gap: 5, justifyContent: "center" }}>
                          <button 
                            onClick={() => navigate('/dashboard/petugas/perpanjangan')}
                            style={{ padding: "5px 12px", borderRadius: 6, fontSize: 12, fontWeight: 500, background: "#2563eb", color: "white", border: "none", cursor: "pointer", fontFamily: "inherit" }}
                          >
                            Setuju
                          </button>
                          <button 
                            onClick={() => navigate('/dashboard/petugas/perpanjangan')}
                            style={{ padding: "5px 10px", borderRadius: 6, fontSize: 12, background: "#fff", color: "#6b7280", border: "1px solid #e8eaed", cursor: "pointer", fontFamily: "inherit" }}
                          >
                            Tolak
                          </button>
                        </div>
                      ) : (
                        <div style={{ textAlign: "center", fontSize: 11, color: "#8b92a5" }}>—</div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.6px", color: "#b0b7c3", margin: "20px 0 12px", display: "flex", alignItems: "center", gap: 8 }}>
            Transaksi Hari Ini
            <div style={{ flex: 1, height: 1, background: "#e8eaed" }} />
          </div>

          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: 12, overflow: "hidden" }}>
              <div style={{ padding: "14px 18px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 13.5, fontWeight: 600, color: "#1a1d23" }}>Transaksi Hari Ini</span>
                <button onClick={() => navigate("/dashboard/petugas/riwayat")} style={{ fontSize: 12, color: "#2563eb", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", fontWeight: 500 }}>Lihat semua</button>
              </div>
              <div 
                className="transaction-scroll-container"
                style={{ 
                  maxHeight: "400px", 
                  overflowY: "auto"
                }}
              >
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead style={{ position: "sticky", top: 0, zIndex: 1 }}>
                    <tr>
                      {["Jam", "Anggota", "Buku", "Kanal", "Tipe", "Petugas", "Denda"].map(h => (
                        <th key={h} style={{ padding: "10px 16px", textAlign: h === "Denda" ? "right" : "left", fontSize: 11, fontWeight: 600, color: "#b0b7c3", textTransform: "uppercase", letterSpacing: "0.5px", background: "#f9fafb", borderBottom: "1px solid #f3f4f6" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {recentTransactions.map((t, i) => {
                      const chipTipe = (tipe) => {
                        const m = { pinjam:{color:"blue",label:"Pinjam"}, kembali:{color:"green",label:"Kembali"}, terlambat:{color:"red",label:"Terlambat"}, perpanjang:{color:"amber",label:"Perpanjang"} };
                        const c = m[tipe]||{color:"gray",label:tipe};
                        return <Chip color={c.color}>{c.label}</Chip>;
                      };
                      return (
                        <tr key={i} style={{ borderBottom: i < recentTransactions.length-1 ? "1px solid #f9fafb" : "none", cursor: "pointer", transition: "background 0.12s" }} onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"} onClick={() => navigate(`/dashboard/petugas/peminjaman/${t.id}`)}>
                          <td style={{ padding: "12px 16px", color: "#b0b7c3", fontSize: 12, whiteSpace: "nowrap" }}>{t.waktu}</td>
                          <td style={{ padding: "12px 16px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <Avatar name={t.nama} photo={t.photo} size={28} />
                              <div>
                                <div style={{ fontSize: 13, fontWeight: 500, color: "#1a1d23" }}>{t.nama}</div>
                                <div style={{ fontSize: 11, color: "#8b92a5" }}>{t.idPeminjaman}</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: "12px 16px", color: "#6b7280", fontSize: 12.5 }}>{t.buku}</td>
                          <td style={{ padding: "12px 16px" }}><Chip color={t.kanal==="online"?"green":"purple"}>{t.kanal==="online"?"Online":"Offline"}</Chip></td>
                          <td style={{ padding: "12px 16px" }}>{chipTipe(t.tipe)}</td>
                          <td style={{ padding: "12px 16px", fontSize: 12, color: "#6b7280" }}>{t.petugas}</td>
                          <td style={{ padding: "12px 16px", textAlign: "right" }}>
                            {t.denda ? (
                              <span style={{ fontSize: 12, fontWeight: 600, color: "#ef4444" }}>Rp {t.denda.toLocaleString()}</span>
                            ) : (
                              <span style={{ fontSize: 11, color: "#d1d5db" }}>—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
        </div>
      </div>
    </div>
  );
}
