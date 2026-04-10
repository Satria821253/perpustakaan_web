import { useNavigate } from "react-router-dom";
import { useAnalyticsBuku } from "../hooks/useAnalyticsBuku";
import DashboardLayout from "../layouts/DashboardLayout";
import TrendChart from "../components/charts/TrendChart";
import BarChart from "../components/charts/BarChart";
import PieChart from "../components/charts/PieChart";

const PERIODS = [{ label: '7 Hari', value: '7' }, { label: '1 Bulan', value: '30' }, { label: '3 Bulan', value: '90' }, { label: '1 Tahun', value: '365' }];

export default function TrendBaca() {
  const navigate = useNavigate();
  const { period, setPeriod, analytics, loading, refreshData, exportExcel, exportPDF } = useAnalyticsBuku();

  return (
    <div className="slide-up-page">
      <DashboardLayout title="Trend Baca">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                       {/* Breadcrumb */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "20px",
              }}
            >
              <button
                onClick={() => navigate("/dashboard/analytics-buku")}
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "8px",
                  border: "1px solid #e8eaed",
                  background: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "#6b7280",
                }}
              >
                <i
                  className="fas fa-arrow-left"
                  style={{ fontSize: "14px" }}
                ></i>
              </button>
              <div>
                <h2 style={{ fontSize: "24px", fontWeight: 700, color: "#1a1d23", margin: 0 }}>Trend Baca</h2>
                <p style={{ fontSize: "14px", color: "#8b92a5", margin: 0 }}>Analisis mendalam aktivitas membaca dan konsumsi konten</p>
              </div>
            </div>
          </div>
          
          <div style={{ display: "flex", gap: "8px" }}>
            <button onClick={refreshData} style={{ padding: "8px 14px", border: "1px solid #e8eaed", borderRadius: "8px", background: "#fff", fontSize: "12.5px", fontWeight: 500, color: "#6b7280", cursor: "pointer" }}>🔄 Refresh</button>
            <button onClick={exportExcel} style={{ padding: "8px 14px", border: "1px solid #e8eaed", borderRadius: "8px", background: "#fff", fontSize: "12.5px", fontWeight: 500, color: "#16a34a", cursor: "pointer" }}>📄 Export Excel</button>
            <button onClick={exportPDF} style={{ padding: "8px 14px", border: "1px solid #e8eaed", borderRadius: "8px", background: "#fff", fontSize: "12.5px", fontWeight: 500, color: "#ef4444", cursor: "pointer" }}>📁 Export PDF</button>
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
          <div style={{ textAlign: "center", padding: "60px", color: "#8b92a5" }}>Memuat data trend baca...</div>
        ) : (
          <>
            {/* Main Chart - Large */}
            <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden", marginBottom: "24px" }}>
              <div style={{ padding: "20px 24px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", background: "#f0fdf4" }}>📖</div>
                <div>
                  <div style={{ fontSize: "18px", fontWeight: 600, color: "#1a1d23" }}>Trend Baca Detail</div>
                  <div style={{ fontSize: "13px", color: "#8b92a5" }}>Grafik lengkap aktivitas membaca dan views dalam periode {period === '7' ? '7 hari' : period === '30' ? '1 bulan' : period === '90' ? '3 bulan' : '1 tahun'}</div>
                </div>
              </div>
              <div style={{ padding: "24px" }}>
                <TrendChart data={analytics.bacaTrend} color="#16a34a" height={400} label="dibaca" />
              </div>
            </div>

            {/* Stats Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginBottom: "24px" }}>
              {[
                { label: "Total Dibaca", value: analytics.bacaTrend?.reduce((s, d) => s + d.total, 0) || 0, icon: "📖", color: "#16a34a" },
                { label: "Rata-rata Harian", value: Math.round((analytics.bacaTrend?.reduce((s, d) => s + d.total, 0) || 0) / Math.max(analytics.bacaTrend?.length || 1, 1)), icon: "📊", color: "#10b981" },
                { label: "Puncak Tertinggi", value: Math.max(...(analytics.bacaTrend?.map(d => d.total) || [0])), icon: "🔥", color: "#f59e0b" },
                { label: "Engagement Rate", value: `${Math.round(((analytics.bacaTrend?.reduce((s, d) => s + d.total, 0) || 0) / Math.max((analytics.monthlyTrend?.reduce((s, d) => s + d.total, 0) || 1), 1)) * 100)}%`, icon: "📈", color: "#8b5cf6" },
              ].map((stat, i) => (
                <div key={i} style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", padding: "20px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                    <div style={{ fontSize: "24px" }}>{stat.icon}</div>
                    <div style={{ fontSize: "13px", color: "#8b92a5", fontWeight: 500 }}>{stat.label}</div>
                  </div>
                  <div style={{ fontSize: "28px", fontWeight: 700, color: stat.color }}>{typeof stat.value === 'string' ? stat.value : stat.value.toLocaleString('id')}</div>
                </div>
              ))}
            </div>

            {/* Analysis Grid - Back to BarChart + Insights */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
              <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
                <div style={{ padding: "20px 24px", borderBottom: "1px solid #f3f4f6" }}>
                  <h3 style={{ fontSize: "16px", fontWeight: 600, color: "#1a1d23", margin: 0 }}>Breakdown Aktivitas Baca</h3>
                  <p style={{ fontSize: "13px", color: "#8b92a5", margin: "4px 0 0" }}>Distribusi aktivitas membaca per periode waktu</p>
                </div>
                <div style={{ padding: "24px" }}>
                  <BarChart 
                    data={analytics.bacaTrend?.map(item => ({ label: item.label, total: item.total })) || []}
                    color="#16a34a"
                    height={280}
                    label="dibaca"
                  />
                </div>
              </div>

              <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", padding: "24px" }}>
                <h3 style={{ fontSize: "16px", fontWeight: 600, color: "#1a1d23", marginBottom: "16px" }}>Insight Aktivitas Baca</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  <div style={{ padding: "16px", background: "#f0fdf4", borderRadius: "8px", border: "1px solid #bbf7d0" }}>
                    <div style={{ fontSize: "14px", fontWeight: 600, color: "#16a34a", marginBottom: "4px" }}>📖 Konsumsi Tinggi</div>
                    <div style={{ fontSize: "12px", color: "#15803d" }}>Aktivitas membaca menunjukkan engagement yang sangat baik</div>
                  </div>
                  <div style={{ padding: "16px", background: "#eff6ff", borderRadius: "8px", border: "1px solid #bfdbfe" }}>
                    <div style={{ fontSize: "14px", fontWeight: 600, color: "#2563eb", marginBottom: "4px" }}>📈 Growth Pattern</div>
                    <div style={{ fontSize: "12px", color: "#1d4ed8" }}>Pola pertumbuhan aktivitas baca yang konsisten dan positif</div>
                  </div>
                  <div style={{ padding: "16px", background: "#f5f3ff", borderRadius: "8px", border: "1px solid #d8b4fe" }}>
                    <div style={{ fontSize: "14px", fontWeight: 600, color: "#8b5cf6", marginBottom: "4px" }}>🎯 Retention</div>
                    <div style={{ fontSize: "12px", color: "#7c3aed" }}>Tingkat retensi pembaca yang baik dengan aktivitas berulang</div>
                  </div>
                  <div style={{ padding: "16px", background: "#fffbeb", borderRadius: "8px", border: "1px solid #fed7aa" }}>
                    <div style={{ fontSize: "14px", fontWeight: 600, color: "#d97706", marginBottom: "4px" }}>⚡ Peak Hours</div>
                    <div style={{ fontSize: "12px", color: "#b45309" }}>Identifikasi jam puncak untuk optimasi konten dan layanan</div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </DashboardLayout>

      <style>{`
        .slide-up-page {
          animation: slideUp 0.4s ease-out;
        }
        
        @keyframes slideUp {
          from {
            transform: translateY(20px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}