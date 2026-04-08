import { useState, useEffect } from "react";
import api from "../../services/axios";
import { Badge } from "../common";
import "../../styles/modal.css";

export default function BorrowingDetailModal({ borrowingId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDetails();
  }, [borrowingId]);

  const fetchDetails = async () => {
    try {
      const res = await api.get(`/borrowings/${borrowingId}/details`);
      setData(res.data);
    } catch (error) {
      console.error("Error:", error);
      // Fallback dummy data jika API belum ready
      setData({
        borrowing: {
          user_name: "User Demo",
          nomor_anggota: "ANG-2024-0001",
          book_title: "Buku Demo",
          pengarang: "Penulis Demo",
          tanggal_pinjam: new Date(),
          tanggal_kembali: new Date(),
          status: "dipinjam",
          jumlah_perpanjangan: 0
        },
        timeline: [
          {
            id: 1,
            activity: "dipinjam",
            description: "Buku dipinjam",
            created_at: new Date()
          }
        ],
        extensions: [],
        return_details: null,
        payments: []
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="modal-overlay"><div className="modal-content">Loading...</div></div>;
  if (!data) return null;

  const { borrowing, timeline, extensions, return_details, payments } = data;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "800px", maxHeight: "90vh", overflow: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 600 }}>Detail Peminjaman</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: "24px", cursor: "pointer", color: "#8b92a5" }}>×</button>
        </div>

        {/* Info Peminjaman */}
        <div style={{ background: "#f9fafb", padding: "16px", borderRadius: "8px", marginBottom: "20px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div>
              <div style={{ fontSize: "11px", color: "#8b92a5", marginBottom: "4px" }}>ANGGOTA</div>
              <div style={{ fontSize: "14px", fontWeight: 600 }}>{borrowing.user_name}</div>
              <div style={{ fontSize: "12px", color: "#6b7280" }}>{borrowing.nomor_anggota}</div>
            </div>
            <div>
              <div style={{ fontSize: "11px", color: "#8b92a5", marginBottom: "4px" }}>BUKU</div>
              <div style={{ fontSize: "14px", fontWeight: 600 }}>{borrowing.book_title}</div>
              <div style={{ fontSize: "12px", color: "#6b7280" }}>{borrowing.pengarang}</div>
            </div>
            <div>
              <div style={{ fontSize: "11px", color: "#8b92a5", marginBottom: "4px" }}>TGL PINJAM</div>
              <div style={{ fontSize: "13px" }}>{new Date(borrowing.tanggal_pinjam).toLocaleDateString("id-ID")}</div>
            </div>
            <div>
              <div style={{ fontSize: "11px", color: "#8b92a5", marginBottom: "4px" }}>TGL KEMBALI</div>
              <div style={{ fontSize: "13px" }}>{new Date(borrowing.tanggal_kembali).toLocaleDateString("id-ID")}</div>
            </div>
            <div>
              <div style={{ fontSize: "11px", color: "#8b92a5", marginBottom: "4px" }}>STATUS</div>
              <Badge variant={borrowing.status === "dipinjam" ? "info" : borrowing.status === "terlambat" ? "danger" : "success"}>
                {borrowing.status}
              </Badge>
            </div>
            <div>
              <div style={{ fontSize: "11px", color: "#8b92a5", marginBottom: "4px" }}>PERPANJANGAN</div>
              <div style={{ fontSize: "13px" }}>{borrowing.jumlah_perpanjangan}x dari 3x</div>
            </div>
          </div>
        </div>

        {/* Detail Pengambilan */}
        {borrowing.tanggal_pengambilan && (
          <div style={{ marginBottom: "20px" }}>
            <h4 style={{ fontSize: "14px", fontWeight: 600, marginBottom: "12px" }}>Detail Pengambilan Buku</h4>
            <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", padding: "14px", borderRadius: "8px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <div style={{ fontSize: "11px", color: "#1e40af", marginBottom: "4px" }}>TGL PENGAMBILAN</div>
                  <div style={{ fontSize: "13px", color: "#1e3a8a" }}>{new Date(borrowing.tanggal_pengambilan).toLocaleDateString("id-ID")}</div>
                </div>
                <div>
                  <div style={{ fontSize: "11px", color: "#1e40af", marginBottom: "4px" }}>WAKTU</div>
                  <div style={{ fontSize: "13px", color: "#1e3a8a" }}>{borrowing.waktu_pengambilan || "-"}</div>
                </div>
                <div>
                  <div style={{ fontSize: "11px", color: "#1e40af", marginBottom: "4px" }}>KONDISI AWAL</div>
                  <div style={{ fontSize: "13px", color: "#1e3a8a", textTransform: "capitalize" }}>{borrowing.kondisi_buku_awal?.replace("_", " ") || "Baik"}</div>
                </div>
                <div>
                  <div style={{ fontSize: "11px", color: "#1e40af", marginBottom: "4px" }}>PETUGAS</div>
                  <div style={{ fontSize: "13px", color: "#1e3a8a" }}>{borrowing.petugas_pengambilan_name || "-"}</div>
                </div>
              </div>
              {borrowing.catatan_pengambilan && (
                <div style={{ marginTop: "10px", fontSize: "12px", color: "#1e3a8a", padding: "8px", background: "#dbeafe", borderRadius: "6px" }}>
                  <strong>Catatan:</strong> {borrowing.catatan_pengambilan}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Detail Perpanjangan */}
        {extensions.length > 0 && (
          <div style={{ marginBottom: "20px" }}>
            <h4 style={{ fontSize: "14px", fontWeight: 600, marginBottom: "12px" }}>Riwayat Perpanjangan</h4>
            {extensions.map((ext) => (
              <div key={ext.id} style={{ background: "#fffbeb", border: "1px solid #fde68a", padding: "12px", borderRadius: "8px", marginBottom: "8px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                  <span style={{ fontSize: "13px", fontWeight: 600, color: "#b45309" }}>Perpanjangan ke-{ext.perpanjangan_ke}</span>
                  <span style={{ fontSize: "12px", color: "#92400e" }}>{new Date(ext.tanggal_perpanjangan).toLocaleDateString("id-ID")}</span>
                </div>
                <div style={{ fontSize: "12px", color: "#92400e" }}>
                  Durasi: +{ext.durasi_hari} hari | Batas baru: {new Date(ext.tanggal_kembali_baru).toLocaleDateString("id-ID")}
                </div>
                <div style={{ fontSize: "11px", color: "#78716c", marginTop: "4px" }}>Disetujui oleh: {ext.petugas_name}</div>
              </div>
            ))}
          </div>
        )}

        {/* Detail Pengembalian */}
        {return_details && (
          <div style={{ marginBottom: "20px" }}>
            <h4 style={{ fontSize: "14px", fontWeight: 600, marginBottom: "12px" }}>Detail Pengembalian</h4>
            <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "14px", borderRadius: "8px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
                <div>
                  <div style={{ fontSize: "11px", color: "#15803d", marginBottom: "4px" }}>TGL DIKEMBALIKAN</div>
                  <div style={{ fontSize: "13px", color: "#166534" }}>{new Date(return_details.tanggal_dikembalikan).toLocaleDateString("id-ID")}</div>
                </div>
                <div>
                  <div style={{ fontSize: "11px", color: "#15803d", marginBottom: "4px" }}>WAKTU</div>
                  <div style={{ fontSize: "13px", color: "#166534" }}>{return_details.waktu_pengembalian || "-"}</div>
                </div>
                <div>
                  <div style={{ fontSize: "11px", color: "#15803d", marginBottom: "4px" }}>KONDISI BUKU</div>
                  <div style={{ fontSize: "13px", color: "#166534", textTransform: "capitalize" }}>{return_details.kondisi_buku.replace("_", " ")}</div>
                </div>
                <div>
                  <div style={{ fontSize: "11px", color: "#15803d", marginBottom: "4px" }}>KONDISI COVER</div>
                  <div style={{ fontSize: "13px", color: "#166534", textTransform: "capitalize" }}>{return_details.kondisi_fisik_cover?.replace("_", " ") || "Baik"}</div>
                </div>
                <div>
                  <div style={{ fontSize: "11px", color: "#15803d", marginBottom: "4px" }}>KONDISI HALAMAN</div>
                  <div style={{ fontSize: "13px", color: "#166534", textTransform: "capitalize" }}>{return_details.kondisi_halaman?.replace("_", " ") || "Lengkap"}</div>
                </div>
                <div>
                  <div style={{ fontSize: "11px", color: "#15803d", marginBottom: "4px" }}>HARI TERLAMBAT</div>
                  <div style={{ fontSize: "13px", color: return_details.hari_terlambat > 0 ? "#dc2626" : "#166534", fontWeight: return_details.hari_terlambat > 0 ? 600 : 400 }}>
                    {return_details.hari_terlambat || 0} hari
                  </div>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
                <div>
                  <div style={{ fontSize: "11px", color: "#15803d", marginBottom: "4px" }}>DENDA KETERLAMBATAN</div>
                  <div style={{ fontSize: "13px", color: "#166534" }}>Rp {return_details.denda_keterlambatan.toLocaleString()}</div>
                </div>
                <div>
                  <div style={{ fontSize: "11px", color: "#15803d", marginBottom: "4px" }}>DENDA KERUSAKAN</div>
                  <div style={{ fontSize: "13px", color: "#166534" }}>Rp {return_details.denda_kerusakan.toLocaleString()}</div>
                </div>
              </div>
              {return_details.total_denda > 0 && (
                <div style={{ marginTop: "12px", padding: "10px", background: "#fff1f2", borderRadius: "6px" }}>
                  <div style={{ fontSize: "11px", color: "#dc2626", marginBottom: "2px" }}>TOTAL DENDA</div>
                  <div style={{ fontSize: "16px", fontWeight: 700, color: "#ef4444" }}>Rp {return_details.total_denda.toLocaleString()}</div>
                  <div style={{ fontSize: "11px", color: "#dc2626", marginTop: "4px" }}>Status: {return_details.status_pembayaran?.replace("_", " ").toUpperCase() || "BELUM LUNAS"}</div>
                </div>
              )}
              {return_details.catatan && (
                <div style={{ marginTop: "10px", fontSize: "12px", color: "#166534", padding: "8px", background: "#dcfce7", borderRadius: "6px" }}>
                  <strong>Catatan:</strong> {return_details.catatan}
                </div>
              )}
              <div style={{ fontSize: "11px", color: "#78716c", marginTop: "10px", paddingTop: "10px", borderTop: "1px solid #bbf7d0" }}>Diproses oleh: {return_details.petugas_name}</div>
            </div>
          </div>
        )}

        {/* Detail Pembayaran */}
        {payments.length > 0 && (
          <div style={{ marginBottom: "20px" }}>
            <h4 style={{ fontSize: "14px", fontWeight: 600, marginBottom: "12px" }}>Riwayat Pembayaran</h4>
            {payments.map((pay) => (
              <div key={pay.id} style={{ background: "#f9fafb", border: "1px solid #e8eaed", padding: "12px", borderRadius: "8px", marginBottom: "8px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                  <span style={{ fontSize: "13px", fontWeight: 600 }}>Rp {pay.amount.toLocaleString()}</span>
                  <Badge variant={pay.payment_status === "success" ? "success" : pay.payment_status === "pending" ? "warning" : "danger"} size="sm">
                    {pay.payment_status}
                  </Badge>
                </div>
                <div style={{ fontSize: "12px", color: "#6b7280" }}>
                  Metode: {pay.payment_method.toUpperCase()} | {new Date(pay.created_at).toLocaleString("id-ID")}
                </div>
                {pay.transaction_id && (
                  <div style={{ fontSize: "11px", color: "#8b92a5", marginTop: "4px" }}>ID: {pay.transaction_id}</div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Timeline */}
        <div>
          <h4 style={{ fontSize: "14px", fontWeight: 600, marginBottom: "12px" }}>Timeline Aktivitas</h4>
          <div style={{ position: "relative", paddingLeft: "24px" }}>
            {timeline.map((item, index) => (
              <div key={item.id} style={{ position: "relative", paddingBottom: "16px" }}>
                {index < timeline.length - 1 && (
                  <div style={{ position: "absolute", left: "-17px", top: "8px", width: "2px", height: "calc(100% + 8px)", background: "#e8eaed" }} />
                )}
                <div style={{ position: "absolute", left: "-21px", top: "2px", width: "10px", height: "10px", borderRadius: "50%", background: "#2563eb", border: "2px solid #fff" }} />
                <div style={{ fontSize: "11px", color: "#8b92a5", marginBottom: "2px" }}>
                  {new Date(item.created_at).toLocaleString("id-ID")}
                </div>
                <div style={{ fontSize: "13px", fontWeight: 500, color: "#1a1d23", marginBottom: "2px", textTransform: "capitalize" }}>
                  {item.activity.replace("_", " ")}
                </div>
                <div style={{ fontSize: "12px", color: "#6b7280" }}>{item.description}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
