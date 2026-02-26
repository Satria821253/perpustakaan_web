import { useState } from "react";

export default function DashboardTopbar({ title = "Dashboard" }) {
  const [searchQuery, setSearchQuery] = useState("");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = user.nama || "User";
  const userRole = user.role === "admin" ? "Admin" : user.role === "petugas" ? "Petugas" : "Anggota";
  const initials = userName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);

  const getCurrentDateTime = () => {
    const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    const now = new Date();
    const day = days[now.getDay()];
    const date = now.getDate();
    const month = months[now.getMonth()];
    const year = now.getFullYear();
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    return `${day}, ${date} ${month} ${year} • ${hours}:${minutes}`;
  };

  return (
    <div className="topbar">
      <span style={{ fontWeight: 600, fontSize: "16px", color: "#1a1d23" }}>{title}</span>
      <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "14px" }}>
        <div style={{ position: "relative" }}>
          <svg style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", width: "16px", height: "16px", opacity: 0.4, pointerEvents: "none" }} viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari buku atau anggota..." 
            style={{ 
              width: "260px", 
              padding: "8px 12px 8px 34px",
              border: "1px solid #e8eaed",
              borderRadius: "7px",
              fontSize: "13px",
              background: "#fff",
              color: "#1a1d23",
              outline: "none",
              transition: "all 0.2s",
              fontFamily: "'Inter', sans-serif"
            }}
          />
        </div>
        <span style={{ fontSize: "12px", color: "#8b92a5", fontWeight: 400, whiteSpace: "nowrap" }}>{getCurrentDateTime()}</span>
        <div style={{ width: "34px", height: "34px", borderRadius: "7px", background: "#fff", border: "1px solid #e8eaed", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", position: "relative", transition: "all 0.2s" }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          <div style={{ position: "absolute", top: "8px", right: "8px", width: "6px", height: "6px", background: "#ef4444", borderRadius: "50%", border: "1.5px solid #fff" }}></div>
        </div>
      </div>
    </div>
  );
}
