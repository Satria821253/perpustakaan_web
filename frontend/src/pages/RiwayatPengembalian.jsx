import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { Avatar, Chip } from "../components/common";
import { useRiwayatPengembalian } from "../hooks/useRiwayatPengembalian";

const FILTERS = [
  { key: "all", label: "Semua" },
  { key: "online", label: "Online" },
  { key: "offline", label: "Offline" },
  { key: "denda", label: "Ada Denda" },
];

export default function RiwayatPengembalian() {
  const [filter, setFilter] = useState("all");
  const { data, loading } = useRiwayatPengembalian(filter);

  return (
    <DashboardLayout title="Riwayat Pengembalian">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: "#1a1d23", margin: 0 }}>Riwayat Pengembalian</h2>
          <p style={{ fontSize: 13, color: "#8b92a5", margin: 0 }}>{data.length} pengembalian</p>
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
                {["Anggota", "Buku", "Tgl Pinjam", "Tgl Kembali", "Tgl Dikembalikan", "Kondisi", "Denda", "Kanal", "Petugas"].map(h => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "#b0b7c3", textTransform: "uppercase", letterSpacing: "0.5px", background: "#f9fafb", borderBottom: "1px solid #f3f4f6", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr><td colSpan="9" style={{ padding: 60, textAlign: "center", color: "#8b92a5", fontSize: 14 }}>Tidak ada data</td></tr>
              ) : data.map((b, i) => (
                <tr key={b.id} style={{ borderBottom: i < data.length - 1 ? "1px solid #f9fafb" : "none", transition: "background 0.12s" }}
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
                  <td style={{ padding: "12px 16px", fontSize: 13, color: "#1a1d23", fontWeight: 500, maxWidth: 160 }}>
                    <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{b.book_judul}</div>
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: 12, color: "#6b7280", whiteSpace: "nowrap" }}>{new Date(b.tanggal_pinjam).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</td>
                  <td style={{ padding: "12px 16px", fontSize: 12, color: "#6b7280", whiteSpace: "nowrap" }}>{new Date(b.tanggal_kembali).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</td>
                  <td style={{ padding: "12px 16px", fontSize: 12, color: "#6b7280", whiteSpace: "nowrap" }}>{b.tanggal_dikembalikan ? new Date(b.tanggal_dikembalikan).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-"}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <Chip color={b.kondisi_buku === "baik" ? "green" : b.kondisi_buku === "rusak" ? "amber" : "red"}>{b.kondisi_buku || "baik"}</Chip>
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: 12, color: b.denda > 0 ? "#ef4444" : "#8b92a5", fontWeight: b.denda > 0 ? 600 : 400 }}>
                    {b.denda > 0 ? `Rp ${b.denda.toLocaleString("id")}` : "-"}
                  </td>
                  <td style={{ padding: "12px 16px" }}><Chip color={b.kanal === "online" ? "blue" : "purple"}>{b.kanal === "online" ? "Online" : "Offline"}</Chip></td>
                  <td style={{ padding: "12px 16px", fontSize: 12, color: "#6b7280" }}>{b.petugas_nama || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  );
}
