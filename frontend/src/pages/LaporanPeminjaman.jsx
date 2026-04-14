import { useNavigate } from "react-router-dom";
import { useLaporanPeminjaman } from "../hooks/useLaporanPeminjaman";
import DashboardLayout from "../layouts/DashboardLayout";
import TrendChart from "../components/charts/TrendChart";

const STATUS_BADGE = {
  dipinjam:    { label: 'Dipinjam',    bg: '#fff7ed', color: '#d97706' },
  dikembalikan:{ label: 'Dikembalikan',bg: '#f0fdf4', color: '#16a34a' },
  terlambat:   { label: 'Terlambat',   bg: '#fff1f2', color: '#ef4444' },
};

export default function LaporanPeminjaman() {
  const navigate = useNavigate();
  const {
    period, setPeriod, statusFilter, setStatusFilter,
    page, setPage, stats, trendData, rows, topBorrowers,
    totalPages, totalRows, loading, exportExcel, exportPDF,
    refreshData
  } = useLaporanPeminjaman();

  // Derived data untuk chart tambahan
  const statusDistribution = [
    { name: 'Dipinjam', value: stats.aktif, color: '#d97706' },
    { name: 'Dikembalikan', value: stats.selesai, color: '#16a34a' },
    { name: 'Terlambat', value: stats.terlambat, color: '#ef4444' }
  ];

  const channelDistribution = [
    { name: 'Online', value: stats.online || 0, color: '#2563eb' },
    { name: 'Offline', value: stats.offline || 0, color: '#8b5cf6' }
  ];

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
          <button key={tab.id} onClick={() => navigate(tab.path)} style={{
            padding: "12px 20px", border: "none",
            background: tab.id === "borrowing" ? "#2563eb" : "transparent",
            fontSize: "13px", fontWeight: 500,
            color: tab.id === "borrowing" ? "white" : "#6b7280",
            cursor: "pointer", fontFamily: "Inter, sans-serif", flex: 1
          }}>{tab.label}</button>
        ))}
      </div>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: 600, color: "#1a1d23", margin: 0 }}>Laporan Peminjaman</h2>
          <p style={{ fontSize: "13px", color: "#8b92a5", margin: 0 }}>Data dan tren peminjaman buku perpustakaan.</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button onClick={refreshData} style={{ padding: "8px 14px", border: "1px solid #e8eaed", borderRadius: "8px", background: "#fff", fontSize: "12.5px", fontWeight: 500, color: "#6b7280", cursor: "pointer" }}>Refresh</button>
          <button onClick={exportExcel} style={{ padding: "8px 14px", border: "1px solid #e8eaed", borderRadius: "8px", background: "#fff", fontSize: "12.5px", fontWeight: 500, color: "#16a34a", cursor: "pointer" }}>
            Export Excel
          </button>
          <button onClick={exportPDF} style={{ padding: "8px 14px", border: "1px solid #e8eaed", borderRadius: "8px", background: "#fff", fontSize: "12.5px", fontWeight: 500, color: "#ef4444", cursor: "pointer" }}>
            Export PDF
          </button>

          <div style={{ display: "flex", border: "1px solid #e8eaed", borderRadius: "8px", overflow: "hidden", background: "#fff" }}>
            {[{ label: '7 Hari', value: '7' }, { label: '1 Bulan', value: '30' }, { label: '3 Bulan', value: '90' }, { label: '1 Tahun', value: '365' }].map((p) => (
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

      {/* Enhanced Stats with better insights */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "20px" }}>
        {[
          { 
            label: "Total Peminjaman", 
            value: stats.total, 
            bg: "#eff6ff", 
            color: "#2563eb",
            trend: stats.totalTrend,
            trendLabel: "vs periode lalu"
          },
          { 
            label: "Sedang Dipinjam", 
            value: stats.aktif, 
            bg: "#fff7ed", 
            color: "#d97706",
            trend: stats.aktiveTrend,
            trendLabel: "buku aktif"
          },
          { 
            label: "Selesai", 
            value: stats.selesai, 
            bg: "#f0fdf4", 
            color: "#16a34a",
            trend: stats.selesaiTrend,
            trendLabel: "completion rate"
          },
          { 
            label: "Terlambat", 
            value: stats.terlambat, 
            bg: "#fff1f2", 
            color: "#ef4444",
            trend: stats.terlambatTrend,
            trendLabel: "perlu perhatian"
          }
        ].map((s, i) => (
          <div key={i} style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", padding: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "40px", height: "40px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: s.bg, fontSize: "18px" }}></div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: "24px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px", marginBottom: "2px" }}>
                {loading ? '—' : s.value?.toLocaleString('id') || '0'}
              </div>
              <div style={{ fontSize: "11.5px", color: "#8b92a5", marginBottom: "4px" }}>{s.label}</div>
              {s.trend !== undefined && (
                <div style={{ 
                  fontSize: "10px", 
                  fontWeight: 600, 
                  color: s.trend > 0 ? "#16a34a" : s.trend < 0 ? "#ef4444" : "#8b92a5",
                  display: "flex",
                  alignItems: "center",
                  gap: "2px"
                }}>
                  {s.trend > 0 ? '↗' : s.trend < 0 ? '↘' : '→'} 
                  {Math.abs(s.trend || 0)}% {s.trendLabel}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "20px", marginBottom: "20px" }}>
        {/* Top Borrowers - Fixed Height with Internal Scroll */}
        <div style={{ 
          background: "#fff", 
          border: "1px solid #e8eaed", 
          borderRadius: "12px", 
          overflow: "hidden", 
          height: "450px", 
          display: "flex", 
          flexDirection: "column" 
        }}>
          {/* Fixed Header */}
          <div style={{ 
            padding: "16px 20px", 
            borderBottom: "1px solid #f3f4f6", 
            display: "flex", 
            alignItems: "center", 
            gap: "10px", 
            flexShrink: 0,
            background: "#fff",
            zIndex: 1
          }}>
            <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#fef3c7" }}></div>
            <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Top Peminjam</div>
          </div>
          
          {/* Scrollable Content */}
          <div style={{ 
            flex: 1,
            overflow: "hidden",
            position: "relative"
          }}>
            <div style={{
              height: "100%",
              overflowY: "auto",
              overflowX: "hidden",
              padding: "16px 20px",
              scrollBehavior: "smooth"
            }}>
              {(loading ? Array(15).fill({}) : (topBorrowers || [])).map((borrower, i) => {
                const getInitials = (name) => {
                  if (!name) return '?';
                  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
                };
                
                // Check for photo profile dengan berbagai kemungkinan field
                const photoUrl = borrower.photo_profile || borrower.photoProfile || borrower.avatar || borrower.photo || borrower.profile_picture || borrower.image;
                const hasPhoto = photoUrl && photoUrl !== '' && photoUrl !== null && photoUrl !== 'null';
                
                // Construct full URL for photo
                const fullPhotoUrl = hasPhoto ? `http://localhost:5000${photoUrl}` : null;
                
                // Debug photo profile - log untuk debugging
                if (borrower.nama && borrower.nama.toLowerCase().includes('satria')) {
                  console.log('🔍 Satria Bayu Nagara data:', {
                    nama: borrower.nama,
                    photo_profile: borrower.photo_profile,
                    photoProfile: borrower.photoProfile,
                    avatar: borrower.avatar,
                    photo: borrower.photo,
                    fullData: JSON.stringify(borrower, null, 2)
                  });
                  console.log('🖼️ Photo URL check:', {
                    original: borrower.photo_profile,
                    hasPhoto: hasPhoto,
                    fullPhotoUrl: fullPhotoUrl
                  });
                }
                
                if (borrower.nama && borrower.nama.toLowerCase().includes('ahmad')) {
                  console.log('🔍 Ahmad Rizki data:', {
                    nama: borrower.nama,
                    photo_profile: borrower.photo_profile,
                    hasPhoto: hasPhoto,
                    fullPhotoUrl: fullPhotoUrl,
                    fullData: JSON.stringify(borrower, null, 2)
                  });
                }
                
                return (
                  <div key={i} style={{ 
                    display: "flex", 
                    alignItems: "center", 
                    gap: "10px", 
                    padding: "10px", 
                    marginBottom: "8px",
                    borderRadius: "8px", 
                    background: i === 0 ? "#fef3c7" : "#f9fafb",
                    border: i === 0 ? "1px solid #f59e0b" : "1px solid #e5e7eb",
                    transition: "all 0.2s ease"
                  }}>
                    {/* Rank Number */}
                    <div style={{ 
                      fontSize: "14px", 
                      fontWeight: 700,
                      minWidth: "20px",
                      textAlign: "center",
                      color: i === 0 ? "#d97706" : i === 1 ? "#6b7280" : i === 2 ? "#b45309" : "#8b92a5"
                    }}>
                      #{i + 1}
                    </div>
                    
                    {/* Avatar */}
                    <div style={{ 
                      width: "32px", 
                      height: "32px", 
                      borderRadius: "50%", 
                      background: !hasPhoto ? `linear-gradient(135deg, ${['#3b82f6', '#10b981', '#8b5cf6', '#ec4899'][i % 4]}, ${['#1d4ed8', '#059669', '#7c3aed', '#db2777'][i % 4]})` : "#f3f4f6",
                      display: "flex", 
                      alignItems: "center", 
                      justifyContent: "center", 
                      fontSize: "11px", 
                      fontWeight: 700, 
                      color: hasPhoto ? "transparent" : "#fff",
                      flexShrink: 0,
                      border: "2px solid #fff",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                      position: "relative",
                      overflow: "hidden"
                    }}>
                      {hasPhoto ? (
                        <img 
                          src={fullPhotoUrl} 
                          alt={borrower.nama}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            borderRadius: "50%"
                          }}
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      
                      <div style={{
                        position: hasPhoto ? "absolute" : "static",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        display: hasPhoto ? "none" : "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "11px",
                        fontWeight: 700,
                        color: "#fff"
                      }}>
                        {loading ? '?' : getInitials(borrower.nama)}
                      </div>
                    </div>
                    
                    {/* Profile Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ 
                        fontSize: "13px", 
                        fontWeight: 600, 
                        color: "#1a1d23", 
                        overflow: "hidden", 
                        textOverflow: "ellipsis", 
                        whiteSpace: "nowrap",
                        marginBottom: "2px"
                      }}>
                        {loading ? '—' : borrower.nama || 'N/A'}
                      </div>
                      <div style={{ 
                        fontSize: "11px", 
                        color: "#8b92a5",
                        fontWeight: 400
                      }}>
                        {loading ? '—' : borrower.nomor_anggota || 'N/A'}
                      </div>
                    </div>
                    
                    {/* Stats */}
                    <div style={{ 
                      textAlign: "right",
                      flexShrink: 0
                    }}>
                      <div style={{ 
                        fontSize: "14px", 
                        fontWeight: 700, 
                        color: "#2563eb",
                        lineHeight: 1
                      }}>
                        {loading ? '—' : borrower.total_pinjam || 0}
                      </div>
                    </div>
                  </div>
                );
              })}
              
              {/* End indicator */}
              {!loading && topBorrowers && topBorrowers.length > 0 && (
                <div style={{
                  textAlign: "center",
                  padding: "12px 8px",
                  fontSize: "11px",
                  color: "#8b92a5",
                  fontStyle: "italic",
                  borderTop: "1px dashed #e5e7eb",
                  marginTop: "8px"
                }}>
                  — Total {topBorrowers.length} peminjam teratas —
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Stacked Small Cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Status Distribution */}
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
            <div style={{ padding: "20px 24px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ width: "36px", height: "36px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", background: "#f0fdf4" }}></div>
              <div style={{ fontSize: "16px", fontWeight: 600, color: "#1a1d23" }}>Distribusi Status</div>
            </div>
            <div style={{ padding: "20px 24px" }}>
              {statusDistribution.map((item, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: i < statusDistribution.length - 1 ? "16px" : "0" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: item.color }}></div>
                    <span style={{ fontSize: "14px", color: "#374151" }}>{item.name}</span>
                  </div>
                  <span style={{ fontSize: "16px", fontWeight: 600, color: "#1a1d23" }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Channel Distribution */}
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
            <div style={{ padding: "20px 24px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ width: "36px", height: "36px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", background: "#eff6ff" }}></div>
              <div style={{ fontSize: "16px", fontWeight: 600, color: "#1a1d23" }}>Kanal Peminjaman</div>
            </div>
            <div style={{ padding: "20px 24px" }}>
              {channelDistribution.map((item, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: i < channelDistribution.length - 1 ? "16px" : "0" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: item.color }}></div>
                    <span style={{ fontSize: "14px", color: "#374151" }}>{item.name}</span>
                  </div>
                  <span style={{ fontSize: "16px", fontWeight: 600, color: "#1a1d23" }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden", marginBottom: "20px" }}>
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#eff6ff" }}></div>
            <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Tren Peminjaman</div>
          </div>
          <button 
            onClick={() => navigate("/dashboard/analytics-buku/peminjaman")}
            style={{ 
              padding: "6px 12px", 
              border: "1px solid #e8eaed", 
              borderRadius: "6px", 
              background: "#fff", 
              fontSize: "11px", 
              fontWeight: 500, 
              color: "#2563eb", 
              cursor: "pointer",
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              gap: "4px"
            }}
            onMouseEnter={(e) => {
              e.target.style.background = "#2563eb";
              e.target.style.color = "white";
              e.target.style.borderColor = "#2563eb";
            }}
            onMouseLeave={(e) => {
              e.target.style.background = "#fff";
              e.target.style.color = "#2563eb";
              e.target.style.borderColor = "#e8eaed";
            }}
          >
            Lihat Detail
          </button>
        </div>
        <div style={{ padding: "16px 20px 12px" }}>
          <TrendChart data={trendData} color="#2563eb" height={240} label="peminjaman" />
        </div>
      </div>



      {/* Table */}
      <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#f5f3ff" }}></div>
            <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>
              Riwayat Peminjaman
              <span style={{ fontSize: "12px", fontWeight: 400, color: "#8b92a5", marginLeft: "8px" }}>({totalRows} data)</span>
            </div>
          </div>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            style={{ padding: "6px 10px", border: "1px solid #e8eaed", borderRadius: "6px", fontSize: "12.5px", color: "#374151", background: "#fff", cursor: "pointer" }}
          >
            <option value="">Semua Status</option>
            <option value="dipinjam">Dipinjam</option>
            <option value="dikembalikan">Dikembalikan</option>
            <option value="terlambat">Terlambat</option>
          </select>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
            <thead>
              <tr style={{ background: "#f9fafb" }}>
                {["No", "Anggota", "Judul Buku", "Tgl Pinjam", "Tgl Kembali", "Dikembalikan", "Kanal", "Status", "Denda"].map((h, i) => (
                  <th key={i} style={{ padding: "10px 14px", textAlign: "left", fontSize: "11.5px", fontWeight: 600, color: "#6b7280", borderBottom: "1px solid #f3f4f6", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} style={{ padding: "40px", textAlign: "center", color: "#8b92a5" }}>Memuat data...</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={9} style={{ padding: "40px", textAlign: "center", color: "#8b92a5" }}>Tidak ada data</td></tr>
              ) : (
                rows.map((row, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid #f3f4f6" }}>
                    <td style={{ padding: "12px 14px", fontSize: "12px", color: "#374151" }}>{(page - 1) * 15 + i + 1}</td>
                    <td style={{ padding: "12px 14px", fontSize: "12px", color: "#374151" }}>{row.anggota}</td>
                    <td style={{ padding: "12px 14px", fontSize: "12px", color: "#374151", maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{row.judul}</td>
                    <td style={{ padding: "12px 14px", fontSize: "12px", color: "#374151" }}>{row.tanggal_pinjam}</td>
                    <td style={{ padding: "12px 14px", fontSize: "12px", color: "#374151" }}>{row.tanggal_kembali}</td>
                    <td style={{ padding: "12px 14px", fontSize: "12px", color: "#374151" }}>{row.tanggal_dikembalikan || '-'}</td>
                    <td style={{ padding: "12px 14px", fontSize: "12px" }}>
                      <span style={{ 
                        padding: "4px 8px", 
                        borderRadius: "12px", 
                        fontSize: "11px", 
                        fontWeight: 500,
                        background: row.kanal === 'online' ? '#eff6ff' : '#f3f4f6',
                        color: row.kanal === 'online' ? '#2563eb' : '#6b7280'
                      }}>
                        {row.kanal}
                      </span>
                    </td>
                    <td style={{ padding: "12px 14px", fontSize: "12px" }}>
                      <span style={{ 
                        padding: "4px 8px", 
                        borderRadius: "12px", 
                        fontSize: "11px", 
                        fontWeight: 500,
                        background: STATUS_BADGE[row.status]?.bg || '#f3f4f6',
                        color: STATUS_BADGE[row.status]?.color || '#6b7280'
                      }}>
                        {STATUS_BADGE[row.status]?.label || row.status}
                      </span>
                    </td>
                    <td style={{ padding: "12px 14px", fontSize: "12px", color: row.denda > 0 ? "#ef4444" : "#6b7280", fontWeight: row.denda > 0 ? 600 : 400 }}>
                      {row.denda > 0 ? `Rp ${row.denda.toLocaleString('id')}` : '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ padding: "16px 20px", borderTop: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ fontSize: "12px", color: "#8b92a5" }}>
              Halaman {page} dari {totalPages} ({totalRows} total)
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button 
                onClick={() => setPage(Math.max(1, page - 1))} 
                disabled={page === 1}
                style={{ 
                  padding: "6px 12px", 
                  border: "1px solid #e8eaed", 
                  borderRadius: "6px", 
                  background: page === 1 ? "#f9fafb" : "#fff", 
                  fontSize: "12px", 
                  color: page === 1 ? "#9ca3af" : "#374151", 
                  cursor: page === 1 ? "not-allowed" : "pointer" 
                }}
              >
                Sebelumnya
              </button>
              <button 
                onClick={() => setPage(Math.min(totalPages, page + 1))} 
                disabled={page === totalPages}
                style={{ 
                  padding: "6px 12px", 
                  border: "1px solid #e8eaed", 
                  borderRadius: "6px", 
                  background: page === totalPages ? "#f9fafb" : "#fff", 
                  fontSize: "12px", 
                  color: page === totalPages ? "#9ca3af" : "#374151", 
                  cursor: page === totalPages ? "not-allowed" : "pointer" 
                }}
              >
                Selanjutnya
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
} 