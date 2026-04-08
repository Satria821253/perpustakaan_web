import { DashboardSidebarPetugas, DashboardTopbar } from "../components/layout";
import { Avatar, Chip } from "../components/common";
import { StatCardPetugas, AlertBanner, QuickActionButton } from "../components/dashboard";
import { useNavigate } from "react-router-dom";
import { useDashboardPetugas } from "../hooks/useDashboardPetugas";
import "../styles/dashboard.css";

export default function DashboardPetugas() {
  const navigate = useNavigate();
  const {
    loading, user, stats, recentTransactions, requestPerpanjangan,
    dendaAktif, availableBooks, statsData
  } = useDashboardPetugas();

  if (loading) {
    return (
      <div className="dashboard-container">
        <DashboardSidebarPetugas />
        <div className="main">
          <DashboardTopbar title="Dashboard" />
          <div className="content">
            <div style={{ padding: "40px", textAlign: "center", color: "#8b92a5" }}>Memuat...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <DashboardSidebarPetugas />
      <div className="main">
        <DashboardTopbar title="Dashboard" />
        <div className="content">
          <div style={{ marginBottom: "16px" }}>
            <h2 style={{ fontWeight: 600, fontSize: "20px", color: "#1a1d23", margin: 0 }}>
              Selamat datang, {user?.nama || "Petugas"} 👋
            </h2>
            <p style={{ color: "#8b92a5", fontSize: "13px", marginTop: "3px", margin: 0 }}>
              Ringkasan aktivitas peminjaman hari ini — Selasa, 24 Februari 2026.
            </p>
          </div>

          {/* Alert Banner - Dinamis dari data denda aktif */}
          {dendaAktif.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <AlertBanner
                type="warning"
                title={`${dendaAktif[0].nama} — ${dendaAktif[0].tipe === 'hilang' ? 'buku hilang' : `terlambat ${dendaAktif[0].hari} hari`}`}
                message={`${dendaAktif[0].buku} · Denda Rp ${dendaAktif[0].amount.toLocaleString('id')}`}
                action="Lihat Detail"
                onActionClick={() => navigate('/dashboard/petugas/denda')}
              />
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "20px" }}>
            {statsData.map((stat, i) => (
              <StatCardPetugas key={i} {...stat} />
            ))}
          </div>

          <div style={{ marginBottom: "20px" }}>
            <div style={{ fontSize: "13.5px", fontWeight: 600, color: "#1a1d23", marginBottom: "12px" }}>Aksi Cepat</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "10px" }}>
              {[
                { key: "pinjam-offline", label: "Pinjam Baru", sub: "Offline", color: "#2563eb", bg: "#eff6ff", path: "/dashboard/petugas/pinjam-offline", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><line x1="12" y1="9" x2="12" y2="15"/><line x1="9" y1="12" x2="15" y2="12"/></svg> },
                { key: "kembali-offline", label: "Pengembalian", sub: "Offline", color: "#16a34a", bg: "#f0fdf4", path: "/dashboard/petugas/kembali-offline", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><polyline points="9 10 12 13 15 10"/></svg> },
                { key: "perpanjangan", label: "Perpanjangan", sub: "Request", color: "#d97706", bg: "#fffbeb", path: "/dashboard/petugas/perpanjangan", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> },
                { key: "denda", label: "Bayar Denda", sub: "Terlambat/Hilang", color: "#ef4444", bg: "#fff1f2", path: "/dashboard/petugas/denda", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg> },
              ].map((qa) => (
                <QuickActionButton
                  key={qa.key}
                  label={qa.label}
                  subtitle={qa.sub}
                  icon={qa.icon}
                  color={qa.color}
                  bg={qa.bg}
                  onClick={() => navigate(qa.path)}
                />
              ))}
            </div>
          </div>

          <div style={{ fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.6px", color: "#b0b7c3", margin: "20px 0 12px", display: "flex", alignItems: "center", gap: 8 }}>
            Menunggu Konfirmasi
            <div style={{ flex: 1, height: 1, background: "#e8eaed" }} />
          </div>

          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: 12, overflow: "hidden", marginBottom: 16 }}>
            <div style={{ padding: "14px 18px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 13.5, fontWeight: 600, color: "#1a1d23" }}>Request Perpanjangan</span>
                <Chip color="blue">{requestPerpanjangan.filter(r => r.status === 'pending').length} baru</Chip>
              </div>
              <button onClick={() => navigate("/dashboard/petugas/perpanjangan")} style={{ fontSize: 12, color: "#2563eb", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", fontWeight: 500 }}>Lihat semua</button>
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {["Anggota", "Judul Buku", "Tgl Pinjam", "Jatuh Tempo", "Perpanjangan", "Request", "Status", "Aksi"].map(h => (
                    <th key={h} style={{ padding: "10px 16px", textAlign: h === "Perpanjangan" || h === "Status" || h === "Aksi" ? "center" : "left", fontSize: 11, fontWeight: 600, color: "#b0b7c3", textTransform: "uppercase", letterSpacing: "0.5px", background: "#f9fafb", borderBottom: "1px solid #f3f4f6" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {requestPerpanjangan.slice(0, 2).map((r, i) => (
                  <tr key={i} style={{ borderBottom: i < 1 ? "1px solid #f9fafb" : "none", transition: "background 0.12s" }} onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                        <Avatar name={r.nama} photo={r.photo} size={30} />
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 500, color: "#1a1d23" }}>{r.nama}</div>
                          <div style={{ fontSize: 11, color: "#8b92a5" }}>{r.idAnggota}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: "#1a1d23" }}>{r.buku}</div>
                      <div style={{ fontSize: 11, color: "#8b92a5", marginTop: 2 }}>+{r.durasiHari} hari</div>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 12, color: "#6b7280" }}>{r.tglPinjam}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ fontSize: 12, fontWeight: 500, color: "#1a1d23" }}>{r.jatuhTempo}</div>
                      <div style={{ fontSize: 10.5, color: "#16a34a", marginTop: 2 }}>→ {r.jatuhTempoBaru}</div>
                    </td>
                    <td style={{ padding: "12px 16px", textAlign: "center" }}>
                      <span style={{ display: "inline-flex", padding: "3px 8px", borderRadius: 5, fontSize: 11.5, fontWeight: 600, background: "#f0fdf4", color: "#16a34a" }}>{r.perpanjangan}</span>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ fontSize: 12, color: "#1a1d23" }}>Hari ini</div>
                      <div style={{ fontSize: 11, color: "#8b92a5" }}>{r.waktu}</div>
                    </td>
                    <td style={{ padding: "12px 16px", textAlign: "center" }}>
                      {r.status === 'approved' ? (
                        <Chip color="green">✓ Disetujui</Chip>
                      ) : r.status === 'rejected' ? (
                        <Chip color="red">✗ Ditolak</Chip>
                      ) : r.hasDenda ? (
                        <span style={{ display: "inline-flex", padding: "3px 8px", borderRadius: 5, fontSize: 11, fontWeight: 600, background: "#fff1f2", color: "#ef4444" }}>⚠️ Denda</span>
                      ) : (
                        <span style={{ fontSize: 11, color: "#8b92a5" }}>—</span>
                      )}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      {r.status === 'pending' ? (
                        <div style={{ display: "flex", gap: 5, justifyContent: "center" }}>
                          <button 
                            onClick={() => navigate('/dashboard/petugas/perpanjangan')}
                            style={{ padding: "5px 12px", borderRadius: 6, fontSize: 12, fontWeight: 500, background: "#2563eb", color: "white", border: "none", cursor: "pointer", fontFamily: "inherit" }}
                          >
                            Setuju
                          </button>
                          <button 
                            onClick={() => navigate('/dashboard/petugas/perpanjangan')}
                            style={{ padding: "5px 10px", borderRadius: 6, fontSize: 12, background: "#fff", color: "#6b7280", border: "1px solid #e8eaed", cursor: "pointer", fontFamily: "inherit" }}
                          >
                            Tolak
                          </button>
                        </div>
                      ) : (
                        <div style={{ textAlign: "center", fontSize: 11, color: "#8b92a5" }}>—</div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.6px", color: "#b0b7c3", margin: "20px 0 12px", display: "flex", alignItems: "center", gap: 8 }}>
            Transaksi Hari Ini
            <div style={{ flex: 1, height: 1, background: "#e8eaed" }} />
          </div>

          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: 12, overflow: "hidden" }}>
              <div style={{ padding: "14px 18px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 13.5, fontWeight: 600, color: "#1a1d23" }}>Transaksi Hari Ini</span>
                <button onClick={() => navigate("/dashboard/petugas/riwayat")} style={{ fontSize: 12, color: "#2563eb", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", fontWeight: 500 }}>Lihat semua</button>
              </div>
              <div 
                className="transaction-scroll-container"
                style={{ 
                  maxHeight: "400px", 
                  overflowY: "auto"
                }}
              >
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead style={{ position: "sticky", top: 0, zIndex: 1 }}>
                    <tr>
                      {["Jam", "Anggota", "Buku", "Kanal", "Tipe", "Petugas", "Denda"].map(h => (
                        <th key={h} style={{ padding: "10px 16px", textAlign: h === "Denda" ? "right" : "left", fontSize: 11, fontWeight: 600, color: "#b0b7c3", textTransform: "uppercase", letterSpacing: "0.5px", background: "#f9fafb", borderBottom: "1px solid #f3f4f6" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {recentTransactions.map((t, i) => {
                      const chipTipe = (tipe) => {
                        const m = { pinjam:{color:"blue",label:"Pinjam"}, kembali:{color:"green",label:"Kembali"}, terlambat:{color:"red",label:"Terlambat"}, perpanjang:{color:"amber",label:"Perpanjang"} };
                        const c = m[tipe]||{color:"gray",label:tipe};
                        return <Chip color={c.color}>{c.label}</Chip>;
                      };
                      return (
                        <tr key={i} style={{ borderBottom: i < recentTransactions.length-1 ? "1px solid #f9fafb" : "none", cursor: "pointer", transition: "background 0.12s" }} onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"} onClick={() => navigate(`/dashboard/petugas/peminjaman/${t.id}`)}>
                          <td style={{ padding: "12px 16px", color: "#b0b7c3", fontSize: 12, whiteSpace: "nowrap" }}>{t.waktu}</td>
                          <td style={{ padding: "12px 16px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <Avatar name={t.nama} photo={t.photo} size={28} />
                              <div>
                                <div style={{ fontSize: 13, fontWeight: 500, color: "#1a1d23" }}>{t.nama}</div>
                                <div style={{ fontSize: 11, color: "#8b92a5" }}>{t.idPeminjaman}</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: "12px 16px", color: "#6b7280", fontSize: 12.5 }}>{t.buku}</td>
                          <td style={{ padding: "12px 16px" }}><Chip color={t.kanal==="online"?"green":"purple"}>{t.kanal==="online"?"Online":"Offline"}</Chip></td>
                          <td style={{ padding: "12px 16px" }}>{chipTipe(t.tipe)}</td>
                          <td style={{ padding: "12px 16px", fontSize: 12, color: "#6b7280" }}>{t.petugas}</td>
                          <td style={{ padding: "12px 16px", textAlign: "right" }}>
                            {t.denda ? (
                              <span style={{ fontSize: 12, fontWeight: 600, color: "#ef4444" }}>Rp {t.denda.toLocaleString()}</span>
                            ) : (
                              <span style={{ fontSize: 11, color: "#d1d5db" }}>—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
        </div>
      </div>
    </div>
  );
}
