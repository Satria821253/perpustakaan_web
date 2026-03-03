import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import DashboardLayout from "../layouts/DashboardLayout";

export default function LaporanPeminjaman() {
  const navigate = useNavigate();
  const [period, setPeriod] = useState('30');
  const [stats, setStats] = useState({ total: 0, aktif: 0, selesai: 0, terlambat: 0 });
  const [trendData, setTrendData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [period]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/borrowings/stats?period=${period}`);
      const data = await response.json();
      setStats(data.stats || { total: 0, aktif: 0, selesai: 0, terlambat: 0 });
      setTrendData(data.trend || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportExcel = () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      "Metrik,Nilai\n" +
      `Total Peminjaman,${stats.total}\n` +
      `Sedang Dipinjam,${stats.aktif}\n` +
      `Selesai,${stats.selesai}\n` +
      `Terlambat,${stats.terlambat}`;
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `laporan-peminjaman-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    const date = new Date().toLocaleDateString('id-ID');
    
    doc.setFontSize(18);
    doc.text('Laporan Peminjaman', 14, 20);
    doc.setFontSize(10);
    doc.text(`Periode: ${period === '7' ? '7 Hari' : period === '30' ? '1 Bulan' : period === '90' ? '3 Bulan' : '1 Tahun'}`, 14, 27);
    doc.text(`Tanggal: ${date}`, 14, 32);
    
    doc.setFontSize(12);
    doc.text('Statistik Peminjaman', 14, 42);
    doc.autoTable({
      startY: 45,
      head: [['Metrik', 'Nilai']],
      body: [
        ['Total Peminjaman', stats.total],
        ['Sedang Dipinjam', stats.aktif],
        ['Selesai', stats.selesai],
        ['Terlambat', stats.terlambat]
      ]
    });
    
    doc.save(`laporan-peminjaman-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  if (loading) {
    return (
      <DashboardLayout title="Laporan Peminjaman">
        <div style={{ textAlign: "center", padding: "40px", color: "#8b92a5" }}>
          <div style={{ fontSize: "32px", marginBottom: "12px" }}>📖</div>
          <div>Memuat data peminjaman...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Laporan Peminjaman">
      {/* Tab Navigation */}
      <div style={{ display: "flex", border: "1px solid #e8eaed", borderRadius: "8px", overflow: "hidden", background: "#fff", marginBottom: "20px" }}>
        {[
          { id: "analytics", label: "Analytics Buku", path: "/dashboard/analytics-buku" },
          { id: "borrowing", label: "Peminjaman", path: "/dashboard/laporan-peminjaman" },
          { id: "financial", label: "Keuangan", path: "/dashboard/laporan-keuangan" },
          { id: "users", label: "Pengguna", path: "/dashboard/laporan-pengguna" }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => navigate(tab.path)}
            style={{
              padding: "12px 20px", border: "none", background: tab.id === "borrowing" ? "#2563eb" : "transparent",
              fontSize: "13px", fontWeight: 500, color: tab.id === "borrowing" ? "white" : "#6b7280",
              cursor: "pointer", fontFamily: "Inter, sans-serif", transition: "all 0.12s", flex: 1
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: 600, color: "#1a1d23", margin: 0 }}>Laporan Peminjaman</h2>
          <p style={{ fontSize: "13px", color: "#8b92a5", marginTop: "2px", margin: 0 }}>Data dan tren peminjaman buku perpustakaan.</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button onClick={exportExcel} style={{ padding: "8px 14px", border: "1px solid #e8eaed", borderRadius: "8px", background: "#fff", fontSize: "12.5px", fontWeight: 500, color: "#16a34a", cursor: "pointer" }}>
            📊 Export Excel
          </button>
          <button onClick={exportPDF} style={{ padding: "8px 14px", border: "1px solid #e8eaed", borderRadius: "8px", background: "#fff", fontSize: "12.5px", fontWeight: 500, color: "#ef4444", cursor: "pointer" }}>
            📄 Export PDF
          </button>
          <div style={{ display: "flex", border: "1px solid #e8eaed", borderRadius: "8px", overflow: "hidden", background: "#fff" }}>
            {[{ label: '7 Hari', value: '7' }, { label: '1 Bulan', value: '30' }, { label: '3 Bulan', value: '90' }, { label: '1 Tahun', value: '365' }].map((p) => (
              <button key={p.value} onClick={() => setPeriod(p.value)} style={{ padding: "7px 14px", border: "none", background: period === p.value ? "#2563eb" : "transparent", fontSize: "12.5px", fontWeight: 500, color: period === p.value ? "white" : "#6b7280", cursor: "pointer" }}>
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "20px" }}>
        {[
          { label: "Total Peminjaman", value: stats.total, icon: "📚", bg: "#eff6ff", color: "#2563eb" },
          { label: "Sedang Dipinjam", value: stats.aktif, icon: "📖", bg: "#fff7ed", color: "#d97706" },
          { label: "Selesai", value: stats.selesai, icon: "✅", bg: "#f0fdf4", color: "#16a34a" },
          { label: "Terlambat", value: stats.terlambat, icon: "⚠️", bg: "#fff1f2", color: "#ef4444" }
        ].map((stat, i) => (
          <div key={i} style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "38px", height: "38px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: stat.bg, fontSize: "18px" }}>{stat.icon}</div>
            <div>
              <div style={{ fontSize: "22px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{stat.value}</div>
              <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "2px" }}>{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", padding: "20px", textAlign: "center", color: "#8b92a5" }}>
        <div style={{ fontSize: "48px", marginBottom: "16px" }}>🚧</div>
        <h3 style={{ fontSize: "16px", fontWeight: 600, color: "#1a1d23", margin: "0 0 8px" }}>Dalam Pengembangan</h3>
        <p style={{ fontSize: "13px", margin: 0 }}>Fitur laporan peminjaman detail sedang dalam tahap pengembangan</p>
      </div>
    </DashboardLayout>
  );
}
