import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { Avatar, Chip } from "../components/common";
import { StaffModal } from "../components/modals";
import { useStaff } from "../hooks/useStaff";
import Notification from "../components/Notification";

export default function ManageStaff() {
  const { staff, loading, notification, saveStaff, toggleStatus, deleteStaff } = useStaff();
  const [modal, setModal] = useState(null);

  const handleSave = async (form) => {
    try {
      await saveStaff(form, modal);
      setModal(null);
    } catch (error) {
      // Error already handled in hook with notification
    }
  };

  return (
    <>
      <Notification notification={notification} />
      <DashboardLayout title="Kelola Petugas">
      {modal && (
        <StaffModal
          staff={modal.mode === "edit" ? modal.data : null}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: "#1a1d23", margin: 0 }}>Kelola Petugas</h2>
          <p style={{ fontSize: 13, color: "#8b92a5", margin: 0 }}>{staff.length} petugas terdaftar</p>
        </div>
        <button
          onClick={() => setModal({ mode: "add" })}
          style={{ padding: "9px 18px", borderRadius: 8, border: "none", background: "#2563eb", color: "#fff", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6 }}
        >
          <svg style={{ width: 15, height: 15 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Tambah Petugas
        </button>
      </div>

      <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: 12, overflow: "hidden" }}>
        {loading ? (
          <div style={{ padding: 60, textAlign: "center", color: "#8b92a5", fontSize: 14 }}>Memuat...</div>
        ) : staff.length === 0 ? (
          <div style={{ padding: 60, textAlign: "center", color: "#8b92a5", fontSize: 14 }}>Belum ada petugas</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Petugas", "Email", "Telepon", "Status", "Tgl Daftar", "Aksi"].map(h => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "#b0b7c3", textTransform: "uppercase", letterSpacing: "0.5px", background: "#f9fafb", borderBottom: "1px solid #f3f4f6" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {staff.map((s, i) => (
                <tr key={s.id} style={{ borderBottom: i < staff.length - 1 ? "1px solid #f9fafb" : "none", transition: "background 0.12s" }}
                  onMouseEnter={e => e.currentTarget.style.background = "#f9fafb"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Avatar name={s.nama} photo={s.photo_profile} />
                      <div style={{ fontSize: 13, fontWeight: 500, color: "#1a1d23" }}>{s.nama}</div>
                    </div>
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: 12, color: "#6b7280" }}>{s.email}</td>
                  <td style={{ padding: "12px 16px", fontSize: 12, color: "#6b7280" }}>{s.no_telepon || "-"}</td>
                  <td style={{ padding: "12px 16px" }}><Chip color={s.status === "active" ? "green" : "red"}>{s.status === "active" ? "Aktif" : "Nonaktif"}</Chip></td>
                  <td style={{ padding: "12px 16px", fontSize: 12, color: "#6b7280" }}>{s.created_at ? new Date(s.created_at).toLocaleDateString("id-ID") : "-"}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button onClick={() => setModal({ mode: "edit", data: s })} style={{ padding: "5px 10px", borderRadius: 6, fontSize: 12, fontWeight: 500, background: "#eff6ff", color: "#2563eb", border: "none", cursor: "pointer", fontFamily: "inherit" }}>Edit</button>
                      <button onClick={() => toggleStatus(s.id, s.status)} style={{ padding: "5px 10px", borderRadius: 6, fontSize: 12, fontWeight: 500, background: s.status === "active" ? "#fffbeb" : "#f0fdf4", color: s.status === "active" ? "#d97706" : "#16a34a", border: "none", cursor: "pointer", fontFamily: "inherit" }}>
                        {s.status === "active" ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                      <button onClick={() => deleteStaff(s.id)} style={{ padding: "5px 10px", borderRadius: 6, fontSize: 12, fontWeight: 500, background: "#fff1f2", color: "#ef4444", border: "none", cursor: "pointer", fontFamily: "inherit" }}>Hapus</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
    </>
  );
}
