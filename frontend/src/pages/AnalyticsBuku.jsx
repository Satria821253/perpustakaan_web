import { useNavigate } from "react-router-dom";
import { useAnalyticsBuku } from "../hooks/useAnalyticsBuku";
import DashboardLayout from "../layouts/DashboardLayout";
import TrendChart from "../components/charts/TrendChart";
import RankingChart from "../components/charts/RankingChart";
import DistributionChart from "../components/charts/DistributionChart";
import PieChart from "../components/charts/PieChart";
import BarChart from "../components/charts/BarChart";
import { useState } from "react";

const PERIODS = [{ label: '7 Hari', value: '7' }, { label: '1 Bulan', value: '30' }, { label: '3 Bulan', value: '90' }, { label: '1 Tahun', value: '365' }];

export default function AnalyticsBuku() {
  const navigate = useNavigate();
  const { period, setPeriod, analytics, loading, refreshData, exportExcel, exportPDF } = useAnalyticsBuku();
  const [detailModal, setDetailModal] = useState(null);

  return (
    <DashboardLayout title="Analytics Buku">
      {/* Tab Navigation */}
      <div style={{ display: "flex", border: "1px solid #e8eaed", borderRadius: "8px", overflow: "hidden", background: "#fff", marginBottom: "20px" }}>
        {[
          { id: "analytics", label: "Analytics Buku", path: "/dashboard/analytics-buku" },
          { id: "borrowing", label: "Peminjaman", path: "/dashboard/laporan-peminjaman" },
          { id: "financial", label: "Keuangan", path: "/dashboard/laporan-keuangan" },
          { id: "users", label: "Pengguna", path: "/dashboard/laporan-pengguna" }
        ].map(tab => (
          <button key={tab.id} onClick={() => navigate(tab.path)} style={{
            padding: "12px 20px", border: "none",
            background: tab.id === "analytics" ? "#2563eb" : "transparent",
            fontSize: "13px", fontWeight: 500,
            color: tab.id === "analytics" ? "white" : "#6b7280",
            cursor: "pointer", fontFamily: "Inter, sans-serif", flex: 1
          }}>{tab.label}</button>
        ))}
      </div>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: 600, color: "#1a1d23", margin: 0 }}>Analytics Buku</h2>
          <p style={{ fontSize: "13px", color: "#8b92a5", margin: 0 }}>Analisis performa dan popularitas koleksi buku perpustakaan.</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button onClick={refreshData} style={{ padding: "8px 14px", border: "1px solid #e8eaed", borderRadius: "8px", background: "#fff", fontSize: "12.5px", fontWeight: 500, color: "#6b7280", cursor: "pointer" }}>Refresh</button>
          <button onClick={exportExcel} style={{ padding: "8px 14px", border: "1px solid #e8eaed", borderRadius: "8px", background: "#fff", fontSize: "12.5px", fontWeight: 500, color: "#16a34a", cursor: "pointer" }}>Export Excel</button>
          <button onClick={exportPDF} style={{ padding: "8px 14px", border: "1px solid #e8eaed", borderRadius: "8px", background: "#fff", fontSize: "12.5px", fontWeight: 500, color: "#ef4444", cursor: "pointer" }}>Export PDF</button>
          <div style={{ display: "flex", border: "1px solid #e8eaed", borderRadius: "8px", overflow: "hidden", background: "#fff" }}>
            {PERIODS.map(p => (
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

      {loading ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#8b92a5" }}>Memuat data analytics...</div>
      ) : (
        <>
          {/* Stats Row */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "20px" }}>
            <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ width: "38px", height: "38px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: "#eff6ff", fontSize: "18px" }}>📚</div>
              <div>
                <div style={{ fontSize: "22px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{analytics.stats.totalBooks?.toLocaleString()}</div>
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
                  {analytics.stats.borrowingsThisPeriod > analytics.stats.borrowingsPrevPeriod ? `↑ +${analytics.stats.borrowingsThisPeriod - analytics.stats.borrowingsPrevPeriod} vs sebelumnya` :
                    analytics.stats.borrowingsThisPeriod < analytics.stats.borrowingsPrevPeriod ? `↓ ${analytics.stats.borrowingsThisPeriod - analytics.stats.borrowingsPrevPeriod} vs sebelumnya` : '→ Sama dengan sebelumnya'}
                </div>
              </div>
            </div>
            <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ width: "38px", height: "38px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: "#f0fdf4", fontSize: "18px" }}>⭐</div>
              <div>
                <div style={{ fontSize: "22px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{analytics.stats.avgRating ? parseFloat(analytics.stats.avgRating).toFixed(1) : '0.0'}</div>
                <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "2px" }}>Rating Rata-rata</div>
                <div style={{ fontSize: "11.5px", fontWeight: 600, marginTop: "3px", color: "#8b92a5" }}>→ Stabil bulan ini</div>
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
              <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "3px" }}>
                {analytics.mostPopular[0] ? `${analytics.mostPopular[0].pengarang} · ${analytics.mostPopular[0].total_dipinjam} peminjaman aktif` : 'Belum ada peminjaman'}
              </div>
            </div>
            <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "14px 16px" }}>
              <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.5px", color: "#b0b7c3", fontWeight: 600, marginBottom: "6px" }}>Rating Tertinggi</div>
              <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>{analytics.topRated[0]?.judul || 'Belum ada data'}</div>
              <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "3px" }}>
                {analytics.topRated[0] ? `${analytics.topRated[0].pengarang} · ⭐ ${analytics.topRated[0].rating} / 5.0` : 'Belum ada rating'}
              </div>
            </div>
            <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "14px 16px" }}>
              <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.5px", color: "#b0b7c3", fontWeight: 600, marginBottom: "6px" }}>Kategori Terlaris</div>
              <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>{analytics.categoryDistribution[0]?.name || 'Belum ada data'}</div>
              <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "3px" }}>
                {analytics.categoryDistribution[0] ? `${analytics.categoryDistribution[0].count} buku tersedia` : 'Belum ada kategori'}
              </div>
            </div>
          </div>

          {/* Section Label */}
          <div style={{ fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.6px", color: "#b0b7c3", margin: "20px 0 12px", display: "flex", alignItems: "center", gap: "8px" }}>
            Peringkat Buku
            <div style={{ flex: 1, height: "1px", background: "#e8eaed" }} />
          </div>

          {/* Rankings Grid - Using RankingChart */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginBottom: "16px" }}>
            {[
              { title: "Top Rated", icon: "", bg: "#fffbeb", data: analytics.topRated, valueKey: "rating", suffix: "ulasan", color: "#d97706" },
              { title: "Paling Sering Dipinjam", icon: "", bg: "#fff1f2", data: analytics.mostPopular, valueKey: "total_dipinjam", suffix: "dipinjam", color: "#ef4444" },
              { title: "Paling Banyak Dibaca", icon: "", bg: "#f0fdf4", data: analytics.mostRead, valueKey: "total_dibaca", suffix: "dibaca", color: "#16a34a" },
            ].map(({ title, icon, bg, data, valueKey, suffix, color }) => (
              <div key={title} style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
                <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: bg }}></div>
                  <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>{title}</div>
                </div>
                <div style={{ padding: "16px 20px" }}>
                  <RankingChart data={data} title={title} icon={icon} color={color} valueKey={valueKey} suffix={suffix} maxItems={5} />
                </div>
              </div>
            ))}
          </div>

          {/* Section Label */}
          <div style={{ fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.6px", color: "#b0b7c3", margin: "20px 0 12px", display: "flex", alignItems: "center", gap: "8px" }}>
            Tren & Distribusi
            <div style={{ flex: 1, height: "1px", background: "#e8eaed" }} />
          </div>

          {/* Dynamic Trend Charts - Only show trends with data */}
          {(() => {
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
            
            const availableTrends = [
              { title: "Tren Rating", icon: "⭐", bg: "#fffbeb", data: getSampledData(analytics.ratingTrend, period), color: "#d97706", label: "rating", route: "/dashboard/analytics-buku/rating" },
              { title: "Tren Ulasan", icon: "💬", bg: "#f5f3ff", data: getSampledData(analytics.ulasanTrend, period), color: "#8b5cf6", label: "ulasan", route: "/dashboard/analytics-buku/ulasan" },
              { title: "Tren Baca", icon: "📖", bg: "#f0fdf4", data: getSampledData(analytics.bacaTrend, period), color: "#16a34a", label: "pembaca", route: "/dashboard/analytics-buku/baca" },
            ].filter(trend => trend.data && trend.data.length > 0);
            
            if (availableTrends.length === 0) {
              return (
                <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", padding: "40px", textAlign: "center", marginBottom: "16px" }}>
                  <div style={{ fontSize: "48px", marginBottom: "16px", opacity: 0.6 }}>📈</div>
                  <div style={{ fontSize: "16px", fontWeight: 600, color: "#1a1d23", marginBottom: "8px" }}>Belum Ada Data Trend</div>
                  <div style={{ fontSize: "13px", color: "#8b92a5" }}>Data trend akan muncul setelah ada aktivitas dalam periode yang dipilih</div>
                </div>
              );
            }
            
            return (
              <div style={{ display: "grid", gridTemplateColumns: `repeat(${availableTrends.length}, 1fr)`, gap: "16px", marginBottom: "16px" }}>
                {availableTrends.map(({ title, icon, bg, data, color, label, route }) => (
                  <div key={title} style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
                    <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: bg }}>{icon}</div>
                        <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>{title}</div>
                      </div>
                      <button 
                        onClick={() => navigate(route)}
                        style={{ 
                          padding: "6px 12px", 
                          border: "1px solid #e8eaed", 
                          borderRadius: "6px", 
                          background: "#fff", 
                          fontSize: "11px", 
                          fontWeight: 500, 
                          color: color, 
                          cursor: "pointer",
                          transition: "all 0.2s ease",
                          display: "flex",
                          alignItems: "center",
                          gap: "4px"
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = color;
                          e.target.style.color = "white";
                          e.target.style.borderColor = color;
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = "#fff";
                          e.target.style.color = color;
                          e.target.style.borderColor = "#e8eaed";
                        }}
                      >
                        Lihat Detail
                      </button>
                    </div>
                    <div style={{ padding: "16px 20px 12px" }}>
                      <TrendChart data={data} color={color} height={180} label={label} />
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}

          {/* Distribution Grid - Both using BarChart for scalability */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            {/* Kategori - BarChart */}
            <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
              <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#fff7ed" }}>📚</div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Distribusi Kategori</div>
              </div>
              <div style={{ padding: "16px 20px" }}>
                <BarChart 
                  data={(() => {
                    const sorted = [...analytics.categoryDistribution].sort((a, b) => b.count - a.count);
                    const top8 = sorted.slice(0, 8);
                    const others = sorted.slice(8);
                    const result = top8.map(item => ({ label: item.name, total: item.count }));
                    if (others.length > 0) {
                      const othersTotal = others.reduce((sum, item) => sum + item.count, 0);
                      result.push({ label: `Lainnya (${others.length})`, total: othersTotal, others: others });
                    }
                    return result;
                  })()} 
                  color="#f59e0b"
                  height={240}
                  label="buku"
                  onOthersClick={() => {
                    const sorted = [...analytics.categoryDistribution].sort((a, b) => b.count - a.count);
                    const others = sorted.slice(8);
                    setDetailModal({ type: 'Kategori', items: others, nameKey: 'name' });
                  }}
                />
              </div>
            </div>

            {/* Genre - BarChart */}
            <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
              <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#f5f3ff" }}>📊</div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Distribusi Genre</div>
              </div>
              <div style={{ padding: "16px 20px" }}>
                <BarChart 
                  data={(() => {
                    const sorted = [...analytics.genreDistribution].sort((a, b) => b.count - a.count);
                    const top10 = sorted.slice(0, 10);
                    const others = sorted.slice(10);
                    const result = top10.map(item => ({ label: item.genre, total: item.count }));
                    if (others.length > 0) {
                      const othersTotal = others.reduce((sum, item) => sum + item.count, 0);
                      result.push({ label: `Lainnya (${others.length})`, total: othersTotal, others: others });
                    }
                    return result;
                  })()} 
                  color="#8b5cf6"
                  height={280}
                  label="buku"
                  onOthersClick={() => {
                    const sorted = [...analytics.genreDistribution].sort((a, b) => b.count - a.count);
                    const others = sorted.slice(10);
                    setDetailModal({ type: 'Genre', items: others, nameKey: 'genre' });
                  }}
                />
              </div>
            </div>
          </div>
        </>
      )}

      {/* Detail Modal with PieChart */}
      {detailModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }} onClick={() => setDetailModal(null)}>
          <div style={{ background: "#fff", borderRadius: "12px", padding: "24px", maxWidth: "600px", width: "90%", maxHeight: "80vh", overflow: "auto" }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
              <h3 style={{ fontSize: "18px", fontWeight: 600, color: "#1a1d23", margin: 0 }}>Detail {detailModal.type} Lainnya</h3>
              <button onClick={() => setDetailModal(null)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#8b92a5" }}>×</button>
            </div>
            
            <div style={{ display: "grid", gridTemplateColumns: "200px 1fr", gap: "24px", marginBottom: "20px" }}>
              {/* Mini PieChart */}
              <div>
                <PieChart 
                  data={detailModal.items.map(item => ({ label: item[detailModal.nameKey], value: item.count }))}
                  colors={['#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#84cc16','#f97316','#64748b','#6b7280','#9ca3af','#d1d5db']}
                />
              </div>
              
              {/* List */}
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {detailModal.items.map((item, index) => (
                  <div key={index} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", background: "#f9fafb", borderRadius: "6px" }}>
                    <span style={{ fontSize: "13px", fontWeight: 500, color: "#1a1d23" }}>{item[detailModal.nameKey]}</span>
                    <span style={{ fontSize: "12px", color: "#8b92a5", fontWeight: 600 }}>{item.count} buku</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div style={{ padding: "12px", background: "#f0f9ff", borderRadius: "8px", border: "1px solid #e0f2fe" }}>
              <div style={{ fontSize: "12px", color: "#0369a1", fontWeight: 500 }}>Total: {detailModal.items.reduce((s, i) => s + i.count, 0)} buku dari {detailModal.items.length} {detailModal.type.toLowerCase()}</div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
