import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import TrendChart from "../components/charts/TrendChart";

const PERIODS = [
  { label: '7 Hari', value: '7' }, 
  { label: '1 Bulan', value: '30' }, 
  { label: '3 Bulan', value: '90' }, 
  { label: '1 Tahun', value: '365' }
];

export default function TrendPendaftaranAnggota() {
  const navigate = useNavigate();
  const [period, setPeriod] = useState('7');
  const [data, setData] = useState({
    trend: [],
    stats: {
      totalRegistrations: 0,
      avgPerDay: 0,
      peakDay: '',
      peakCount: 0,
      growthRate: 0
    },
    dailyBreakdown: []
  });
  const [loading, setLoading] = useState(true);

  const fetchRegistrationTrend = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/users/registration-trend?period=${period}`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      setData({
        trend: result.trend || [],
        stats: {
          totalRegistrations: result.stats?.totalRegistrations || 0,
          avgPerDay: result.stats?.avgPerDay || 0,
          peakDay: result.stats?.peakDay || '',
          peakCount: result.stats?.peakCount || 0,
          growthRate: result.stats?.growthRate || 0
        },
        dailyBreakdown: result.dailyBreakdown || []
      });
    } catch (error) {
      console.error('Registration trend fetch error:', error);
      setData({
        trend: [],
        stats: {
          totalRegistrations: 0,
          avgPerDay: 0,
          peakDay: '',
          peakCount: 0,
          growthRate: 0
        },
        dailyBreakdown: []
      });
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchRegistrationTrend();
  }, [fetchRegistrationTrend]);

  const getPeriodLabel = () => {
    switch(period) {
      case '7': return 'Mingguan';
      case '30': return 'Bulanan';
      case '90': return 'Triwulanan';
      case '365': return 'Tahunan';
      default: return 'Mingguan';
    }
  };

  const getDataPoints = () => {
    switch(period) {
      case '7': return '7 hari terakhir';
      case '30': return '4-5 minggu terakhir';
      case '90': return '3 bulan terakhir';
      case '365': return '12 bulan terakhir';
      default: return '7 hari terakhir';
    }
  };

  return (
    <DashboardLayout title="Trend Pendaftaran Anggota">
      {/* Breadcrumb */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
        <button 
          onClick={() => navigate('/dashboard/laporan-pengguna')}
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
            color: "#6b7280" 
          }}
        >
          <i className="fas fa-arrow-left" style={{ fontSize: "14px" }}></i>
        </button>
        </div>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: 600, color: "#1a1d23", margin: 0 }}>
            Trend Pendaftaran Anggota
          </h2>
          <p style={{ fontSize: "13px", color: "#8b92a5", margin: 0 }}>
            Analisis detail pola pendaftaran anggota baru - {getDataPoints()}
          </p>
        </div>
        <div style={{ display: "flex", border: "1px solid #e8eaed", borderRadius: "8px", overflow: "hidden", background: "#fff" }}>
          {PERIODS.map(p => (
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
                cursor: "pointer"
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#8b92a5" }}>
          Memuat data trend pendaftaran...
        </div>
      ) : (
        <>
          {/* Stats Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "20px" }}>
            <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ width: "38px", height: "38px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: "#eff6ff", fontSize: "18px" }}>
                  📊
                </div>
                <div>
                  <div style={{ fontSize: "22px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>
                    {data.stats.totalRegistrations}
                  </div>
                  <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "2px" }}>
                    Total Pendaftaran
                  </div>
                </div>
              </div>
            </div>

            <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ width: "38px", height: "38px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: "#f0fdf4", fontSize: "18px" }}>
                  📈
                </div>
                <div>
                  <div style={{ fontSize: "22px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>
                    {data.stats.avgPerDay.toFixed(1)}
                  </div>
                  <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "2px" }}>
                    Rata-rata/Hari
                  </div>
                </div>
              </div>
            </div>

            <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ width: "38px", height: "38px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: "#fff7ed", fontSize: "18px" }}>
                  🔥
                </div>
                <div>
                  <div style={{ fontSize: "22px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>
                    {data.stats.peakCount}
                  </div>
                  <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "2px" }}>
                    Puncak: {data.stats.peakDay}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ width: "38px", height: "38px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: data.stats.growthRate >= 0 ? "#f0fdf4" : "#fff1f2", fontSize: "18px" }}>
                  {data.stats.growthRate >= 0 ? "📊" : "📉"}
                </div>
                <div>
                  <div style={{ fontSize: "22px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>
                    {data.stats.growthRate >= 0 ? '+' : ''}{data.stats.growthRate.toFixed(1)}%
                  </div>
                  <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "2px" }}>
                    Pertumbuhan
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Chart */}
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden", marginBottom: "20px" }}>
            <div style={{ padding: "20px 24px", borderBottom: "1px solid #f3f4f6" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
                <div style={{ width: "32px", height: "32px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", background: "#eff6ff" }}>
                  📈
                </div>
                <div>
                  <div style={{ fontSize: "16px", fontWeight: 600, color: "#1a1d23" }}>
                    Trend {getPeriodLabel()} Pendaftaran Anggota
                  </div>
                  <div style={{ fontSize: "12px", color: "#8b92a5" }}>
                    Visualisasi pola pendaftaran dalam periode {getDataPoints()}
                  </div>
                </div>
              </div>
            </div>
            <div style={{ padding: "24px" }}>
              <TrendChart 
                data={data.trend} 
                color="#8b5cf6" 
                height={320} 
                label="anggota baru"
                showGrid={true}
                showTooltip={true}
              />
            </div>
          </div>

          {/* Daily Breakdown Table */}
          {data.dailyBreakdown && data.dailyBreakdown.length > 0 && (
            <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
              <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#f5f3ff" }}>
                    📋
                  </div>
                  <div>
                    <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>
                      Detail Harian Pendaftaran
                    </div>
                    <div style={{ fontSize: "12px", color: "#8b92a5" }}>
                      Breakdown data per hari dalam periode yang dipilih
                    </div>
                  </div>
                </div>
              </div>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                  <thead>
                    <tr style={{ background: "#f9fafb" }}>
                      <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "11.5px", fontWeight: 600, color: "#6b7280", borderBottom: "1px solid #f3f4f6" }}>
                        Tanggal
                      </th>
                      <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "11.5px", fontWeight: 600, color: "#6b7280", borderBottom: "1px solid #f3f4f6" }}>
                        Hari
                      </th>
                      <th style={{ padding: "12px 16px", textAlign: "center", fontSize: "11.5px", fontWeight: 600, color: "#6b7280", borderBottom: "1px solid #f3f4f6" }}>
                        Jumlah Pendaftaran
                      </th>
                      <th style={{ padding: "12px 16px", textAlign: "center", fontSize: "11.5px", fontWeight: 600, color: "#6b7280", borderBottom: "1px solid #f3f4f6" }}>
                        Persentase
                      </th>
                      <th style={{ padding: "12px 16px", textAlign: "center", fontSize: "11.5px", fontWeight: 600, color: "#6b7280", borderBottom: "1px solid #f3f4f6" }}>
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.dailyBreakdown.map((item, index) => (
                      <tr key={index} style={{ borderBottom: "1px solid #f9fafb" }}>
                        <td style={{ padding: "12px 16px", fontWeight: 500, color: "#1a1d23" }}>
                          {item.date}
                        </td>
                        <td style={{ padding: "12px 16px", color: "#6b7280" }}>
                          {item.dayName}
                        </td>
                        <td style={{ padding: "12px 16px", textAlign: "center", fontWeight: 600, color: "#2563eb" }}>
                          {item.count}
                        </td>
                        <td style={{ padding: "12px 16px", textAlign: "center", color: "#8b92a5" }}>
                          {item.percentage.toFixed(1)}%
                        </td>
                        <td style={{ padding: "12px 16px", textAlign: "center" }}>
                          <span style={{
                            fontSize: "11px",
                            padding: "2px 8px",
                            borderRadius: "4px",
                            background: item.count >= data.stats.avgPerDay ? "#f0fdf4" : item.count === 0 ? "#fff1f2" : "#fff7ed",
                            color: item.count >= data.stats.avgPerDay ? "#16a34a" : item.count === 0 ? "#ef4444" : "#d97706",
                            fontWeight: 500
                          }}>
                            {item.count >= data.stats.avgPerDay ? "Tinggi" : item.count === 0 ? "Tidak Ada" : "Normal"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}