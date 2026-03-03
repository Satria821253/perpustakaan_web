import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import DashboardLayout from "../layouts/DashboardLayout";

export default function AnalyticsBuku() {
  const navigate = useNavigate();
  const [period, setPeriod] = useState('30');
  const [analytics, setAnalytics] = useState({
    stats: { totalBooks: 0, newBooksThisPeriod: 0, borrowingsThisPeriod: 0, borrowingsPrevPeriod: 0, avgRating: 0, avgRatingThisPeriod: 0, criticalStock: 0, outOfStock: 0 },
    topRated: [], mostPopular: [], mostRead: [], monthlyTrend: [], categoryDistribution: [], genreDistribution: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/analytics/analytics?period=${period}`);
      const data = await response.json();
      setAnalytics({
        stats: data.stats || { totalBooks: 0, newBooksThisPeriod: 0, borrowingsThisPeriod: 0, borrowingsPrevPeriod: 0, avgRating: 0, avgRatingThisPeriod: 0, criticalStock: 0, outOfStock: 0 },
        topRated: data.topRated || [],
        mostPopular: data.mostPopular || [],
        mostRead: data.mostRead || [],
        monthlyTrend: data.monthlyTrend || [],
        categoryDistribution: data.categoryDistribution || [],
        genreDistribution: data.genreDistribution || []
      });
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    const date = new Date().toLocaleDateString('id-ID');
    
    // Title
    doc.setFontSize(18);
    doc.text('Laporan Analytics Buku', 14, 20);
    doc.setFontSize(10);
    doc.text(`Periode: ${period === '7' ? '7 Hari' : period === '30' ? '1 Bulan' : period === '90' ? '3 Bulan' : '1 Tahun'}`, 14, 27);
    doc.text(`Tanggal: ${date}`, 14, 32);
    
    // Stats
    doc.setFontSize(12);
    doc.text('Statistik Umum', 14, 42);
    doc.autoTable({
      startY: 45,
      head: [['Metrik', 'Nilai']],
      body: [
        ['Total Koleksi', analytics.stats.totalBooks],
        ['Buku Baru Periode Ini', analytics.stats.newBooksThisPeriod],
        ['Peminjaman Periode Ini', analytics.stats.borrowingsThisPeriod],
        ['Rating Rata-rata', analytics.stats.avgRating ? analytics.stats.avgRating.toFixed(1) : '0.0'],
        ['Stok Kritis', analytics.stats.criticalStock]
      ]
    });
    
    // Top Rated
    if (analytics.topRated.length > 0) {
      doc.text('Top 5 Buku Rating Tertinggi', 14, doc.lastAutoTable.finalY + 10);
      doc.autoTable({
        startY: doc.lastAutoTable.finalY + 13,
        head: [['No', 'Judul', 'Pengarang', 'Rating']],
        body: analytics.topRated.slice(0, 5).map((book, i) => [
          i + 1,
          book.judul,
          book.pengarang,
          book.rating
        ])
      });
    }
    
    // Most Popular
    if (analytics.mostPopular.length > 0) {
      doc.text('Top 5 Buku Terpopuler', 14, doc.lastAutoTable.finalY + 10);
      doc.autoTable({
        startY: doc.lastAutoTable.finalY + 13,
        head: [['No', 'Judul', 'Pengarang', 'Total Dipinjam']],
        body: analytics.mostPopular.slice(0, 5).map((book, i) => [
          i + 1,
          book.judul,
          book.pengarang,
          book.total_dipinjam
        ])
      });
    }
    
    // Category Distribution
    if (analytics.categoryDistribution.length > 0) {
      doc.addPage();
      doc.text('Distribusi Kategori', 14, 20);
      doc.autoTable({
        startY: 23,
        head: [['Kategori', 'Jumlah Buku']],
        body: analytics.categoryDistribution.map(cat => [cat.name, cat.count])
      });
    }
    
    doc.save(`analytics-buku-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const exportExcel = () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      "Kategori,Jumlah\n" +
      analytics.categoryDistribution.map(c => `${c.name},${c.count}`).join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `analytics-buku-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getInitials = (title) => title.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const getRankClass = (i) => i === 0 ? { color: '#d97706', fontWeight: 700 } : i === 1 ? { color: '#6b7280', fontWeight: 700 } : i === 2 ? { color: '#b45309', fontWeight: 700 } : { color: '#b0b7c3', fontWeight: 700 };

  const EmptyState = ({ icon, title, subtitle }) => (
    <div style={{ textAlign: "center", padding: "40px 20px", color: "#8b92a5" }}>
      <div style={{ fontSize: "48px", marginBottom: "12px" }}>{icon}</div>
      <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23", marginBottom: "4px" }}>{title}</div>
      <div style={{ fontSize: "12px" }}>{subtitle}</div>
    </div>
  );

  if (loading) {
    return (
      <DashboardLayout title="Analytics Buku">
        <div style={{ textAlign: "center", padding: "40px", color: "#8b92a5" }}>
          <div style={{ fontSize: "32px", marginBottom: "12px" }}>📊</div>
          <div>Memuat data analytics...</div>
        </div>
      </DashboardLayout>
    );
  }

  const maxTrend = Math.max(...analytics.monthlyTrend.map(m => m.total), 1);

  return (
    <DashboardLayout title="Analytics Buku">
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
              padding: "12px 20px", border: "none", background: tab.id === "analytics" ? "#2563eb" : "transparent",
              fontSize: "13px", fontWeight: 500, color: tab.id === "analytics" ? "white" : "#6b7280",
              cursor: "pointer", fontFamily: "Inter, sans-serif", transition: "all 0.12s", flex: 1
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: 600, color: "#1a1d23", margin: 0 }}>Analytics Buku</h2>
          <p style={{ fontSize: "13px", color: "#8b92a5", marginTop: "2px", margin: 0 }}>Analisis performa dan popularitas koleksi buku perpustakaan.</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button onClick={exportExcel} style={{ padding: "8px 14px", border: "1px solid #e8eaed", borderRadius: "8px", background: "#fff", fontSize: "12.5px", fontWeight: 500, color: "#16a34a", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}>
            📊 Export Excel
          </button>
          <button onClick={exportPDF} style={{ padding: "8px 14px", border: "1px solid #e8eaed", borderRadius: "8px", background: "#fff", fontSize: "12.5px", fontWeight: 500, color: "#ef4444", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}>
            📄 Export PDF
          </button>
          <div style={{ display: "flex", border: "1px solid #e8eaed", borderRadius: "8px", overflow: "hidden", background: "#fff" }}>
            {[{ label: '7 Hari', value: '7' }, { label: '1 Bulan', value: '30' }, { label: '3 Bulan', value: '90' }, { label: '1 Tahun', value: '365' }].map((p) => (
              <button key={p.value} onClick={() => setPeriod(p.value)} style={{ padding: "7px 14px", border: "none", background: period === p.value ? "#2563eb" : "transparent", fontSize: "12.5px", fontWeight: 500, color: period === p.value ? "white" : "#6b7280", cursor: "pointer", transition: "all 0.12s" }}>
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "20px" }}>
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "38px", height: "38px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: "#eff6ff", fontSize: "18px" }}>📚</div>
          <div>
            <div style={{ fontSize: "22px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{analytics.stats.totalBooks}</div>
            <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "2px" }}>Total Koleksi</div>
            <div style={{ fontSize: "11.5px", fontWeight: 600, marginTop: "3px", color: analytics.stats.newBooksThisPeriod > 0 ? "#16a34a" : "#8b92a5" }}>
              {analytics.stats.newBooksThisPeriod > 0 ? `↑ +${analytics.stats.newBooksThisPeriod} periode ini` : '→ Tidak ada penambahan'}
            </div>
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "38px", height: "38px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: "#fff7ed", fontSize: "18px" }}>🔥</div>
          <div>
            <div style={{ fontSize: "22px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{analytics.stats.borrowingsThisPeriod}</div>
            <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "2px" }}>Dipinjam Periode Ini</div>
            <div style={{ fontSize: "11.5px", fontWeight: 600, marginTop: "3px", color: analytics.stats.borrowingsThisPeriod > analytics.stats.borrowingsPrevPeriod ? "#16a34a" : analytics.stats.borrowingsThisPeriod < analytics.stats.borrowingsPrevPeriod ? "#ef4444" : "#8b92a5" }}>
              {analytics.stats.borrowingsThisPeriod > analytics.stats.borrowingsPrevPeriod ? `↑ +${analytics.stats.borrowingsThisPeriod - analytics.stats.borrowingsPrevPeriod} vs sebelumnya` : analytics.stats.borrowingsThisPeriod < analytics.stats.borrowingsPrevPeriod ? `↓ ${analytics.stats.borrowingsThisPeriod - analytics.stats.borrowingsPrevPeriod} vs sebelumnya` : '→ Sama dengan sebelumnya'}
            </div>
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "38px", height: "38px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: "#f0fdf4", fontSize: "18px" }}>⭐</div>
          <div>
            <div style={{ fontSize: "22px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{analytics.stats.avgRating ? analytics.stats.avgRating.toFixed(1) : '0.0'}</div>
            <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "2px" }}>Rating Rata-rata</div>
            <div style={{ fontSize: "11.5px", fontWeight: 600, marginTop: "3px", color: (analytics.stats.avgRatingThisPeriod || 0) > (analytics.stats.avgRating || 0) ? "#16a34a" : "#8b92a5" }}>
              {(analytics.stats.avgRatingThisPeriod || 0) > (analytics.stats.avgRating || 0) ? `↑ +${((analytics.stats.avgRatingThisPeriod || 0) - (analytics.stats.avgRating || 0)).toFixed(1)} periode ini` : '→ Stabil'}
            </div>
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "38px", height: "38px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: "#fff1f2", fontSize: "18px" }}>⚠️</div>
          <div>
            <div style={{ fontSize: "22px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{analytics.stats.criticalStock}</div>
            <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "2px" }}>Stok Kritis</div>
            <div style={{ fontSize: "11.5px", fontWeight: 600, marginTop: "3px", color: analytics.stats.outOfStock > 0 ? "#ef4444" : "#16a34a" }}>
              {analytics.stats.outOfStock > 0 ? `↑ ${analytics.stats.outOfStock} habis` : '✓ Stok aman'}
            </div>
          </div>
        </div>
      </div>

      {/* Insight Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px", marginBottom: "16px" }}>
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "14px 16px" }}>
          <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.5px", color: "#b0b7c3", fontWeight: 600, marginBottom: "6px" }}>Buku Terpopuler</div>
          <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>{analytics.mostPopular[0]?.judul || 'Belum ada data'}</div>
          <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "3px" }}>{analytics.mostPopular[0] ? `${analytics.mostPopular[0].pengarang} · ${analytics.mostPopular[0].total_dipinjam} peminjaman` : 'Belum ada peminjaman'}</div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "14px 16px" }}>
          <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.5px", color: "#b0b7c3", fontWeight: 600, marginBottom: "6px" }}>Rating Tertinggi</div>
          <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>{analytics.topRated[0]?.judul || 'Belum ada data'}</div>
          <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "3px" }}>{analytics.topRated[0] ? `${analytics.topRated[0].pengarang} · ⭐ ${analytics.topRated[0].rating} / 5.0` : 'Belum ada rating'}</div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "14px 16px" }}>
          <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.5px", color: "#b0b7c3", fontWeight: 600, marginBottom: "6px" }}>Kategori Terlaris</div>
          <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>{analytics.categoryDistribution[0]?.name || 'Belum ada data'}</div>
          <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "3px" }}>{analytics.categoryDistribution[0] ? `${analytics.categoryDistribution[0].count} buku tersedia` : 'Belum ada kategori'}</div>
        </div>
      </div>

      {/* Chart Tren */}
      <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden", marginBottom: "16px" }}>
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#eff6ff" }}>📈</div>
          <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Tren Peminjaman</div>
        </div>
        <div style={{ padding: "20px" }}>
          {analytics.monthlyTrend.length === 0 ? (
            <EmptyState icon="📊" title="Belum Ada Data Tren" subtitle="Data tren peminjaman akan muncul setelah ada aktivitas peminjaman" />
          ) : (
            <div style={{ display: "flex", alignItems: "flex-end", gap: "8px", height: "180px" }}>
              {analytics.monthlyTrend.map((m, i) => {
                const height = Math.round((m.total / maxTrend) * 160);
                return (
                  <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", height: "100%", justifyContent: "flex-end" }}>
                    <div style={{ fontSize: "11px", fontWeight: 600, color: "#374151" }}>{m.total}</div>
                    <div style={{ width: "100%", height: `${height}px`, background: "linear-gradient(180deg, #3b82f6, #2563eb)", borderRadius: "6px 6px 0 0", minHeight: "4px" }}></div>
                    <div style={{ fontSize: "10px", color: "#b0b7c3", marginTop: "4px", textAlign: "center" }}>{m.label}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Rankings */}
      <div style={{ fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.6px", color: "#b0b7c3", margin: "20px 0 12px", display: "flex", alignItems: "center", gap: "8px" }}>
        Peringkat Buku
        <div style={{ flex: 1, height: "1px", background: "#e8eaed" }}></div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginBottom: "16px" }}>
        {[
          { title: "Top Rated", icon: "⭐", bg: "#fffbeb", data: analytics.topRated, valueKey: "rating", labelKey: "total_rating", suffix: " ulasan", color: "#d97706" },
          { title: "Paling Sering Dipinjam", icon: "🔥", bg: "#fff1f2", data: analytics.mostPopular, valueKey: "total_dipinjam", labelKey: null, suffix: " dipinjam", color: "#ef4444" },
          { title: "Paling Banyak Dibaca", icon: "📈", bg: "#f0fdf4", data: analytics.mostRead, valueKey: "total_dibaca", labelKey: null, suffix: " dibaca", color: "#16a34a" }
        ].map((section, idx) => (
          <div key={idx} style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: section.bg }}>{section.icon}</div>
              <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>{section.title}</div>
            </div>
            <div style={{ padding: "16px 20px" }}>
              {section.data.length === 0 ? (
                <EmptyState icon={section.icon} title="Belum Ada Data" subtitle={`Data ${section.title.toLowerCase()} akan muncul di sini`} />
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {section.data.slice(0, 5).map((book, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "9px 12px", borderRadius: "8px", background: "#f9fafb", border: "1px solid #f3f4f6" }}>
                      <div style={{ fontSize: "12px", ...getRankClass(i), minWidth: "18px" }}>#{i + 1}</div>
                      <div style={{ width: "30px", height: "40px", borderRadius: "4px", background: `linear-gradient(135deg, ${section.color}, ${section.color}cc)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: 700, color: "white" }}>
                        {getInitials(book.judul)}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: "12.5px", fontWeight: 500, color: "#1a1d23", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{book.judul}</div>
                        <div style={{ fontSize: "11px", color: "#8b92a5", marginTop: "1px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{book.pengarang}</div>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                        <div style={{ fontSize: "13px", fontWeight: 700, color: section.color }}>{section.icon} {book[section.valueKey]}</div>
                        {section.labelKey && <div style={{ fontSize: "10px", color: "#b0b7c3", marginTop: "1px" }}>{book[section.labelKey]}{section.suffix}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Distribusi */}
      <div style={{ fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.6px", color: "#b0b7c3", margin: "20px 0 12px", display: "flex", alignItems: "center", gap: "8px" }}>
        Tren & Distribusi
        <div style={{ flex: 1, height: "1px", background: "#e8eaed" }}></div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
        {[
          { title: "Distribusi Kategori", icon: "📚", bg: "#fff7ed", data: analytics.categoryDistribution, key: "name" },
          { title: "Distribusi Genre", icon: "📊", bg: "#f5f3ff", data: analytics.genreDistribution, key: "genre" }
        ].map((section, idx) => {
          const total = section.data.reduce((s, c) => s + c.count, 0);
          const colors = ['#f59e0b', '#10b981', '#3b82f6', '#ec4899', '#8b5cf6', '#d97706', '#16a34a', '#64748b'];
          return (
            <div key={idx} style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
              <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: section.bg }}>{section.icon}</div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>{section.title}</div>
              </div>
              <div style={{ padding: "16px 20px" }}>
                {section.data.length === 0 ? (
                  <EmptyState icon={section.icon} title="Belum Ada Data" subtitle={`Data ${section.title.toLowerCase()} akan muncul di sini`} />
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {section.data.map((item, i) => {
                      const percentage = total > 0 ? ((item.count / total) * 100).toFixed(1) : '0.0';
                      return (
                        <div key={i} style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
                              <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: colors[i % colors.length] }}></div>
                              <span style={{ fontSize: "12.5px", fontWeight: 500, color: "#1a1d23" }}>{item[section.key]}</span>
                            </div>
                            <span style={{ fontSize: "11.5px", color: "#8b92a5" }}>{item.count} buku ({percentage}%)</span>
                          </div>
                          <div style={{ height: "6px", background: "#f3f4f6", borderRadius: "4px", overflow: "hidden" }}>
                            <div style={{ height: "100%", width: `${percentage}%`, background: colors[i % colors.length], borderRadius: "4px" }}></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </DashboardLayout>
  );
}
