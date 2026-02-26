import { useState, useEffect } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../api/axios";
import "../styles/dashboard.css";

export default function ExtensionRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    // fetchRequests();
    // Dummy data
    setRequests([
      {
        id: 1,
        borrowing_id: 1,
        user_name: "Rina Kartika",
        nomor_anggota: "ANG-2024-0001",
        book_title: "Laskar Pelangi",
        tanggal_pinjam: "2024-02-17",
        tanggal_kembali: "2024-02-26",
        reason: "Masih ingin membaca buku ini lebih lama",
        status: "pending",
        created_at: "2024-02-24T10:30:00"
      },
      {
        id: 2,
        borrowing_id: 4,
        user_name: "Budi Santoso",
        nomor_anggota: "ANG-2024-0004",
        book_title: "Filosofi Teras",
        tanggal_pinjam: "2024-02-18",
        tanggal_kembali: "2024-03-01",
        reason: "Belum selesai membaca",
        status: "pending",
        created_at: "2024-02-24T14:15:00"
      },
      {
        id: 3,
        borrowing_id: 7,
        user_name: "Lina Marlina",
        nomor_anggota: "ANG-2024-0007",
        book_title: "The Psychology of Money",
        tanggal_pinjam: "2024-02-19",
        tanggal_kembali: "2024-02-27",
        reason: "Ingin memahami lebih dalam",
        status: "pending",
        created_at: "2024-02-24T16:45:00"
      },
      {
        id: 4,
        borrowing_id: 2,
        user_name: "Ahmad Fauzi",
        nomor_anggota: "ANG-2024-0002",
        book_title: "Bumi Manusia",
        tanggal_pinjam: "2024-02-10",
        tanggal_kembali: "2024-02-20",
        reason: "Ingin membaca ulang",
        status: "approved",
        approved_by_name: "Budi Wibowo",
        approved_by_role: "petugas",
        approved_at: "2024-02-23T09:15:00",
        created_at: "2024-02-22T14:30:00"
      },
      {
        id: 5,
        borrowing_id: 5,
        user_name: "Dewi Rahayu",
        nomor_anggota: "ANG-2024-0005",
        book_title: "Atomic Habits",
        tanggal_pinjam: "2024-02-12",
        tanggal_kembali: "2024-02-22",
        reason: "Masih perlu waktu",
        status: "approved",
        approved_by_name: "Super Admin",
        approved_by_role: "admin",
        approved_at: "2024-02-21T11:20:00",
        created_at: "2024-02-20T16:00:00"
      },
      {
        id: 6,
        borrowing_id: 8,
        user_name: "Hendra Gunawan",
        nomor_anggota: "ANG-2024-0008",
        book_title: "Cantik Itu Luka",
        tanggal_pinjam: "2024-02-08",
        tanggal_kembali: "2024-02-18",
        reason: "Buku terlalu tebal",
        status: "rejected",
        approved_by_name: "Budi Wibowo",
        approved_by_role: "petugas",
        approved_at: "2024-02-19T10:00:00",
        rejection_reason: "Sudah terlambat, harap kembalikan dulu",
        created_at: "2024-02-18T15:30:00"
      }
    ]);
    setLoading(false);
  }, []);

  const handleApprove = async (request) => {
    if (!confirm(`Setujui perpanjangan untuk ${request.user_name}?`)) return;
    
    try {
      // await api.post(`/borrowings/extension-requests/${request.id}/approve`);
      setRequests(requests.map(r => 
        r.id === request.id 
          ? { ...r, status: "approved", approved_by_name: user.nama, approved_at: new Date().toISOString() }
          : r
      ));
      alert("Request perpanjangan disetujui!");
    } catch (error) {
      alert(error.response?.data?.message || "Gagal menyetujui request");
    }
  };

  const handleReject = (request) => {
    setSelectedRequest(request);
    setShowRejectModal(true);
  };

  const confirmReject = async () => {
    try {
      // await api.post(`/borrowings/extension-requests/${selectedRequest.id}/reject`, { reason: rejectReason });
      setRequests(requests.map(r => 
        r.id === selectedRequest.id 
          ? { ...r, status: "rejected", approved_by_name: user.nama, approved_at: new Date().toISOString(), rejection_reason: rejectReason }
          : r
      ));
      alert("Request perpanjangan ditolak");
      setShowRejectModal(false);
      setRejectReason("");
    } catch (error) {
      alert(error.response?.data?.message || "Gagal menolak request");
    }
  };

  const filteredRequests = requests.filter(r => r.status === filter);

  // Statistik
  const stats = {
    total: requests.length,
    pending: requests.filter(r => r.status === "pending").length,
    approved: requests.filter(r => r.status === "approved").length,
    rejected: requests.filter(r => r.status === "rejected").length,
    approvedByAdmin: requests.filter(r => r.status === "approved" && r.approved_by_role === "admin").length,
    approvedByPetugas: requests.filter(r => r.status === "approved" && r.approved_by_role === "petugas").length,
    rejectedByAdmin: requests.filter(r => r.status === "rejected" && r.approved_by_role === "admin").length,
    rejectedByPetugas: requests.filter(r => r.status === "rejected" && r.approved_by_role === "petugas").length,
  };

  const getStatusStyle = (status) => {
    switch(status) {
      case "pending": return { bg: "#fffbeb", color: "#d97706" };
      case "approved": return { bg: "#f0fdf4", color: "#16a34a" };
      case "rejected": return { bg: "#fff1f2", color: "#ef4444" };
      default: return { bg: "#f5f6fa", color: "#6b7280" };
    }
  };

  return (
    <DashboardLayout title="Request Perpanjangan">
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "22px" }}>
            <div>
              <h2 style={{ fontWeight: 600, fontSize: "20px", color: "#1a1d23", margin: 0 }}>Request Perpanjangan</h2>
              <p style={{ color: "#8b92a5", fontSize: "13px", marginTop: "3px", margin: 0 }}>Kelola permintaan perpanjangan dari anggota</p>
            </div>
          </div>

          {/* Statistik Monitoring */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "20px" }}>
            <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "16px" }}>
              <div style={{ fontSize: "11.5px", color: "#8b92a5", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.4px", fontWeight: 500 }}>Total Request</div>
              <div style={{ fontWeight: 700, fontSize: "24px", color: "#1a1d23", letterSpacing: "-0.5px" }}>{stats.total}</div>
            </div>
            <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: "10px", padding: "16px" }}>
              <div style={{ fontSize: "11.5px", color: "#92400e", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.4px", fontWeight: 500 }}>Menunggu</div>
              <div style={{ fontWeight: 700, fontSize: "24px", color: "#d97706", letterSpacing: "-0.5px" }}>{stats.pending}</div>
            </div>
            <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "10px", padding: "16px" }}>
              <div style={{ fontSize: "11.5px", color: "#15803d", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.4px", fontWeight: 500 }}>Disetujui</div>
              <div style={{ fontWeight: 700, fontSize: "24px", color: "#16a34a", letterSpacing: "-0.5px" }}>{stats.approved}</div>
              <div style={{ fontSize: "10.5px", color: "#15803d", marginTop: "4px" }}>Admin: {stats.approvedByAdmin} | Petugas: {stats.approvedByPetugas}</div>
            </div>
            <div style={{ background: "#fff1f2", border: "1px solid #fecdd3", borderRadius: "10px", padding: "16px" }}>
              <div style={{ fontSize: "11.5px", color: "#dc2626", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.4px", fontWeight: 500 }}>Ditolak</div>
              <div style={{ fontWeight: 700, fontSize: "24px", color: "#ef4444", letterSpacing: "-0.5px" }}>{stats.rejected}</div>
              <div style={{ fontSize: "10.5px", color: "#dc2626", marginTop: "4px" }}>Admin: {stats.rejectedByAdmin} | Petugas: {stats.rejectedByPetugas}</div>
            </div>
          </div>

          {/* Filter */}
          <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
            <button onClick={() => setFilter("pending")} style={{ padding: "8px 16px", background: filter === "pending" ? "#d97706" : "#fff", color: filter === "pending" ? "#fff" : "#6b7280", border: "1px solid #e8eaed", borderRadius: "7px", fontSize: "13px", fontWeight: 500, cursor: "pointer", fontFamily: "'Inter', sans-serif" }}>
              Menunggu ({requests.filter(r => r.status === "pending").length})
            </button>
            <button onClick={() => setFilter("approved")} style={{ padding: "8px 16px", background: filter === "approved" ? "#16a34a" : "#fff", color: filter === "approved" ? "#fff" : "#6b7280", border: "1px solid #e8eaed", borderRadius: "7px", fontSize: "13px", fontWeight: 500, cursor: "pointer", fontFamily: "'Inter', sans-serif" }}>
              Disetujui ({requests.filter(r => r.status === "approved").length})
            </button>
            <button onClick={() => setFilter("rejected")} style={{ padding: "8px 16px", background: filter === "rejected" ? "#ef4444" : "#fff", color: filter === "rejected" ? "#fff" : "#6b7280", border: "1px solid #e8eaed", borderRadius: "7px", fontSize: "13px", fontWeight: 500, cursor: "pointer", fontFamily: "'Inter', sans-serif" }}>
              Ditolak ({requests.filter(r => r.status === "rejected").length})
            </button>
          </div>

          {/* Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))", gap: "14px" }}>
            {loading ? (
              <div style={{ textAlign: "center", padding: "40px", color: "#8b92a5", gridColumn: "1 / -1" }}>Memuat data...</div>
            ) : filteredRequests.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px", color: "#8b92a5", gridColumn: "1 / -1" }}>Tidak ada request {filter}</div>
            ) : (
              filteredRequests.map(request => {
                const statusStyle = getStatusStyle(request.status);
                return (
                  <div key={request.id} style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "18px" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", padding: "3px 10px", borderRadius: "5px", fontSize: "11px", fontWeight: 500, background: statusStyle.bg, color: statusStyle.color }}>
                        {request.status === "pending" ? "Menunggu" : request.status === "approved" ? "Disetujui" : "Ditolak"}
                      </span>
                      <span style={{ fontSize: "11px", color: "#8b92a5" }}>{new Date(request.created_at).toLocaleString("id-ID")}</span>
                    </div>
                    
                    <div style={{ marginBottom: "12px" }}>
                      <p style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23", margin: "0 0 4px 0" }}>{request.user_name}</p>
                      <p style={{ fontSize: "12px", color: "#8b92a5", margin: 0 }}>{request.nomor_anggota}</p>
                    </div>

                    <div style={{ padding: "12px", background: "#f9fafb", borderRadius: "8px", marginBottom: "12px" }}>
                      <p style={{ fontSize: "13px", fontWeight: 500, color: "#1a1d23", margin: "0 0 6px 0" }}>{request.book_title}</p>
                      <p style={{ fontSize: "12px", color: "#6b7280", margin: "0 0 4px 0" }}>
                        <strong>Dipinjam:</strong> {new Date(request.tanggal_pinjam).toLocaleDateString("id-ID")}
                      </p>
                      <p style={{ fontSize: "12px", color: "#6b7280", margin: 0 }}>
                        <strong>Kembali:</strong> {new Date(request.tanggal_kembali).toLocaleDateString("id-ID")}
                      </p>
                    </div>

                    <div style={{ padding: "10px 12px", background: "#fffbeb", border: "1px solid #fde68a", borderRadius: "8px", marginBottom: "12px" }}>
                      <p style={{ fontSize: "11px", color: "#92400e", fontWeight: 600, margin: "0 0 4px 0" }}>Alasan:</p>
                      <p style={{ fontSize: "12px", color: "#78350f", margin: 0 }}>{request.reason}</p>
                    </div>

                    {request.status === "pending" && (
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button onClick={() => handleApprove(request)} style={{ flex: 1, padding: "8px", background: "#f0fdf4", border: "1px solid #bbf7d0", color: "#16a34a", borderRadius: "7px", fontSize: "12px", fontWeight: 600, cursor: "pointer", fontFamily: "'Inter', sans-serif" }}>
                          ✓ Setujui
                        </button>
                        <button onClick={() => handleReject(request)} style={{ flex: 1, padding: "8px", background: "#fff1f2", border: "1px solid #fecdd3", color: "#ef4444", borderRadius: "7px", fontSize: "12px", fontWeight: 600, cursor: "pointer", fontFamily: "'Inter', sans-serif" }}>
                          ✕ Tolak
                        </button>
                      </div>
                    )}

                    {request.status === "approved" && (
                      <div style={{ fontSize: "12px", color: "#16a34a" }}>
                        <p style={{ margin: "0 0 2px 0", fontWeight: 600 }}>✓ Disetujui oleh {request.approved_by_name}</p>
                        <span style={{ fontSize: "10.5px", background: request.approved_by_role === "admin" ? "#eff6ff" : "#f0fdf4", color: request.approved_by_role === "admin" ? "#2563eb" : "#16a34a", padding: "2px 6px", borderRadius: "4px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.3px" }}>
                          {request.approved_by_role === "admin" ? "Admin" : "Petugas"}
                        </span>
                      </div>
                    )}

                    {request.status === "rejected" && (
                      <div style={{ fontSize: "12px", color: "#ef4444" }}>
                        <p style={{ margin: "0 0 4px 0", fontWeight: 600 }}>✕ Ditolak oleh {request.approved_by_name}</p>
                        <span style={{ fontSize: "10.5px", background: request.approved_by_role === "admin" ? "#eff6ff" : "#fffbeb", color: request.approved_by_role === "admin" ? "#2563eb" : "#d97706", padding: "2px 6px", borderRadius: "4px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.3px", marginBottom: "4px", display: "inline-block" }}>
                          {request.approved_by_role === "admin" ? "Admin" : "Petugas"}
                        </span>
                        {request.rejection_reason && (
                          <p style={{ margin: "4px 0 0 0", fontSize: "11px" }}>Alasan: {request.rejection_reason}</p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

      {/* Modal Reject */}
      {showRejectModal && selectedRequest && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "#fff", borderRadius: "10px", padding: "24px", width: "90%", maxWidth: "500px" }}>
            <h3 style={{ margin: "0 0 16px 0", fontSize: "18px", fontWeight: 600, color: "#1a1d23" }}>Tolak Request Perpanjangan</h3>
            <div style={{ marginBottom: "16px", padding: "12px", background: "#f9fafb", borderRadius: "8px" }}>
              <p style={{ margin: "0 0 4px 0", fontSize: "13px", color: "#6b7280" }}><strong>Anggota:</strong> {selectedRequest.user_name}</p>
              <p style={{ margin: 0, fontSize: "13px", color: "#6b7280" }}><strong>Buku:</strong> {selectedRequest.book_title}</p>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: 500, color: "#1a1d23" }}>Alasan Penolakan</label>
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
