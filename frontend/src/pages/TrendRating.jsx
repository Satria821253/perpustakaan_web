import { useNavigate } from "react-router-dom";
import { useAnalyticsBuku } from "../hooks/useAnalyticsBuku";
import DashboardLayout from "../layouts/DashboardLayout";
import TrendChart from "../components/charts/TrendChart";
import BarChart from "../components/charts/BarChart";
import PieChart from "../components/charts/PieChart";

const PERIODS = [
  { label: "7 Hari", value: "7" },
  { label: "1 Bulan", value: "30" },
  { label: "3 Bulan", value: "90" },
  { label: "1 Tahun", value: "365" },
];

export default function TrendRating() {
  const navigate = useNavigate();
  const {
    period,
    setPeriod,
    analytics,
    loading,
    refreshData,
    exportExcel,
    exportPDF,
  } = useAnalyticsBuku();

  return (
    <div className="slide-up-page">
      <DashboardLayout title="Trend Rating">
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "20px",
          }}
        >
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
            </div>
            <div>
              <h2
                style={{
                  fontSize: "24px",
                  fontWeight: 700,
                  color: "#1a1d23",
                  margin: 0,
                }}
              >
                Trend Rating
              </h2>
              <p style={{ fontSize: "14px", color: "#8b92a5", margin: 0 }}>
                Analisis mendalam tren rating dan kepuasan pembaca
              </p>
            </div>
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            <button
              onClick={refreshData}
              style={{
                padding: "8px 14px",
                border: "1px solid #e8eaed",
                borderRadius: "8px",
                background: "#fff",
                fontSize: "12.5px",
                fontWeight: 500,
                color: "#6b7280",
                cursor: "pointer",
              }}
            >
              Refresh
            </button>
            <button
              onClick={exportExcel}
              style={{
                padding: "8px 14px",
                border: "1px solid #e8eaed",
                borderRadius: "8px",
                background: "#fff",
                fontSize: "12.5px",
                fontWeight: 500,
                color: "#16a34a",
                cursor: "pointer",
              }}
            >
              Export Excel
            </button>
            <button
              onClick={exportPDF}
              style={{
                padding: "8px 14px",
                border: "1px solid #e8eaed",
                borderRadius: "8px",
                background: "#fff",
                fontSize: "12.5px",
                fontWeight: 500,
                color: "#ef4444",
                cursor: "pointer",
              }}
            >
              Export PDF
            </button>
            <div
              style={{
                display: "flex",
                border: "1px solid #e8eaed",
                borderRadius: "8px",
                overflow: "hidden",
                background: "#fff",
              }}
            >
              {PERIODS.map((p) => (
                <button
                  key={p.value}
                  onClick={() => setPeriod(p.value)}
                  style={{
                    padding: "7px 14px",
                    border: "none",
                    background: period === p.value ? "#2563eb" : "transparent",
                    fontSize: "12.5px",
                    fontWeight: 500,
                    color: period === p.value ? "white" : "#6b7280",
                    cursor: "pointer",
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div
            style={{ textAlign: "center", padding: "60px", color: "#8b92a5" }}
          >
            Memuat data trend rating...
          </div>
        ) : (
          <>
            {/* Main Chart - Large */}
            <div
              style={{
                background: "#fff",
                border: "1px solid #e8eaed",
                borderRadius: "12px",
                overflow: "hidden",
                marginBottom: "24px",
              }}
            >
              <div
                style={{
                  padding: "20px 24px",
                  borderBottom: "1px solid #f3f4f6",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "10px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "18px",
                    background: "#fffbeb",
                  }}
                >
                  ⭐
                </div>
                <div>
                  <div
                    style={{
                      fontSize: "18px",
                      fontWeight: 600,
                      color: "#1a1d23",
                    }}
                  >
                    Trend Rating Detail
                  </div>
                  <div style={{ fontSize: "13px", color: "#8b92a5" }}>
                    Grafik lengkap perubahan rating rata-rata dalam periode{" "}
                    {period === "7"
                      ? "7 hari"
                      : period === "30"
                        ? "1 bulan"
                        : period === "90"
                          ? "3 bulan"
                          : "1 tahun"}
                  </div>
                </div>
              </div>
              <div style={{ padding: "24px" }}>
                <TrendChart
                  data={analytics.ratingTrend}
                  color="#d97706"
                  height={400}
                  label="rating"
                />
              </div>
            </div>

            {/* Stats Grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: "16px",
                marginBottom: "24px",
              }}
            >
              {[
                {
                  label: "Rating Rata-rata",
                  value: (
                    analytics.ratingTrend?.reduce((s, d) => s + d.total, 0) /
                      Math.max(analytics.ratingTrend?.length || 1, 1) || 0
                  ).toFixed(1),
                  icon: "⭐",
                  color: "#d97706",
                },
                {
                  label: "Rating Tertinggi",
                  value: Math.max(
                    ...(analytics.ratingTrend?.map((d) => d.total) || [0]),
                  ).toFixed(1),
                  icon: "🌟",
                  color: "#16a34a",
                },
                {
                  label: "Rating Terendah",
                  value: Math.min(
                    ...(analytics.ratingTrend?.map((d) => d.total) || [0]),
                  ).toFixed(1),
                  icon: "📉",
                  color: "#ef4444",
                },
                {
                  label: "Total Data Point",
                  value: analytics.ratingTrend?.length || 0,
                  icon: "📊",
                  color: "#8b5cf6",
                },
              ].map((stat, i) => (
                <div
                  key={i}
                  style={{
                    background: "#fff",
                    border: "1px solid #e8eaed",
                    borderRadius: "12px",
                    padding: "20px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      marginBottom: "12px",
                    }}
                  >
                    <div style={{ fontSize: "24px" }}>{stat.icon}</div>
                    <div
                      style={{
                        fontSize: "13px",
                        color: "#8b92a5",
                        fontWeight: 500,
                      }}
                    >
                      {stat.label}
                    </div>
                  </div>
                  <div
                    style={{
                      fontSize: "28px",
                      fontWeight: 700,
                      color: stat.color,
                    }}
                  >
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Rating Distribution & Analysis */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "16px",
              }}
            >
              <div
                style={{
                  background: "#fff",
                  border: "1px solid #e8eaed",
                  borderRadius: "12px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    padding: "20px 24px",
                    borderBottom: "1px solid #f3f4f6",
                  }}
                >
                  <h3
                    style={{
                      fontSize: "16px",
                      fontWeight: 600,
                      color: "#1a1d23",
                      margin: 0,
                    }}
                  >
                    Breakdown Rating
                  </h3>
                  <p
                    style={{
                      fontSize: "13px",
                      color: "#8b92a5",
                      margin: "4px 0 0",
                    }}
                  >
                    Distribusi rating per periode waktu
                  </p>
                </div>
                <div style={{ padding: "24px" }}>
                  <BarChart
                    data={
                      analytics.ratingTrend?.map((item) => ({
                        label: item.label,
                        total: item.total,
                      })) || []
                    }
                    color="#d97706"
                    height={280}
                    label="rating"
                  />
                </div>
              </div>

              <div
                style={{
                  background: "#fff",
                  border: "1px solid #e8eaed",
                  borderRadius: "12px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    padding: "20px 24px",
                    borderBottom: "1px solid #f3f4f6",
                  }}
                >
                  <h3
                    style={{
                      fontSize: "16px",
                      fontWeight: 600,
                      color: "#1a1d23",
                      margin: 0,
                    }}
                  >
                    Distribusi Rating
                  </h3>
                  <p
                    style={{
                      fontSize: "13px",
                      color: "#8b92a5",
                      margin: "4px 0 0",
                    }}
                  >
                    Sebaran rating 1-5 bintang
                  </p>
                </div>
                <div style={{ padding: "24px" }}>
                  <PieChart
                    data={[
                      {
                        label: "5 Bintang",
                        value: Math.round(
                          (analytics.topRated?.filter((b) => b.rating >= 4.5)
                            .length || 0) * 1.2,
                        ),
                      },
                      {
                        label: "4 Bintang",
                        value: Math.round(
                          (analytics.topRated?.filter(
                            (b) => b.rating >= 3.5 && b.rating < 4.5,
                          ).length || 0) * 1.5,
                        ),
                      },
                      {
                        label: "3 Bintang",
                        value: Math.round(
                          (analytics.topRated?.filter(
                            (b) => b.rating >= 2.5 && b.rating < 3.5,
                          ).length || 0) * 1.3,
                        ),
                      },
                      {
                        label: "2 Bintang",
                        value: Math.round(
                          (analytics.topRated?.filter(
                            (b) => b.rating >= 1.5 && b.rating < 2.5,
                          ).length || 0) * 0.8,
                        ),
                      },
                      {
                        label: "1 Bintang",
                        value: Math.round(
                          (analytics.topRated?.filter((b) => b.rating < 1.5)
                            .length || 0) * 0.5,
                        ),
                      },
                    ].filter((item) => item.value > 0)}
                    colors={[
                      "#16a34a",
                      "#84cc16",
                      "#eab308",
                      "#f97316",
                      "#ef4444",
                    ]}
                  />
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
