import { useState } from "react";

export default function DashboardTopbar({ title = "Dashboard" }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showUserMenu, setShowUserMenu] = useState(false);
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = user.nama || "User";
  const userRole = user.role === "admin" ? "Admin" : user.role === "petugas" ? "Petugas" : "Anggota";
  const initials = userName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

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

  const avatarColor = user.role === "admin" ? "#2563eb" : user.role === "petugas" ? "#16a34a" : "#8b5cf6";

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
        <div style={{ position: "relative" }}>
          <div 
            onClick={() => setShowUserMenu(!showUserMenu)}
            style={{ width: "34px", height: "34px", borderRadius: "50%", background: avatarColor, display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700, fontSize: "13px", cursor: "pointer", transition: "all 0.2s" }}
          >
            {initials}
          </div>
          {showUserMenu && (
            <>
              <div onClick={() => setShowUserMenu(false)} style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 999 }} />
              <div style={{ position: "absolute", top: "calc(100% + 8px)", right: 0, width: "220px", background: "#fff", border: "1px solid #e8eaed", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", zIndex: 1000, overflow: "hidden" }}>
                <div style={{ padding: "14px 16px", borderBottom: "1px solid #f3f4f6" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                    <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: avatarColor, display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700, fontSize: "14px", flexShrink: 0 }}>{initials}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "13px", fontWeight: 600, color: "#1a1d23", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{userName}</div>
                      <div style={{ fontSize: "11px", color: "#8b92a5", marginTop: 1 }}>{user.email || ""}</div>
                    </div>
                  </div>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: 4, background: userRole === "Admin" ? "#eff6ff" : "#f0fdf4", border: userRole === "Admin" ? "1px solid #bfdbfe" : "1px solid #bbf7d0", color: userRole === "Admin" ? "#2563eb" : "#16a34a", fontSize: 10, fontWeight: 600, padding: "3px 8px", borderRadius: 5 }}>
                    <div style={{ width: 5, height: 5, background: userRole === "Admin" ? "#2563eb" : "#16a34a", borderRadius: "50%" }} />
                    {userRole}
                  </div>
                </div>
                <div style={{ padding: "6px" }}>
                  <button onClick={handleLogout} style={{ width: "100%", padding: "10px 12px", borderRadius: 6, border: "none", background: "transparent", color: "#ef4444", fontSize: 13, fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", gap: 8, transition: "all 0.12s", fontFamily: "'Inter', sans-serif" }} onMouseEnter={(e) => e.currentTarget.style.background = "#fff1f2"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                    <svg style={{ width: 16, height: 16 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                    Logout
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
