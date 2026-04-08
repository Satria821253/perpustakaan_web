import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { Avatar, Chip } from "../components/common";
import { useRiwayatDenda } from "../hooks/useRiwayatDenda";

const FILTERS = [
  { key: "all", label: "Semua" },
  { key: "lunas", label: "Lunas" },
  { key: "belum", label: "Belum Lunas" },
];

export default function RiwayatDenda() {
  const [filter, setFilter] = useState("all");
  const { data, loading } = useRiwayatDenda();

  const filtered = filter === "lunas" ? data.filter(b => b.denda_dibayar)
    : filter === "belum" ? data.filter(b => !b.denda_dibayar)
    : data;

  const totalDenda = filtered.reduce((sum, b) => sum + (b.denda || 0), 0);
  const totalLunas = filtered.filter(b => b.denda_dibayar).reduce((sum, b) => sum + (b.denda || 0), 0);
  const totalBelum = filtered.filter(b => !b.denda_dibayar).reduce((sum, b) => sum + (b.denda || 0), 0);

  return (
    <DashboardLayout title="Riwayat Denda">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 20 }}>
        {[
          { label: "Total Denda", value: `Rp ${totalDenda.toLocaleString("id")}`, color: "#1a1d23", bg: "#fff" },
          { label: "Sudah Lunas", value: `Rp ${totalLunas.toLocaleString("id")}`, color: "#16a34a", bg: "#f0fdf4" },
          { label: "Belum Lunas", value: `Rp ${totalBelum.toLocaleString("id")}`, color: "#ef4444", bg: "#fff1f2" },
        ].map(({ label, value, color, bg }) => (
          <div key={label} style={{ background: bg, border: "1px solid #e8eaed", borderRadius: 12, padding: "16px 20px" }}>
            <div style={{ fontSize: 12, color: "#8b92a5", marginBottom: 6 }}>{label}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color }}>{value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: "#1a1d23", margin: 0 }}>Riwayat Denda</h2>
          <p style={{ fontSize: 13, color: "#8b92a5", margin: 0 }}>{filtered.length} transaksi denda</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {FILTERS.map(({ key, label }) => (
            <button key={key} onClick={() => setFilter(key)} style={{ padding: "8px 16px", borderRadius: 8, border: filter === key ? "2px solid #2563eb" : "1px solid #e8eaed", background: filter === key ? "#eff6ff" : "#fff", color: filter === key ? "#2563eb" : "#6b7280", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: 12, overflow: "hidden" }}>
        {loading ? (
          <div style={{ padding: 60, textAlign: "center", color: "#8b92a5", fontSize: 14 }}>Memuat...</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Anggota", "Buku", "Hari Terlambat", "Jumlah Denda", "Metode Bayar", "Status", "Tgl Kembali"].map(h => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "#b0b7c3", textTransform: "uppercase", letterSpacing: "0.5px", background: "#f9fafb", borderBottom: "1px solid #f3f4f6", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan="7" style={{ padding: 60, textAlign: "center", color: "#8b92a5", fontSize: 14 }}>Tidak ada data denda</td></tr>
              ) : filtered.map((b, i) => {
                const daysLate = b.tanggal_dikembalikan && b.tanggal_kembali
                  ? Math.max(0, Math.floor((new Date(b.tanggal_dikembalikan) - new Date(b.tanggal_kembali)) / 86400000))
                  : 0;
                return (
                  <tr key={b.id} style={{ borderBottom: i < filtered.length - 1 ? "1px solid #f9fafb" : "none", transition: "background 0.12s" }}
                    onMouseEnter={e => e.currentTarget.style.background = "#f9fafb"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <Avatar name={b.user_nama} photo={b.photo_profile} />
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 500, color: "#1a1d23" }}>{b.user_nama}</div>
                          <div style={{ fontSize: 11, color: "#8b92a5" }}>{b.nomor_anggota}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 13, color: "#1a1d23", maxWidth: 160 }}>
                      <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{b.book_judul}</div>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 13, color: "#ef4444", fontWeight: 600 }}>{daysLate} hari</td>
                    <td style={{ padding: "12px 16px", fontSize: 13, color: "#ef4444", fontWeight: 700 }}>Rp {(b.denda || 0).toLocaleString("id")}</td>
                    <td style={{ padding: "12px 16px", fontSize: 12, color: "#6b7280" }}>{b.metode_bayar_denda || "-"}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <Chip color={b.denda_dibayar ? "green" : "red"}>{b.denda_dibayar ? "Lunas" : "Belum Lunas"}</Chip>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 12, color: "#6b7280", whiteSpace: "nowrap" }}>
                      {b.tanggal_kembali ? new Date(b.tanggal_kembali).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  );
}
