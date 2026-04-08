import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { Avatar, Chip } from "../components/common";
import { usePayments } from "../hooks/usePayments";

const METHOD_LABELS = { koin: "Koin", dana: "Dana", gopay: "GoPay", ovo: "OVO", shopeepay: "ShopeePay", qris: "QRIS", tunai: "Tunai", cash: "Tunai" };
const METHOD_COLORS = { koin: "amber", dana: "blue", gopay: "green", ovo: "purple", shopeepay: "red", qris: "blue", tunai: "gray", cash: "gray" };
const FILTER_KEYS = ["all", "koin", "dana", "gopay", "ovo", "shopeepay", "qris", "tunai"];

export default function Payments() {
  const [filter, setFilter] = useState("all");
  const { transactions, loading, totalAmount, totalKoin, totalEwallet } = usePayments(filter);

  return (
    <DashboardLayout title="Pembayaran E-Wallet">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 20 }}>
        {[
          { label: "Total Pembayaran", value: `Rp ${totalAmount.toLocaleString("id")}`, color: "#1a1d23", bg: "#fff" },
          { label: "Via Koin", value: `Rp ${totalKoin.toLocaleString("id")}`, color: "#d97706", bg: "#fffbeb" },
          { label: "Via E-Wallet", value: `Rp ${totalEwallet.toLocaleString("id")}`, color: "#2563eb", bg: "#eff6ff" },
        ].map(({ label, value, color, bg }) => (
          <div key={label} style={{ background: bg, border: "1px solid #e8eaed", borderRadius: 12, padding: "16px 20px" }}>
            <div style={{ fontSize: 12, color: "#8b92a5", marginBottom: 6 }}>{label}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color }}>{value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: "#1a1d23", margin: 0 }}>Riwayat Pembayaran</h2>
          <p style={{ fontSize: 13, color: "#8b92a5", margin: 0 }}>{transactions.length} transaksi</p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {FILTER_KEYS.map(key => (
            <button key={key} onClick={() => setFilter(key)} style={{ padding: "7px 14px", borderRadius: 8, border: filter === key ? "2px solid #2563eb" : "1px solid #e8eaed", background: filter === key ? "#eff6ff" : "#fff", color: filter === key ? "#2563eb" : "#6b7280", fontSize: 12, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>
              {key === "all" ? "Semua" : METHOD_LABELS[key] || key}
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
                {["Pengguna", "Buku", "Jumlah", "Metode", "Tipe", "Status", "Tanggal"].map(h => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "#b0b7c3", textTransform: "uppercase", letterSpacing: "0.5px", background: "#f9fafb", borderBottom: "1px solid #f3f4f6", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {transactions.length === 0 ? (
                <tr><td colSpan="7" style={{ padding: 60, textAlign: "center", color: "#8b92a5", fontSize: 14 }}>Tidak ada transaksi</td></tr>
              ) : transactions.map((t, i) => (
                <tr key={t.id} style={{ borderBottom: i < transactions.length - 1 ? "1px solid #f9fafb" : "none", transition: "background 0.12s" }}
                  onMouseEnter={e => e.currentTarget.style.background = "#f9fafb"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Avatar name={t.user_nama || "?"} photo={t.photo_profile} />
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 500, color: "#1a1d23" }}>{t.user_nama || "-"}</div>
                        <div style={{ fontSize: 11, color: "#8b92a5" }}>{t.nomor_anggota || ""}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: 12, color: "#6b7280", maxWidth: 140 }}>
                    <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.book_judul || "-"}</div>
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: 13, fontWeight: 700, color: "#1a1d23" }}>Rp {(t.amount || 0).toLocaleString("id")}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <Chip color={METHOD_COLORS[t.payment_method] || "gray"}>{METHOD_LABELS[t.payment_method] || t.payment_method}</Chip>
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: 12, color: "#6b7280" }}>{t.payment_type || "-"}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <Chip color={t.payment_status === "success" ? "green" : t.payment_status === "pending" ? "amber" : "red"}>
                      {t.payment_status === "success" ? "Berhasil" : t.payment_status === "pending" ? "Pending" : "Gagal"}
                    </Chip>
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: 12, color: "#6b7280", whiteSpace: "nowrap" }}>
                    {t.created_at ? new Date(t.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  );
}
