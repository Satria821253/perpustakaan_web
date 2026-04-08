import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import TrendChart from "../components/charts/TrendChart";
import jsPDF from "jspdf";
import "jspdf-autotable";

const getRankStyle = i => i === 0 ? { color: '#d97706', fontWeight: 700 } : i === 1 ? { color: '#6b7280', fontWeight: 700 } : i === 2 ? { color: '#b45309', fontWeight: 700 } : { color: '#b0b7c3', fontWeight: 700 };

export default function LaporanPengguna() {
  const navigate = useNavigate();
  const [period, setPeriod] = useState('30');
  const [data, setData] = useState({ stats: { totalAnggota: 0, aktif: 0, nonAktif: 0, baru: 0 }, trend: [], topBorrowers: [], recentMembers: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`http://localhost:5000/api/users/report?period=${period}`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [period]);

  const { stats, trend, topBorrowers, recentMembers } = data;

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

  const getInitials = name => name?.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';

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
          <button onClick={exportCSV} style={{ padding: "8px 14px", border: "1px solid #e8eaed", borderRadius: "8px", background: "#fff", fontSize: "12.5px", fontWeight: 500, color: "#16a34a", cursor: "pointer" }}>📊 Export Excel</button>
          <button onClick={exportPDF} style={{ padding: "8px 14px", border: "1px solid #e8eaed", borderRadius: "8px", background: "#fff", fontSize: "12.5px", fontWeight: 500, color: "#ef4444", cursor: "pointer" }}>📄 Export PDF</button>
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
          { label: "Total Anggota", value: stats.totalAnggota, icon: "👥", bg: "#eff6ff" },
          { label: "Anggota Aktif",  value: stats.aktif,        icon: "✅", bg: "#f0fdf4" },
          { label: "Non-Aktif",      value: stats.nonAktif,     icon: "⛔", bg: "#fff1f2" },
          { label: "Baru Periode Ini", value: stats.baru,       icon: "🆕", bg: "#fff7ed" },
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

      {/* Chart + Top borrowers */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "16px", marginBottom: "20px" }}>
        {/* Trend */}
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#eff6ff" }}>📈</div>
            <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Tren Pendaftaran Anggota</div>
          </div>
          <div style={{ padding: "16px 20px 12px" }}>
            <TrendChart data={trend} color="#8b5cf6" height={200} label="anggota baru" />
          </div>
        </div>

        {/* Top borrowers */}
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#fff7ed" }}>🏆</div>
            <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Top Peminjam</div>
          </div>
          <div style={{ padding: "12px 16px" }}>
            {topBorrowers.length === 0 ? (
              <div style={{ textAlign: "center", padding: "30px 0", color: "#8b92a5", fontSize: "13px" }}>Belum ada data</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                {topBorrowers.slice(0, 8).map((u, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 10px", borderRadius: "8px", background: "#f9fafb" }}>
                    <div style={{ fontSize: "12px", ...getRankStyle(i), minWidth: "20px" }}>#{i + 1}</div>
                    <div style={{ width: "30px", height: "30px", borderRadius: "50%", background: `hsl(${i * 47}, 65%, 55%)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: 700, color: "#fff", flexShrink: 0 }}>
                      {getInitials(u.nama)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "12.5px", fontWeight: 500, color: "#1a1d23", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.nama}</div>
                      <div style={{ fontSize: "11px", color: "#8b92a5" }}>{u.nomor_anggota}</div>
                    </div>
                    <div style={{ fontSize: "13px", fontWeight: 700, color: "#2563eb", flexShrink: 0 }}>{u.total_pinjam}x</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Members table */}
      <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#f5f3ff" }}>👤</div>
          <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>
            Anggota Baru Periode Ini
            <span style={{ fontSize: "12px", fontWeight: 400, color: "#8b92a5", marginLeft: "8px" }}>({recentMembers.length} data)</span>
          </div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
            <thead>
              <tr style={{ background: "#f9fafb" }}>
                {["No", "Nama", "Email", "No. Anggota", "Status", "Koin", "Tgl Daftar", "Total Pinjam"].map((h, i) => (
                  <th key={i} style={{ padding: "10px 14px", textAlign: "left", fontSize: "11.5px", fontWeight: 600, color: "#6b7280", borderBottom: "1px solid #f3f4f6", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ padding: "40px", textAlign: "center", color: "#8b92a5" }}>Memuat data...</td></tr>
              ) : recentMembers.length === 0 ? (
                <tr><td colSpan={8} style={{ padding: "40px", textAlign: "center", color: "#8b92a5" }}>Tidak ada anggota baru pada periode ini</td></tr>
              ) : recentMembers.map((r, i) => (
                <tr key={i} style={{ borderBottom: "1px solid #f9fafb" }}>
                  <td style={{ padding: "10px 14px", color: "#8b92a5" }}>{i + 1}</td>
                  <td style={{ padding: "10px 14px", fontWeight: 500, color: "#1a1d23", whiteSpace: "nowrap" }}>{r.nama}</td>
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
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
