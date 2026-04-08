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
    page, setPage, stats, trendData, rows,
    totalPages, totalRows, loading, exportExcel, exportPDF
  } = useLaporanPeminjaman();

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
          <button onClick={exportExcel} style={{ padding: "8px 14px", border: "1px solid #e8eaed", borderRadius: "8px", background: "#fff", fontSize: "12.5px", fontWeight: 500, color: "#16a34a", cursor: "pointer" }}>
            📊 Export Excel
          </button>
          <button onClick={exportPDF} style={{ padding: "8px 14px", border: "1px solid #e8eaed", borderRadius: "8px", background: "#fff", fontSize: "12.5px", fontWeight: 500, color: "#ef4444", cursor: "pointer" }}>
            📄 Export PDF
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

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "20px" }}>
        {[
          { label: "Total Peminjaman", value: stats.total, icon: "📚", bg: "#eff6ff" },
          { label: "Sedang Dipinjam",  value: stats.aktif,    icon: "📖", bg: "#fff7ed" },
          { label: "Selesai",          value: stats.selesai,  icon: "✅", bg: "#f0fdf4" },
          { label: "Terlambat",        value: stats.terlambat,icon: "⚠️", bg: "#fff1f2" }
        ].map((s, i) => (
          <div key={i} style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "38px", height: "38px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: s.bg, fontSize: "18px" }}>{s.icon}</div>
            <div>
              <div style={{ fontSize: "22px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{loading ? '—' : s.value}</div>
              <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "2px" }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Trend Chart */}
      <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden", marginBottom: "20px" }}>
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#eff6ff" }}>📅</div>
          <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Tren Peminjaman</div>
        </div>
        <div style={{ padding: "16px 20px 12px" }}>
          <TrendChart data={trendData} color="#2563eb" height={220} label="peminjaman" />
        </div>
      </div>

      {/* Table */}
      <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#f5f3ff" }}>📋</div>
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
                <tr><td colSpan={9} style={{ padding: "40px", textAlign: "center", color: "#8b92a5" }}>Tidak ada data peminjaman</td></tr>
              ) : rows.map((r, i) => {
                const badge = STATUS_BADGE[r.status] || { label: r.status, bg: "#f3f4f6", color: "#6b7280" };
                return (
                  <tr key={r.id} style={{ borderBottom: "1px solid #f9fafb" }}>
                    <td style={{ padding: "10px 14px", color: "#8b92a5" }}>{(page - 1) * 15 + i + 1}</td>
                    <td style={{ padding: "10px 14px", fontWeight: 500, color: "#1a1d23", maxWidth: "140px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.anggota}</td>
                    <td style={{ padding: "10px 14px", color: "#374151", maxWidth: "180px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.judul}</td>
                    <td style={{ padding: "10px 14px", color: "#6b7280", whiteSpace: "nowrap" }}>{r.tanggal_pinjam}</td>
                    <td style={{ padding: "10px 14px", color: "#6b7280", whiteSpace: "nowrap" }}>{r.tanggal_kembali}</td>
                    <td style={{ padding: "10px 14px", color: "#6b7280", whiteSpace: "nowrap" }}>{r.tanggal_dikembalikan || '—'}</td>
                    <td style={{ padding: "10px 14px" }}>
                      <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "4px", background: r.kanal === 'online' ? "#eff6ff" : "#f5f3ff", color: r.kanal === 'online' ? "#2563eb" : "#7c3aed", fontWeight: 500 }}>
                        {r.kanal}
                      </span>
                    </td>
                    <td style={{ padding: "10px 14px" }}>
                      <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "4px", background: badge.bg, color: badge.color, fontWeight: 500 }}>
                        {badge.label}
                      </span>
                    </td>
                    <td style={{ padding: "10px 14px", color: r.denda > 0 ? "#ef4444" : "#16a34a", fontWeight: 500 }}>
                      {r.denda > 0 ? `Rp ${Number(r.denda).toLocaleString('id')}` : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ padding: "12px 20px", borderTop: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ fontSize: "12.5px", color: "#8b92a5" }}>
              Halaman {page} dari {totalPages}
            </div>
            <div style={{ display: "flex", gap: "4px" }}>
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={{ padding: "5px 10px", border: "1px solid #e8eaed", borderRadius: "6px", background: "#fff", fontSize: "12px", cursor: page === 1 ? "not-allowed" : "pointer", color: page === 1 ? "#b0b7c3" : "#374151" }}>‹ Prev</button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pg = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
                return (
                  <button key={pg} onClick={() => setPage(pg)} style={{ padding: "5px 10px", border: "1px solid #e8eaed", borderRadius: "6px", background: pg === page ? "#2563eb" : "#fff", fontSize: "12px", cursor: "pointer", color: pg === page ? "white" : "#374151", fontWeight: pg === page ? 600 : 400 }}>{pg}</button>
                );
              })}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} style={{ padding: "5px 10px", border: "1px solid #e8eaed", borderRadius: "6px", background: "#fff", fontSize: "12px", cursor: page === totalPages ? "not-allowed" : "pointer", color: page === totalPages ? "#b0b7c3" : "#374151" }}>Next ›</button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
