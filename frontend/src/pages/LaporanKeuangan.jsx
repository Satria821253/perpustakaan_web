import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";

import DashboardLayout from "../layouts/DashboardLayout";
import TrendChart from "../components/charts/TrendChart";
import PieChart from "../components/charts/PieChart";
import jsPDF from "jspdf";
import "jspdf-autotable";

const METHOD_COLORS = {
  tunai: '#16a34a', koin: '#d97706', qris: '#2563eb',
  dana: '#3b82f6', gopay: '#10b981', ovo: '#8b5cf6', shopeepay: '#ef4444',
};

export default function LaporanKeuangan() {
  const navigate = useNavigate();
  const [period, setPeriod] = useState('30');
  const [data, setData] = useState({ 
    stats: { totalDenda: 0, lunas: 0, pending: 0, totalKasus: 0, totalPemasukan: 0, avgDenda: 0 }, 
    byMethod: [], 
    byStatus: [],
    trend: [], 
    recentRows: [],
    topOffenders: []
  });
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/payments/report?period=${period}`);
      const result = await response.json();
      setData(result);
    } catch (error) {
      console.error('Error fetching financial report:', error);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refreshData = useCallback(() => {
    fetchData();
  }, [fetchData]);


  const { stats, byMethod, trend, recentRows } = data;

  const exportCSV = () => {

    const header = 'No,Anggota,Judul Buku,Metode,Tipe,Status,Jumlah,Tanggal\n';
    const body = recentRows.map((r, i) =>
      `${i+1},"${r.anggota}","${r.judul || '-'}",${r.payment_method},${r.payment_type},${r.payment_status},${r.amount},${r.tanggal}`
    ).join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI('data:text/csv;charset=utf-8,' + header + body));
    link.setAttribute('download', `laporan-keuangan-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16); doc.text('Laporan Keuangan', 14, 18);
    doc.setFontSize(9); doc.text(`Periode: ${period === '7' ? '7 Hari' : period === '30' ? '1 Bulan' : period === '90' ? '3 Bulan' : '1 Tahun'} | ${new Date().toLocaleDateString('id-ID')}`, 14, 25);
    doc.autoTable({
      startY: 30,
      head: [['No', 'Anggota', 'Judul Buku', 'Metode', 'Status', 'Jumlah', 'Tanggal']],
      body: recentRows.map((r, i) => [i+1, r.anggota, r.judul || '-', r.payment_method, r.payment_status, `Rp ${Number(r.amount).toLocaleString('id')}`, r.tanggal]),
      styles: { fontSize: 8 }
    });
    doc.save(`laporan-keuangan-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const fmt = n => `Rp ${Number(n || 0).toLocaleString('id')}`;

  return (
    <DashboardLayout title="Laporan Keuangan">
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
            background: tab.id === "financial" ? "#2563eb" : "transparent",
            fontSize: "13px", fontWeight: 500,
            color: tab.id === "financial" ? "white" : "#6b7280",
            cursor: "pointer", fontFamily: "Inter, sans-serif", flex: 1
          }}>{tab.label}</button>
        ))}
      </div>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: 600, color: "#1a1d23", margin: 0 }}>Laporan Keuangan</h2>
          <p style={{ fontSize: "13px", color: "#8b92a5", margin: 0 }}>Data denda dan transaksi pembayaran perpustakaan.</p>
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
          { label: "Total Denda", value: fmt(stats.totalDenda), icon: "", bg: "#eff6ff" },
          { label: "Sudah Lunas", value: fmt(stats.lunas), icon: "", bg: "#f0fdf4" },
          { label: "Belum Lunas", value: fmt(stats.pending), icon: "", bg: "#fff7ed" },
          { label: "Kasus Denda", value: stats.totalKasus || 0, icon: "", bg: "#fff1f2" },
        ].map((s, i) => (
          <div key={i} style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "38px", height: "38px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: s.bg, fontSize: "18px" }}>{s.icon}</div>
            <div>
              <div style={{ fontSize: "18px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{loading ? '—' : s.value}</div>
              <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "2px" }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Chart + Method breakdown */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "16px", marginBottom: "20px" }}>
        {/* Trend */}
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#f0fdf4" }}></div>
            <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Tren Pemasukan</div>
          </div>
          <div style={{ padding: "16px 20px 12px" }}>
            <TrendChart data={trend} color="#16a34a" height={200} label="Rp" />
          </div>
        </div>

        {/* By method */}
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#eff6ff" }}></div>
            <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Metode Pembayaran</div>
          </div>
          <div style={{ padding: "16px 20px" }}>
            {byMethod.length === 0 ? (
              <div style={{ textAlign: "center", padding: "30px 0", color: "#8b92a5", fontSize: "13px" }}>Belum ada transaksi</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {byMethod.map((m, i) => {
                  const totalAll = byMethod.reduce((s, x) => s + Number(x.total), 0);
                  const pct = totalAll > 0 ? ((Number(m.total) / totalAll) * 100).toFixed(1) : '0.0';
                  const color = METHOD_COLORS[m.payment_method] || '#64748b';
                  return (
                    <div key={i}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: color }} />
                          <span style={{ fontSize: "12.5px", fontWeight: 500, color: "#1a1d23", textTransform: "capitalize" }}>{m.payment_method}</span>
                          <span style={{ fontSize: "11px", color: "#8b92a5" }}>({m.count}x)</span>
                        </div>
                        <span style={{ fontSize: "12px", color: "#6b7280" }}>{fmt(m.total)}</span>
                      </div>
                      <div style={{ height: "6px", background: "#f3f4f6", borderRadius: "4px", overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${pct}%`, background: color, borderRadius: "4px" }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Transactions table */}
      <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#fff7ed" }}></div>
          <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>
            Riwayat Transaksi
            <span style={{ fontSize: "12px", fontWeight: 400, color: "#8b92a5", marginLeft: "8px" }}>({recentRows.length} data)</span>
          </div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
            <thead>
              <tr style={{ background: "#f9fafb" }}>
                {["No", "Anggota", "Judul Buku", "Metode", "Tipe", "Status", "Jumlah", "Tanggal"].map((h, i) => (
                  <th key={i} style={{ padding: "10px 14px", textAlign: "left", fontSize: "11.5px", fontWeight: 600, color: "#6b7280", borderBottom: "1px solid #f3f4f6", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ padding: "40px", textAlign: "center", color: "#8b92a5" }}>Memuat data...</td></tr>
              ) : recentRows.length === 0 ? (
                <tr><td colSpan={8} style={{ padding: "40px", textAlign: "center", color: "#8b92a5" }}>Belum ada transaksi</td></tr>
              ) : recentRows.map((r, i) => (
                <tr key={r.id} style={{ borderBottom: "1px solid #f9fafb" }}>
                  <td style={{ padding: "10px 14px", color: "#8b92a5" }}>{i + 1}</td>
                  <td style={{ padding: "10px 14px", fontWeight: 500, color: "#1a1d23", maxWidth: "140px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.anggota}</td>
                  <td style={{ padding: "10px 14px", color: "#374151", maxWidth: "160px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.judul || '—'}</td>
                  <td style={{ padding: "10px 14px" }}>
                    <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "4px", background: (METHOD_COLORS[r.payment_method] || '#64748b') + '18', color: METHOD_COLORS[r.payment_method] || '#64748b', fontWeight: 500, textTransform: "capitalize" }}>{r.payment_method}</span>
                  </td>
                  <td style={{ padding: "10px 14px", color: "#6b7280", fontSize: "12px", textTransform: "capitalize" }}>{r.payment_type}</td>
                  <td style={{ padding: "10px 14px" }}>
                    <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "4px", background: r.payment_status === 'success' ? "#f0fdf4" : "#fff1f2", color: r.payment_status === 'success' ? "#16a34a" : "#ef4444", fontWeight: 500 }}>
                      {r.payment_status === 'success' ? 'Berhasil' : r.payment_status}
                    </span>
                  </td>
                  <td style={{ padding: "10px 14px", fontWeight: 600, color: "#16a34a" }}>{fmt(r.amount)}</td>
                  <td style={{ padding: "10px 14px", color: "#6b7280", whiteSpace: "nowrap" }}>{r.tanggal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
