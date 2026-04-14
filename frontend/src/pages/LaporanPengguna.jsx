import { useState, useEffect, useCallback } from "react";

import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import TrendChart from "../components/charts/TrendChart";
import jsPDF from "jspdf";
import "jspdf-autotable";

export default function LaporanPengguna() {
  const navigate = useNavigate();
  const [period, setPeriod] = useState('30');
  const [data, setData] = useState({ 
    stats: { totalAnggota: 0, aktif: 0, nonAktif: 0, baru: 0, aktiveTrend: 0, baruTrend: 0 }, 
    trend: [], 
    recentMembers: [] 
  });
  const [loading, setLoading] = useState(true);

  const refreshData = useCallback(() => {
    fetchData();
  }, [fetchData]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/users/report?period=${period}`);


      const result = await response.json();
      setData(result);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const { stats, trend, recentMembers } = data;

  const exportCSV = () => {
    const header = 'No,Nama,Email,No. Anggota,Status,Koin,Tgl Daftar,Total Pinjam\n';
    const body = recentMembers.map((r, i) =>
      `${i+1},"${r.nama}","${r.email}",${r.nomor_anggota},${r.status},${r.koin},${r.tanggal_daftar},${r.total_pinjam}`
    ).join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI('data:text/csv;charset=utf-8,' + header + body));
    link.setAttribute('download', `laporan-pengguna-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16); doc.text('Laporan Pengguna', 14, 18);
    doc.setFontSize(9); doc.text(`Periode: ${period === '7' ? '7 Hari' : period === '30' ? '1 Bulan' : period === '90' ? '3 Bulan' : '1 Tahun'} | ${new Date().toLocaleDateString('id-ID')}`, 14, 25);
    doc.autoTable({
      startY: 30,
      head: [['No', 'Nama', 'No. Anggota', 'Status', 'Koin', 'Tgl Daftar', 'Total Pinjam']],
      body: recentMembers.map((r, i) => [i+1, r.nama, r.nomor_anggota, r.status, r.koin, r.tanggal_daftar, r.total_pinjam]),
      styles: { fontSize: 8 }
    });
    doc.save(`laporan-pengguna-${new Date().toISOString().split('T')[0]}.pdf`);
  };



  return (
    <DashboardLayout title="Laporan Pengguna">
      {/* Tabs */}
      <div style={{ display: "flex", border: "1px solid #e8eaed", borderRadius: "8px", overflow: "hidden", background: "#fff", marginBottom: "20px" }}>
        {[
          { id: "analytics", label: "Analytics Buku", path: "/dashboard/analytics-buku" },
          { id: "borrowing", label: "Peminjaman", path: "/dashboard/laporan-peminjaman" },
          { id: "financial", label: "Keuangan", path: "/dashboard/laporan-keuangan" },
          { id: "users", label: "Pengguna", path: "/dashboard/laporan-pengguna" }
        ].map(tab => (
          <button key={tab.id} onClick={() => navigate(tab.path)} style={{
            padding: "12px 20px", border: "none",
            background: tab.id === "users" ? "#2563eb" : "transparent",
            fontSize: "13px", fontWeight: 500,
            color: tab.id === "users" ? "white" : "#6b7280",
            cursor: "pointer", fontFamily: "Inter, sans-serif", flex: 1
          }}>{tab.label}</button>
        ))}
      </div>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: 600, color: "#1a1d23", margin: 0 }}>Laporan Pengguna</h2>
          <p style={{ fontSize: "13px", color: "#8b92a5", margin: 0 }}>Data dan statistik anggota perpustakaan.</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button onClick={refreshData} style={{ padding: "8px 14px", border: "1px solid #e8eaed", borderRadius: "8px", background: "#fff", fontSize: "12.5px", fontWeight: 500, color: "#6b7280", cursor: "pointer" }}>Refresh</button>
          <button onClick={exportCSV} style={{ padding: "8px 14px", border: "1px solid #e8eaed", borderRadius: "8px", background: "#fff", fontSize: "12.5px", fontWeight: 500, color: "#16a34a", cursor: "pointer" }}> Export Excel</button>
          <button onClick={exportPDF} style={{ padding: "8px 14px", border: "1px solid #e8eaed", borderRadius: "8px", background: "#fff", fontSize: "12.5px", fontWeight: 500, color: "#ef4444", cursor: "pointer" }}>Export PDF</button>

          <div style={{ display: "flex", border: "1px solid #e8eaed", borderRadius: "8px", overflow: "hidden", background: "#fff" }}>
            {[{ label: '7 Hari', value: '7' }, { label: '1 Bulan', value: '30' }, { label: '3 Bulan', value: '90' }, { label: '1 Tahun', value: '365' }].map(p => (
              <button key={p.value} onClick={() => setPeriod(p.value)} style={{
                padding: "7px 14px", border: "none",
                background: period === p.value ? "#2563eb" : "transparent",
                fontSize: "12.5px", fontWeight: 500,
                color: period === p.value ? "white" : "#6b7280", cursor: "pointer"
              }}>{p.label}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "20px" }}>
        {[
          { label: "Total Anggota", value: stats.totalAnggota, icon: "", bg: "#eff6ff" },
          { label: "Anggota Aktif",  value: stats.aktif,        icon: "", bg: "#f0fdf4" },
          { label: "Non-Aktif",      value: stats.nonAktif,     icon: "⛔", bg: "#fff1f2" },
          { label: "Baru Periode Ini", value: stats.baru,       icon: "", bg: "#fff7ed" },
        ].map((s, i) => (
          <div key={i} style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "38px", height: "38px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: s.bg, fontSize: "18px" }}>{s.icon}</div>
            <div>
              <div style={{ fontSize: "22px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{loading ? '—' : s.value}</div>
              <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "2px" }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>
      {/* Chart */}
      <div style={{ marginBottom: "20px" }}>
        {/* Trend */}
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#eff6ff" }}></div>
              <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Tren Pendaftaran Anggota</div>
            </div>
            <button 
              onClick={() => navigate('/dashboard/laporan-pengguna/trend')}
              style={{ 
                padding: "6px 12px", 
                border: "1px solid #e8eaed", 
                borderRadius: "6px", 
                background: "#fff", 
                fontSize: "11px", 
                fontWeight: 500, 
                color: "#8b5cf6", 
                cursor: "pointer",
                transition: "all 0.2s ease",
                display: "flex",
                alignItems: "center",
                gap: "4px"
              }}
              onMouseEnter={(e) => {
                e.target.style.background = "#8b5cf6";
                e.target.style.color = "white";
                e.target.style.borderColor = "#8b5cf6";
              }}
              onMouseLeave={(e) => {
                e.target.style.background = "#fff";
                e.target.style.color = "#8b5cf6";
                e.target.style.borderColor = "#e8eaed";
              }}
            >
              Lihat Detail
            </button>
          </div>
          <div style={{ padding: "16px 20px 12px" }}>
            <TrendChart 
              data={(() => {
                // Smart data sampling based on period
                const getSampledData = (data, period) => {
                  if (!data || data.length === 0) return [];
                  
                  switch(period) {
                    case '7':
                      return data.slice(-7); // Daily data (7 points)
                    case '30':
                      return data.filter((_, i) => i % 7 === 0).slice(-5); // Weekly data (4-5 points)
                    case '90':
                      return data.filter((_, i) => i % 30 === 0).slice(-3); // Monthly data (3 points)
                    case '365':
                      return data.filter((_, i) => i % 30 === 0).slice(-12); // Monthly data (12 points)
                    default:
                      return data.slice(-7);
                  }
                };
                return getSampledData(trend, period);
              })()} 
              color="#8b5cf6" 
              height={200} 
              label="anggota baru" 
            />
          </div>
        </div>
      </div>

      {/* Members table */}
      <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#f5f3ff" }}></div>
          <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>
            Anggota Baru Periode Ini
            <span style={{ fontSize: "12px", fontWeight: 400, color: "#8b92a5", marginLeft: "8px" }}>({recentMembers.length} data)</span>
          </div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
            <thead>
              <tr style={{ background: "#f9fafb" }}>
                {["No", "Anggota", "Email", "No. Anggota", "Status", "Koin", "Tgl Daftar", "Total Pinjam"].map((h, i) => (
                  <th key={i} style={{ padding: "10px 14px", textAlign: "left", fontSize: "11.5px", fontWeight: 600, color: "#6b7280", borderBottom: "1px solid #f3f4f6", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ padding: "40px", textAlign: "center", color: "#8b92a5" }}>Memuat data...</td></tr>
              ) : recentMembers.length === 0 ? (
                <tr><td colSpan={8} style={{ padding: "40px", textAlign: "center", color: "#8b92a5" }}>Tidak ada anggota baru pada periode ini</td></tr>
              ) : recentMembers.map((r, i) => {
                const getInitials = (name) => {
                  if (!name) return '?';
                  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
                };
                
                const photoUrl = r.photo_profile;
                const hasPhoto = photoUrl && photoUrl !== '' && photoUrl !== null && photoUrl !== 'null';
                const fullPhotoUrl = hasPhoto ? (photoUrl.startsWith('http') ? photoUrl : `http://localhost:5000${photoUrl}`) : null;
                
                return (
                  <tr key={i} style={{ borderBottom: "1px solid #f9fafb" }}>
                    <td style={{ padding: "10px 14px", color: "#8b92a5" }}>{i + 1}</td>
                    <td style={{ padding: "10px 14px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        {/* Avatar */}
                        <div style={{ 
                          width: "32px", 
                          height: "32px", 
                          borderRadius: "50%", 
                          background: !hasPhoto ? `linear-gradient(135deg, ${['#3b82f6', '#10b981', '#8b5cf6', '#ec4899'][i % 4]}, ${['#1d4ed8', '#059669', '#7c3aed', '#db2777'][i % 4]})` : "#f3f4f6",
                          display: "flex", 
                          alignItems: "center", 
                          justifyContent: "center", 
                          fontSize: "11px", 
                          fontWeight: 700, 
                          color: hasPhoto ? "transparent" : "#fff",
                          flexShrink: 0,
                          border: "1px solid #e5e7eb",
                          position: "relative",
                          overflow: "hidden"
                        }}>
                          {hasPhoto ? (
                            <img 
                              src={fullPhotoUrl} 
                              alt={r.nama}
                              style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                                borderRadius: "50%"
                              }}
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          
                          <div style={{
                            position: hasPhoto ? "absolute" : "static",
                            top: 0,
                            left: 0,
                            width: "100%",
                            height: "100%",
                            display: hasPhoto ? "none" : "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "11px",
                            fontWeight: 700,
                            color: "#fff"
                          }}>
                            {getInitials(r.nama)}
                          </div>
                        </div>
                        
                        {/* Name */}
                        <div>
                          <div style={{ fontSize: "13px", fontWeight: 500, color: "#1a1d23" }}>{r.nama}</div>
                          <div style={{ fontSize: "11px", color: "#8b92a5" }}>{r.nomor_anggota}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "10px 14px", color: "#6b7280", maxWidth: "160px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.email}</td>
                    <td style={{ padding: "10px 14px", color: "#374151", whiteSpace: "nowrap" }}>{r.nomor_anggota}</td>
                    <td style={{ padding: "10px 14px" }}>
                      <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "4px", background: r.status === 'active' ? "#f0fdf4" : "#fff1f2", color: r.status === 'active' ? "#16a34a" : "#ef4444", fontWeight: 500 }}>
                        {r.status === 'active' ? 'Aktif' : 'Non-Aktif'}
                      </span>
                    </td>
                    <td style={{ padding: "10px 14px", color: "#d97706", fontWeight: 500 }}>🪙 {r.koin}</td>
                    <td style={{ padding: "10px 14px", color: "#6b7280", whiteSpace: "nowrap" }}>{r.tanggal_daftar}</td>
                    <td style={{ padding: "10px 14px", fontWeight: 600, color: "#2563eb" }}>{r.total_pinjam}x</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
