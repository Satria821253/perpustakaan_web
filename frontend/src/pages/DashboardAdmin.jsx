import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import StatsCard from "../components/StatsCard";
import Card from "../components/Card";
import SectionHeader from "../components/SectionHeader";
import DataTable from "../components/DataTable";
import Badge from "../components/Badge";
import { statsData, staffData, activityLogs, transactionData } from "../constants/dashboardData";
import "../styles/dashboard.css";

export default function DashboardAdmin() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [currentStats, setCurrentStats] = useState(statsData);
  const [currentTransactions, setCurrentTransactions] = useState(transactionData);
  const [currentStaff, setCurrentStaff] = useState(staffData);
  const [currentLogs, setCurrentLogs] = useState(activityLogs);
  const [fineSummary, setFineSummary] = useState({
    persentaseLunas: 0,
    dendaLunas: 0,
    dendaBelumLunas: 0,
    kasusBelumlLunas: 0,
    totalPemasukan: 0
  });
  const [memberStats, setMemberStats] = useState({
    totalAnggota: 0,
    anggotaBulanIni: 0,
    sedangMeminjam: 0,
    memilikiDenda: 0,
    registrasiMingguIni: 0
  });
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      const [statsRes, transactionsRes, staffRes, logsRes, fineRes, memberRes, chartRes] = await Promise.allSettled([
        fetch('http://localhost:5000/api/dashboard/stats').then(r => r.json()),
        fetch('http://localhost:5000/api/dashboard/recent-transactions').then(r => r.json()),
        fetch('http://localhost:5000/api/dashboard/staff-activity').then(r => r.json()),
        fetch('http://localhost:5000/api/dashboard/activity-logs').then(r => r.json()),
        fetch('http://localhost:5000/api/dashboard/fine-summary').then(r => r.json()),
        fetch('http://localhost:5000/api/dashboard/member-stats').then(r => r.json()),
        fetch('http://localhost:5000/api/dashboard/chart-data').then(r => r.json())
      ]);
      
      if (statsRes.status === 'fulfilled') setCurrentStats(statsRes.value);
      if (transactionsRes.status === 'fulfilled') setCurrentTransactions(transactionsRes.value);
      if (staffRes.status === 'fulfilled') setCurrentStaff(staffRes.value);
      if (logsRes.status === 'fulfilled') setCurrentLogs(logsRes.value);
      if (fineRes.status === 'fulfilled') setFineSummary(fineRes.value);
      if (memberRes.status === 'fulfilled') setMemberStats(memberRes.value);
      if (chartRes.status === 'fulfilled') setChartData(chartRes.value);
      
    } catch (error) {
      console.log('Using fallback data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Dashboard">
        <div style={{ padding: "40px", textAlign: "center", color: "#8b92a5" }}>Memuat...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Dashboard">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "22px" }}>
            <div>
              <h2 style={{ fontWeight: 600, fontSize: "20px", color: "#1a1d23", margin: 0 }}>Selamat datang, Admin 👋</h2>
              <p style={{ color: "#8b92a5", fontSize: "13px", marginTop: "3px", margin: 0 }}>Ringkasan aktivitas perpustakaan hari ini.</p>
            </div>
            <Badge variant="success">
              <div style={{ width: "7px", height: "7px", background: "#22c55e", borderRadius: "50%", marginRight: "6px" }} />
              SYSTEM ONLINE
            </Badge>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px", marginBottom: "22px" }}>
            {currentStats.map((stat, i) => (
              <StatsCard key={i} {...stat} />
            ))}
          </div>

          <SectionHeader title="Aktivitas Terkini" />

          <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "14px", marginBottom: "14px" }}>
            <Card>
              <div className="card-header">
                <div className="card-title">Riwayat Transaksi Terbaru</div>
                <button className="card-link">Lihat Semua →</button>
              </div>
              <div style={{ maxHeight: "280px", overflowY: "auto" }}>
                <DataTable
                  headers={["Waktu", "Anggota", "Judul Buku", "Petugas", "Tipe"]}
                  data={currentTransactions}
                  renderRow={(d) => (
                    <tr style={{ cursor: "pointer", transition: "background 0.12s" }} onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"} onClick={() => navigate(`/dashboard/peminjaman/${d.id}`)}>
                      <td style={{ color: "#b0b7c3", fontSize: "12px", whiteSpace: "nowrap" }}>{d.waktu}</td>
                      <td>{d.nama}</td>
                      <td style={{ color: "#6b7280" }}>{d.buku}</td>
                      <td style={{ color: "#6b7280", fontSize: "12px" }}>{d.petugas}</td>
                      <td><Badge variant={d.variant} size="sm">{d.status}</Badge></td>
                    </tr>
                  )}
                />
              </div>
            </Card>

            <Card>
              <div className="card-header">
                <div className="card-title">Rekap Aktivitas Petugas Hari Ini</div>
                <button className="card-link">Lihat Semua →</button>
              </div>
              <DataTable
                headers={["Petugas", "Proses Pinjam", "Proses Kembali", "Tagih Denda", "Input Buku"]}
                data={currentStaff}
                renderRow={(p) => (
                  <tr style={{ cursor: "pointer", transition: "background 0.12s" }} onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"} onClick={() => navigate(`/dashboard/users/${p.id}`)}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <div style={{ width: "26px", height: "26px", background: p.bg, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: 600, color: p.color }}>{p.init}</div>
                        {p.nama}
                      </div>
                    </td>
                    <td style={{ color: "#2563eb", fontWeight: 600 }}>{p.pinjam}</td>
                    <td style={{ color: "#16a34a", fontWeight: 600 }}>{p.kembali}</td>
                    <td style={{ color: "#ef4444", fontWeight: 600 }}>{p.denda}</td>
                    <td style={{ color: "#6b7280" }}>{p.input}</td>
                  </tr>
                )}
              />
              <div style={{ marginTop: "12px", paddingTop: "12px", borderTop: "1px solid #f3f4f6", display: "flex", gap: "16px", fontSize: "12px" }}>
                <span style={{ color: "#8b92a5" }}>Total hari ini:</span>
                <span style={{ fontWeight: 600, color: "#2563eb" }}>{currentStaff.reduce((sum, s) => sum + s.pinjam, 0)} diproses</span>
                <span style={{ fontWeight: 600, color: "#16a34a" }}>{currentStaff.reduce((sum, s) => sum + s.kembali, 0)} dikembalikan</span>
                <span style={{ fontWeight: 600, color: "#ef4444" }}>{currentStaff.reduce((sum, s) => sum + s.denda, 0)} ditagih</span>
              </div>
            </Card>
          </div>

          <SectionHeader title="Grafik & Ringkasan" />

          <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: "14px", marginBottom: "14px", alignItems: "start" }}>
            <Card>
              <div className="card-header">
                <div className="card-title">Tren Peminjaman & Pengembalian</div>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "11px", color: "#8b92a5" }}>
                    <div style={{ width: "14px", height: "3px", background: "#2563eb", borderRadius: "2px" }} />Dipinjam
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "11px", color: "#8b92a5" }}>
                    <div style={{ width: "14px", height: "3px", background: "#10b981", borderRadius: "2px" }} />Dikembalikan
                  </div>
                </div>
              </div>
              <div style={{ padding: "0 0 0 32px", marginBottom: "8px" }}>
                <div style={{ position: "relative", height: "140px" }}>
                  {/* Y-axis */}
                  <div style={{ position: "absolute", left: "-32px", top: "0", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", paddingTop: "4px", paddingBottom: "4px" }}>
                    <span style={{ fontSize: "10px", color: "#b0b7c3", lineHeight: 1 }}>30</span>
                    <span style={{ fontSize: "10px", color: "#b0b7c3", lineHeight: 1 }}>20</span>
                    <span style={{ fontSize: "10px", color: "#b0b7c3", lineHeight: 1 }}>10</span>
                    <span style={{ fontSize: "10px", color: "#b0b7c3", lineHeight: 1 }}>0</span>
                  </div>
                  {/* Chart */}
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ width: "100%", height: "100%", display: "block" }}>
                    <defs>
                      <linearGradient id="gradBlue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563eb" stopOpacity="0.12" />
                        <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    {/* Grid */}
                    <line x1="0" y1="0" x2="100" y2="0" stroke="#f3f4f6" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                    <line x1="0" y1="33.33" x2="100" y2="33.33" stroke="#f3f4f6" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                    <line x1="0" y1="66.66" x2="100" y2="66.66" stroke="#f3f4f6" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                    <line x1="0" y1="100" x2="100" y2="100" stroke="#f3f4f6" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                    
                    {chartData.length > 0 ? (
                      <>
                        {/* Dynamic chart based on real data */}
                        {(() => {
                          const maxValue = Math.max(...chartData.map(d => Math.max(d.dipinjam, d.dikembalikan)), 1);
                          const borrowPath = chartData.map((d, i) => {
                            const x = (i / (chartData.length - 1)) * 100;
                            const y = 100 - (d.dipinjam / maxValue) * 100;
                            return `${i === 0 ? 'M' : 'L'}${x},${y}`;
                          }).join(' ');
                          const returnPath = chartData.map((d, i) => {
                            const x = (i / (chartData.length - 1)) * 100;
                            const y = 100 - (d.dikembalikan / maxValue) * 100;
                            return `${i === 0 ? 'M' : 'L'}${x},${y}`;
                          }).join(' ');
                          const areaPath = borrowPath + ' L100,100 L0,100 Z';
                          
                          return (
                            <>
                              <path d={areaPath} fill="url(#gradBlue)" />
                              <path d={borrowPath} fill="none" stroke="#2563eb" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
                              <path d={returnPath} fill="none" stroke="#10b981" strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="4 2" />
                            </>
                          );
                        })()} 
                      </>
                    ) : (
                      <>
                        {/* Static fallback chart */}
                        <path d="M0,60 L12.5,55 L25,48 L37.5,42 L50,52 L62.5,38 L75,32 L87.5,28 L100,25 L100,100 L0,100 Z" fill="url(#gradBlue)" />
                        <path d="M0,60 L12.5,55 L25,48 L37.5,42 L50,52 L62.5,38 L75,32 L87.5,28 L100,25" fill="none" stroke="#2563eb" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
                        <path d="M0,70 L12.5,66 L25,60 L37.5,55 L50,64 L62.5,52 L75,48 L87.5,42 L100,38" fill="none" stroke="#10b981" strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="4 2" />
                        <circle cx="100" cy="25" r="1.2" fill="#2563eb" vectorEffect="non-scaling-stroke" />
                        <circle cx="100" cy="38" r="1" fill="#10b981" vectorEffect="non-scaling-stroke" />
                      </>
                    )}
                  </svg>
                </div>
                {/* X-axis */}
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: "8px" }}>
                  {chartData.length > 0 ? chartData.map((item, i) => (
                    <span key={i} style={{ fontSize: "10px", color: "#b0b7c3" }}>{item.label}</span>
                  )) : (
                    <>
                      <span style={{ fontSize: "10px", color: "#b0b7c3" }}>1 Jan</span>
                      <span style={{ fontSize: "10px", color: "#b0b7c3" }}>8 Jan</span>
                      <span style={{ fontSize: "10px", color: "#b0b7c3" }}>15 Jan</span>
                      <span style={{ fontSize: "10px", color: "#b0b7c3" }}>22 Jan</span>
                      <span style={{ fontSize: "10px", color: "#b0b7c3" }}>5 Feb</span>
                      <span style={{ fontSize: "10px", color: "#b0b7c3" }}>12 Feb</span>
                      <span style={{ fontSize: "10px", color: "#b0b7c3" }}>19 Feb</span>
                      <span style={{ fontSize: "10px", color: "#b0b7c3" }}>24 Feb</span>
                    </>
                  )}
                </div>
              </div>
            </Card>

            <Card>
              <div className="card-header">
                <div className="card-title">Ringkasan Denda</div>
                <button className="card-link">Laporan →</button>
              </div>
              <div style={{ marginBottom: "14px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                  <span style={{ fontSize: "12px", color: "#8b92a5" }}>Persentase denda lunas bulan ini</span>
                  <span style={{ fontSize: "12px", fontWeight: 600, color: "#1a1d23" }}>{fineSummary.persentaseLunas}% lunas</span>
                </div>
                <div style={{ height: "6px", background: "#f3f4f6", borderRadius: "10px", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${fineSummary.persentaseLunas}%`, background: "linear-gradient(90deg,#10b981,#34d399)", borderRadius: "10px" }} />
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "8px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "8px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                    <span style={{ fontSize: "12.5px", color: "#15803d", fontWeight: 500 }}>Denda Lunas</span>
                  </div>
                  <span style={{ fontSize: "14px", fontWeight: 700, color: "#16a34a" }}>Rp {fineSummary.dendaLunas.toLocaleString()}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", background: "#fff1f2", border: "1px solid #fecdd3", borderRadius: "8px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                    <span style={{ fontSize: "12.5px", color: "#dc2626", fontWeight: 500 }}>Denda Belum Lunas ({fineSummary.kasusBelumlLunas} kasus)</span>
                  </div>
                  <span style={{ fontSize: "14px", fontWeight: 700, color: "#ef4444" }}>Rp {fineSummary.dendaBelumLunas.toLocaleString()}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", background: "#f9fafb", border: "1px solid #e8eaed", borderRadius: "8px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
                    <span style={{ fontSize: "12.5px", color: "#6b7280", fontWeight: 500 }}>Total Pemasukan Denda</span>
                  </div>
                  <span style={{ fontSize: "14px", fontWeight: 700, color: "#1a1d23" }}>Rp {fineSummary.totalPemasukan.toLocaleString()}</span>
                </div>
              </div>
            </Card>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: "14px", marginBottom: "14px", alignItems: "start" }}>
            <Card>
              <div className="card-header">
                <div className="card-title">Log Aktivitas Sistem</div>
                <button className="card-link">Semua →</button>
              </div>
              <div style={{ maxHeight: "240px", overflowY: "auto", paddingRight: "8px" }}>
                {currentLogs.map((log, i) => (
                  <div key={i} style={{ padding: "10px 0", borderBottom: i < activityLogs.length - 1 ? "1px solid #f3f4f6" : "none" }}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
                      <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: log.color, marginTop: "6px", flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "3px" }}>
                          <span style={{ fontSize: "10.5px", fontWeight: 600, color: log.color, textTransform: "uppercase", letterSpacing: "0.3px" }}>{log.role}</span>
                          <span style={{ fontSize: "10px", color: "#d1d5db" }}>•</span>
                          <span style={{ fontSize: "11px", color: "#6b7280" }}>{log.actor}</span>
                          <span style={{ fontSize: "10px", color: "#b0b7c3", marginLeft: "auto" }}>{log.time}</span>
                        </div>
                        <p style={{ fontSize: "12px", fontWeight: 500, color: "#1a1d23", margin: "0 0 3px 0", lineHeight: 1.4 }}>{log.action}</p>
                        <div style={{ fontSize: "11px", color: "#8b92a5", lineHeight: 1.3 }}>
                          {log.target && <span>→ {log.target}</span>}
                          {log.book && <span> • {log.book}</span>}
                          {log.amount && <span>→ {log.amount}</span>}
                          {log.qty && <span> • {log.qty}</span>}
                          {log.count && <span>→ {log.count}</span>}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <div className="card-header">
                <div className="card-title">Statistik Anggota</div>
                <button className="card-link">Detail →</button>
              </div>
              <div style={{ padding: "14px", background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: "8px", marginBottom: "14px" }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginBottom: "4px" }}>
                  <div style={{ fontSize: "28px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px", lineHeight: 1 }}>{memberStats.totalAnggota}</div>
                  <div style={{ fontSize: "13px", fontWeight: 600, color: "#16a34a" }}>↑ +{memberStats.anggotaBulanIni}</div>
                </div>
                <div style={{ fontSize: "12px", color: "#6b7280" }}>Total Anggota Terdaftar · Bulan Ini</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 12px", background: "#f9fafb", border: "1px solid #f3f4f6", borderRadius: "7px" }}>
                  <span style={{ fontSize: "12.5px", color: "#6b7280" }}>Sedang Meminjam</span>
                  <span style={{ fontSize: "13px", fontWeight: 600, color: "#1a1d23" }}>{memberStats.sedangMeminjam}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 12px", background: "#f9fafb", border: "1px solid #f3f4f6", borderRadius: "7px" }}>
                  <span style={{ fontSize: "12.5px", color: "#6b7280" }}>Memiliki Denda</span>
                  <span style={{ fontSize: "13px", fontWeight: 600, color: "#1a1d23" }}>{memberStats.memilikiDenda}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 12px", background: "#f9fafb", border: "1px solid #f3f4f6", borderRadius: "7px" }}>
                  <span style={{ fontSize: "12.5px", color: "#6b7280" }}>Registrasi Minggu Ini</span>
                  <span style={{ fontSize: "13px", fontWeight: 600, color: "#16a34a" }}>+{memberStats.registrasiMingguIni}</span>
                </div>
              </div>
            </Card>
          </div>
    </DashboardLayout>
  );
}
