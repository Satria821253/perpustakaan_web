import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import "../styles/dashboard.css";

const AVATAR_COLORS = ["#3b82f6","#10b981","#8b5cf6","#ec4899","#f59e0b","#06b6d4","#ef4444","#16a34a"];
const avatarColor = (name) => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
const initials = (name) => name.split(" ").slice(0,2).map(w=>w[0]).join("").toUpperCase();

function Avatar({ name, size = 32 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: avatarColor(name),
      display:"flex", alignItems:"center", justifyContent:"center",
      color:"white", fontWeight:700, fontSize: size * 0.38,
      flexShrink: 0
    }}>
      {initials(name)}
    </div>
  );
}

export default function ExtensionRequests() {
  const [requests, setRequests] = useState([
    {
      id: 1,
      borrowing_id: "M-0021",
      user_name: "Ahmad Rizki",
      nomor_anggota: "ANG-2024-0021",
      book_title: "Dilan 1990",
      book_cover: "/covers/dilan.jpg",
      tanggal_pinjam: "2024-02-10",
      tanggal_kembali: "2024-02-24",
      extension_count: 0,
      max_extensions: 3,
      has_fine: false,
      fine_amount: 0,
      reason: "Masih ingin membaca lebih lama",
      status: "pending",
      created_at: "2024-02-24T09:15:00"
    },
    {
      id: 2,
      borrowing_id: "M-0058",
      user_name: "Dewi Lestari",
      nomor_anggota: "ANG-2024-0058",
      book_title: "Atomic Habits",
      book_cover: "/covers/atomic.jpg",
      tanggal_pinjam: "2024-02-12",
      tanggal_kembali: "2024-02-25",
      extension_count: 1,
      max_extensions: 3,
      has_fine: false,
      fine_amount: 0,
      reason: "Belum selesai membaca",
      status: "pending",
      created_at: "2024-02-24T08:30:00"
    },
    {
      id: 3,
      borrowing_id: "M-0042",
      user_name: "Budi Santoso",
      nomor_anggota: "ANG-2024-0042",
      book_title: "Harry Potter",
      book_cover: "/covers/hp.jpg",
      tanggal_pinjam: "2024-02-08",
      tanggal_kembali: "2024-02-22",
      extension_count: 2,
      max_extensions: 3,
      has_fine: true,
      fine_amount: 10000,
      reason: "Buku tebal, perlu waktu lebih",
      status: "pending",
      created_at: "2024-02-24T07:45:00"
    },
    {
      id: 4,
      borrowing_id: "M-0033",
      user_name: "Siti Nurhaliza",
      nomor_anggota: "ANG-2024-0033",
      book_title: "Laskar Pelangi",
      book_cover: "/covers/laskar.jpg",
      tanggal_pinjam: "2024-02-05",
      tanggal_kembali: "2024-02-19",
      extension_count: 3,
      max_extensions: 3,
      has_fine: false,
      fine_amount: 0,
      reason: "Ingin membaca ulang",
      status: "pending",
      created_at: "2024-02-24T06:20:00"
    }
  ]);
  const [filter, setFilter] = useState("pending");
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleApprove = async (request) => {
    if (request.extension_count >= request.max_extensions) {
      alert("Perpanjangan sudah mencapai batas maksimal (3x)");
      return;
    }
    if (request.has_fine) {
      if (!confirm(`Anggota memiliki denda Rp ${request.fine_amount.toLocaleString()}. Tetap setujui?`)) return;
    }
    if (!confirm(`Setujui perpanjangan untuk ${request.user_name}?`)) return;
    
    setRequests(requests.map(r => 
      r.id === request.id 
        ? { ...r, status: "approved", approved_by_name: user.nama, approved_at: new Date().toISOString() }
        : r
    ));
    alert("Request perpanjangan disetujui!");
  };

  const handleReject = (request) => {
    setSelectedRequest(request);
    setShowRejectModal(true);
  };

  const confirmReject = async () => {
    if (!rejectReason.trim()) {
      alert("Alasan penolakan harus diisi");
      return;
    }
    setRequests(requests.map(r => 
      r.id === selectedRequest.id 
        ? { ...r, status: "rejected", approved_by_name: user.nama, approved_at: new Date().toISOString(), rejection_reason: rejectReason }
        : r
    ));
    alert("Request perpanjangan ditolak");
    setShowRejectModal(false);
    setRejectReason("");
  };

  const filteredRequests = requests.filter(r => r.status === filter);

  const stats = {
    pending: requests.filter(r => r.status === "pending").length,
    approved: requests.filter(r => r.status === "approved").length,
    rejected: requests.filter(r => r.status === "rejected").length,
  };

  const formatDate = (date) => new Date(date).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
  const formatTime = (date) => new Date(date).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  const isToday = (date) => new Date(date).toDateString() === new Date().toDateString();

  return (
    <DashboardLayout title="Request Perpanjangan">
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontWeight: 600, fontSize: "20px", color: "#1a1d23", margin: 0 }}>Request Perpanjangan</h2>
        <p style={{ color: "#8b92a5", fontSize: "13px", marginTop: "3px", margin: 0 }}>Kelola permintaan perpanjangan dari anggota</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", marginBottom: "20px" }}>
        <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: "10px", padding: "16px" }}>
          <div style={{ fontSize: "11.5px", color: "#92400e", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.4px", fontWeight: 500 }}>Menunggu</div>
          <div style={{ fontWeight: 700, fontSize: "24px", color: "#d97706", letterSpacing: "-0.5px" }}>{stats.pending}</div>
        </div>
        <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "10px", padding: "16px" }}>
          <div style={{ fontSize: "11.5px", color: "#15803d", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.4px", fontWeight: 500 }}>Disetujui</div>
          <div style={{ fontWeight: 700, fontSize: "24px", color: "#16a34a", letterSpacing: "-0.5px" }}>{stats.approved}</div>
        </div>
        <div style={{ background: "#fff1f2", border: "1px solid #fecdd3", borderRadius: "10px", padding: "16px" }}>
          <div style={{ fontSize: "11.5px", color: "#dc2626", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.4px", fontWeight: 500 }}>Ditolak</div>
          <div style={{ fontWeight: 700, fontSize: "24px", color: "#ef4444", letterSpacing: "-0.5px" }}>{stats.rejected}</div>
        </div>
      </div>

      <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
        <button onClick={() => setFilter("pending")} style={{ padding: "8px 16px", background: filter === "pending" ? "#d97706" : "#fff", color: filter === "pending" ? "#fff" : "#6b7280", border: "1px solid #e8eaed", borderRadius: "7px", fontSize: "13px", fontWeight: 500, cursor: "pointer", fontFamily: "'Inter', sans-serif" }}>
          Menunggu ({stats.pending})
        </button>
        <button onClick={() => setFilter("approved")} style={{ padding: "8px 16px", background: filter === "approved" ? "#16a34a" : "#fff", color: filter === "approved" ? "#fff" : "#6b7280", border: "1px solid #e8eaed", borderRadius: "7px", fontSize: "13px", fontWeight: 500, cursor: "pointer", fontFamily: "'Inter', sans-serif" }}>
          Disetujui ({stats.approved})
        </button>
        <button onClick={() => setFilter("rejected")} style={{ padding: "8px 16px", background: filter === "rejected" ? "#ef4444" : "#fff", color: filter === "rejected" ? "#fff" : "#6b7280", border: "1px solid #e8eaed", borderRadius: "7px", fontSize: "13px", fontWeight: 500, cursor: "pointer", fontFamily: "'Inter', sans-serif" }}>
          Ditolak ({stats.rejected})
        </button>
      </div>

      <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#f9fafb", borderBottom: "1px solid #e8eaed" }}>
              <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "11.5px", fontWeight: 600, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.5px" }}>Anggota</th>
              <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "11.5px", fontWeight: 600, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.5px" }}>Judul Buku</th>
              <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "11.5px", fontWeight: 600, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.5px" }}>Tgl Pinjam</th>
              <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "11.5px", fontWeight: 600, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.5px" }}>Jatuh Tempo</th>
              <th style={{ padding: "12px 16px", textAlign: "center", fontSize: "11.5px", fontWeight: 600, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.5px" }}>Perpanjangan</th>
              <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "11.5px", fontWeight: 600, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.5px" }}>Request</th>
              <th style={{ padding: "12px 16px", textAlign: "center", fontSize: "11.5px", fontWeight: 600, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.5px" }}>Status</th>
              <th style={{ padding: "12px 16px", textAlign: "center", fontSize: "11.5px", fontWeight: 600, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.5px" }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredRequests.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ padding: "40px", textAlign: "center", color: "#8b92a5", fontSize: "13px" }}>
                  Tidak ada request {filter}
                </td>
              </tr>
            ) : (
              filteredRequests.map((req, idx) => {
                const isMaxExtension = req.extension_count >= req.max_extensions;
                const newDueDate = new Date(req.tanggal_kembali);
                newDueDate.setDate(newDueDate.getDate() + 7);
                
                return (
                  <tr key={req.id} style={{ borderBottom: idx < filteredRequests.length - 1 ? "1px solid #f3f4f6" : "none" }}>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <Avatar name={req.user_name} size={36} />
                        <div>
                          <div style={{ fontSize: "13px", fontWeight: 600, color: "#1a1d23" }}>{req.user_name}</div>
                          <div style={{ fontSize: "11.5px", color: "#8b92a5" }}>{req.borrowing_id}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ fontSize: "13px", fontWeight: 500, color: "#1a1d23", marginBottom: 2 }}>{req.book_title}</div>
                      {req.reason && <div style={{ fontSize: "11px", color: "#8b92a5", fontStyle: "italic" }}>"{req.reason}"</div>}
                    </td>
                    <td style={{ padding: "14px 16px", fontSize: "12.5px", color: "#6b7280" }}>{formatDate(req.tanggal_pinjam)}</td>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ fontSize: "12.5px", fontWeight: 500, color: "#1a1d23" }}>{formatDate(req.tanggal_kembali)}</div>
                      {req.status === "pending" && (
                        <div style={{ fontSize: "10.5px", color: "#16a34a", marginTop: 2 }}>→ {formatDate(newDueDate)}</div>
                      )}
                    </td>
                    <td style={{ padding: "14px 16px", textAlign: "center" }}>
                      <span style={{
                        display: "inline-flex",
                        alignItems: "center",
                        padding: "4px 10px",
                        borderRadius: 6,
                        fontSize: 12,
                        fontWeight: 600,
                        background: isMaxExtension ? "#fff1f2" : "#f0fdf4",
                        color: isMaxExtension ? "#ef4444" : "#16a34a"
                      }}>
                        {req.extension_count}/{req.max_extensions}
                      </span>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ fontSize: "12.5px", color: "#1a1d23" }}>
                        {isToday(req.created_at) ? "Hari ini" : formatDate(req.created_at)}
                      </div>
                      <div style={{ fontSize: "11px", color: "#8b92a5" }}>{formatTime(req.created_at)}</div>
                    </td>
                    <td style={{ padding: "14px 16px", textAlign: "center" }}>
                      {req.has_fine && (
                        <div style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          padding: "3px 8px",
                          borderRadius: 5,
                          fontSize: 11,
                          fontWeight: 600,
                          background: "#fff1f2",
                          color: "#ef4444",
                          marginBottom: 4
                        }}>
                          ⚠️ Denda Rp {req.fine_amount.toLocaleString()}
                        </div>
                      )}
                      {isMaxExtension && (
                        <div style={{
                          display: "inline-flex",
                          alignItems: "center",
                          padding: "3px 8px",
                          borderRadius: 5,
                          fontSize: 11,
                          fontWeight: 600,
                          background: "#fff1f2",
                          color: "#ef4444"
                        }}>
                          ❌ Batas Max
                        </div>
                      )}
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      {req.status === "pending" && (
                        <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
                          <button 
                            onClick={() => handleApprove(req)}
                            disabled={isMaxExtension}
                            style={{
                              padding: "6px 12px",
                              background: isMaxExtension ? "#f3f4f6" : "#f0fdf4",
                              border: isMaxExtension ? "1px solid #e8eaed" : "1px solid #bbf7d0",
                              color: isMaxExtension ? "#9ca3af" : "#16a34a",
                              borderRadius: 6,
                              fontSize: 12,
                              fontWeight: 600,
                              cursor: isMaxExtension ? "not-allowed" : "pointer",
                              fontFamily: "'Inter', sans-serif"
                            }}
                          >
                            Setuju
                          </button>
                          <button 
                            onClick={() => handleReject(req)}
                            style={{
                              padding: "6px 12px",
                              background: "#fff1f2",
                              border: "1px solid #fecdd3",
                              color: "#ef4444",
                              borderRadius: 6,
                              fontSize: 12,
                              fontWeight: 600,
                              cursor: "pointer",
                              fontFamily: "'Inter', sans-serif"
                            }}
                          >
                            Tolak
                          </button>
                        </div>
                      )}
                      {req.status === "approved" && (
                        <div style={{ textAlign: "center", fontSize: 12, color: "#16a34a", fontWeight: 500 }}>Disetujui</div>
                      )}
                      {req.status === "rejected" && (
                        <div style={{ textAlign: "center", fontSize: 12, color: "#ef4444", fontWeight: 500 }}>Ditolak</div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showRejectModal && selectedRequest && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "#fff", borderRadius: "10px", padding: "24px", width: "90%", maxWidth: "500px" }}>
            <h3 style={{ margin: "0 0 16px 0", fontSize: "18px", fontWeight: 600, color: "#1a1d23" }}>Tolak Request Perpanjangan</h3>
            <div style={{ marginBottom: "16px", padding: "12px", background: "#f9fafb", borderRadius: "8px" }}>
              <p style={{ margin: "0 0 4px 0", fontSize: "13px", color: "#6b7280" }}><strong>Anggota:</strong> {selectedRequest.user_name}</p>
              <p style={{ margin: 0, fontSize: "13px", color: "#6b7280" }}><strong>Buku:</strong> {selectedRequest.book_title}</p>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: 500, color: "#1a1d23" }}>Alasan Penolakan *</label>
              <textarea 
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Masukkan alasan penolakan..."
                style={{ width: "100%", padding: "10px", border: "1px solid #e8eaed", borderRadius: "7px", fontSize: "13px", fontFamily: "'Inter', sans-serif", minHeight: "80px", resize: "vertical", boxSizing: "border-box" }}
              />
            </div>
            <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
              <button onClick={() => { setShowRejectModal(false); setRejectReason(""); }} style={{ padding: "10px 20px", background: "#fff", border: "1px solid #e8eaed", color: "#6b7280", borderRadius: "7px", fontSize: "13px", fontWeight: 500, cursor: "pointer", fontFamily: "'Inter', sans-serif" }}>
                Batal
              </button>
              <button onClick={confirmReject} style={{ padding: "10px 20px", background: "#ef4444", border: "none", color: "#fff", borderRadius: "7px", fontSize: "13px", fontWeight: 600, cursor: "pointer", fontFamily: "'Inter', sans-serif" }}>
                Tolak Request
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
