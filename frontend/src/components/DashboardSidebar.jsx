import { Link, useLocation } from "react-router-dom";
import logoAplikasi from "../assets/logoaplikasi.png";

export default function DashboardSidebar() {
  const location = useLocation();

  const isActive = (path) => {
    if (path === "/dashboard/books") {
      return location.pathname === path || 
             location.pathname === "/add-book" || 
             location.pathname.startsWith("/dashboard/books/");
    }
    if (path === "/dashboard/categories") {
      return location.pathname === path || location.pathname.startsWith("/dashboard/categories/");
    }
    if (path === "/dashboard/genres") {
      return location.pathname === path || location.pathname.startsWith("/dashboard/genres/");
    }
    if (path === "/dashboard/reports") {
      return location.pathname === path || 
             location.pathname === "/dashboard/analytics-buku" ||
             location.pathname === "/dashboard/laporan-peminjaman" ||
             location.pathname === "/dashboard/laporan-keuangan" ||
             location.pathname === "/dashboard/laporan-pengguna";
    }
    return location.pathname === path;
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <aside className="sidebar">
      <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid #e8eaed", display: "flex", alignItems: "center", gap: "10px" }}>
        <img src={logoAplikasi} alt="Ei-Book" style={{ width: "32px", height: "32px", borderRadius: "8px" }} />
        <div style={{ fontWeight: 700, fontSize: "15px", color: "#1a1d23" }}>Ei-Book</div>
      </div>

      <div style={{ padding: "14px 10px 4px" }}>
        <div style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.8px", color: "#b0b7c3", padding: "0 10px", marginBottom: "4px", fontWeight: 500 }}>Utama</div>
        <Link to="/dashboard/admin" style={{ display: "flex", alignItems: "center", gap: "9px", padding: "8px 10px", borderRadius: "7px", color: isActive("/dashboard/admin") ? "#2563eb" : "#6b7280", fontSize: "13.5px", fontWeight: isActive("/dashboard/admin") ? 500 : 400, textDecoration: "none", background: isActive("/dashboard/admin") ? "#eff6ff" : "transparent", position: "relative", transition: "all 0.12s", cursor: "pointer" }} onMouseEnter={(e) => { if (!isActive("/dashboard/admin")) e.currentTarget.style.background = "#f9fafb"; }} onMouseLeave={(e) => { if (!isActive("/dashboard/admin")) e.currentTarget.style.background = "transparent"; }}>
          {isActive("/dashboard/admin") && <span style={{ position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)", width: "3px", height: "18px", background: "#2563eb", borderRadius: "0 3px 3px 0" }}></span>}
          <svg style={{ width: "16px", height: "16px", flexShrink: 0, opacity: isActive("/dashboard/admin") ? 1 : 0.6 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
          Dashboard
        </Link>
      </div>

      <div style={{ padding: "14px 10px 4px" }}>
        <div style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.8px", color: "#b0b7c3", padding: "0 10px", marginBottom: "4px", fontWeight: 500 }}>Koleksi</div>
        <Link to="/dashboard/books" style={{ display: "flex", alignItems: "center", gap: "9px", padding: "8px 10px", borderRadius: "7px", color: isActive("/dashboard/books") ? "#2563eb" : "#6b7280", fontSize: "13.5px", fontWeight: isActive("/dashboard/books") ? 500 : 400, textDecoration: "none", background: isActive("/dashboard/books") ? "#eff6ff" : "transparent", position: "relative", transition: "all 0.12s", cursor: "pointer" }} onMouseEnter={(e) => { if (!isActive("/dashboard/books")) e.currentTarget.style.background = "#f9fafb"; }} onMouseLeave={(e) => { if (!isActive("/dashboard/books")) e.currentTarget.style.background = "transparent"; }}>
          {isActive("/dashboard/books") && <span style={{ position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)", width: "3px", height: "18px", background: "#2563eb", borderRadius: "0 3px 3px 0" }}></span>}
          <svg style={{ width: "16px", height: "16px", flexShrink: 0, opacity: isActive("/dashboard/books") ? 1 : 0.6 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
          Kelola Buku
        </Link>
        <Link to="/dashboard/categories" style={{ display: "flex", alignItems: "center", gap: "9px", padding: "8px 10px", borderRadius: "7px", color: isActive("/dashboard/categories") ? "#2563eb" : "#6b7280", fontSize: "13.5px", fontWeight: isActive("/dashboard/categories") ? 500 : 400, textDecoration: "none", background: isActive("/dashboard/categories") ? "#eff6ff" : "transparent", position: "relative", transition: "all 0.12s", cursor: "pointer" }} onMouseEnter={(e) => { if (!isActive("/dashboard/categories")) e.currentTarget.style.background = "#f9fafb"; }} onMouseLeave={(e) => { if (!isActive("/dashboard/categories")) e.currentTarget.style.background = "transparent"; }}>
          {isActive("/dashboard/categories") && <span style={{ position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)", width: "3px", height: "18px", background: "#2563eb", borderRadius: "0 3px 3px 0" }}></span>}
          <svg style={{ width: "16px", height: "16px", flexShrink: 0, opacity: isActive("/dashboard/categories") ? 1 : 0.6 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 7h10M7 12h10M7 17h6"/><rect x="2" y="2" width="20" height="20" rx="3"/></svg>
          Kategori
        </Link>
        <Link to="/dashboard/genres" style={{ display: "flex", alignItems: "center", gap: "9px", padding: "8px 10px", borderRadius: "7px", color: isActive("/dashboard/genres") ? "#2563eb" : "#6b7280", fontSize: "13.5px", fontWeight: isActive("/dashboard/genres") ? 500 : 400, textDecoration: "none", background: isActive("/dashboard/genres") ? "#eff6ff" : "transparent", position: "relative", transition: "all 0.12s", cursor: "pointer" }} onMouseEnter={(e) => { if (!isActive("/dashboard/genres")) e.currentTarget.style.background = "#f9fafb"; }} onMouseLeave={(e) => { if (!isActive("/dashboard/genres")) e.currentTarget.style.background = "transparent"; }}>
          {isActive("/dashboard/genres") && <span style={{ position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)", width: "3px", height: "18px", background: "#2563eb", borderRadius: "0 3px 3px 0" }}></span>}
          <svg style={{ width: "16px", height: "16px", flexShrink: 0, opacity: isActive("/dashboard/genres") ? 1 : 0.6 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
          Genre
        </Link>
      </div>

      <div style={{ padding: "14px 10px 4px" }}>
        <div style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.8px", color: "#b0b7c3", padding: "0 10px", marginBottom: "4px", fontWeight: 500 }}>Riwayat Transaksi</div>
        <Link to="/dashboard/borrowing-history" style={{ display: "flex", alignItems: "center", gap: "9px", padding: "8px 10px", borderRadius: "7px", color: "#6b7280", fontSize: "13.5px", fontWeight: 400, textDecoration: "none", transition: "all 0.12s", cursor: "pointer" }} onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
          <svg style={{ width: "16px", height: "16px", flexShrink: 0, opacity: 0.6 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
          Riwayat Peminjaman
        </Link>
        <Link to="/dashboard/return-history" style={{ display: "flex", alignItems: "center", gap: "9px", padding: "8px 10px", borderRadius: "7px", color: "#6b7280", fontSize: "13.5px", fontWeight: 400, textDecoration: "none", transition: "all 0.12s", cursor: "pointer" }} onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
          <svg style={{ width: "16px", height: "16px", flexShrink: 0, opacity: 0.6 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.5"/></svg>
          Riwayat Pengembalian
        </Link>
        <Link to="/dashboard/fine-history" style={{ display: "flex", alignItems: "center", gap: "9px", padding: "8px 10px", borderRadius: "7px", color: "#6b7280", fontSize: "13.5px", fontWeight: 400, textDecoration: "none", transition: "all 0.12s", cursor: "pointer" }} onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
          <svg style={{ width: "16px", height: "16px", flexShrink: 0, opacity: 0.6 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          Riwayat Denda
        </Link>
      </div>

      <div style={{ padding: "14px 10px 4px" }}>
        <div style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.8px", color: "#b0b7c3", padding: "0 10px", marginBottom: "4px", fontWeight: 500 }}>Pengguna</div>
        <Link to="/dashboard/members" style={{ display: "flex", alignItems: "center", gap: "9px", padding: "8px 10px", borderRadius: "7px", color: "#6b7280", fontSize: "13.5px", fontWeight: 400, textDecoration: "none", transition: "all 0.12s", cursor: "pointer" }} onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
          <svg style={{ width: "16px", height: "16px", flexShrink: 0, opacity: 0.6 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          Kelola Anggota
        </Link>
        <Link to="/dashboard/staff" style={{ display: "flex", alignItems: "center", gap: "9px", padding: "8px 10px", borderRadius: "7px", color: "#6b7280", fontSize: "13.5px", fontWeight: 400, textDecoration: "none", transition: "all 0.12s", cursor: "pointer" }} onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
          <svg style={{ width: "16px", height: "16px", flexShrink: 0, opacity: 0.6 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          Kelola Petugas
        </Link>
      </div>

      <div style={{ padding: "14px 10px 4px" }}>
        <div style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.8px", color: "#b0b7c3", padding: "0 10px", marginBottom: "4px", fontWeight: 500 }}>Keuangan</div>
        <Link to="/dashboard/payments" style={{ display: "flex", alignItems: "center", gap: "9px", padding: "8px 10px", borderRadius: "7px", color: "#6b7280", fontSize: "13.5px", fontWeight: 400, textDecoration: "none", transition: "all 0.12s", cursor: "pointer" }} onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
          <svg style={{ width: "16px", height: "16px", flexShrink: 0, opacity: 0.6 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
          Pembayaran E-Wallet
        </Link>
        <Link to="/dashboard/financial-reports" style={{ display: "flex", alignItems: "center", gap: "9px", padding: "8px 10px", borderRadius: "7px", color: "#6b7280", fontSize: "13.5px", fontWeight: 400, textDecoration: "none", transition: "all 0.12s", cursor: "pointer" }} onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
          <svg style={{ width: "16px", height: "16px", flexShrink: 0, opacity: 0.6 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          Laporan Keuangan
        </Link>
      </div>

      <div style={{ padding: "14px 10px 4px" }}>
        <div style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.8px", color: "#b0b7c3", padding: "0 10px", marginBottom: "4px", fontWeight: 500 }}>Sistem</div>
        <Link to="/dashboard/reports" style={{ display: "flex", alignItems: "center", gap: "9px", padding: "8px 10px", borderRadius: "7px", color: isActive("/dashboard/reports") ? "#2563eb" : "#6b7280", fontSize: "13.5px", fontWeight: isActive("/dashboard/reports") ? 500 : 400, textDecoration: "none", background: isActive("/dashboard/reports") ? "#eff6ff" : "transparent", position: "relative", transition: "all 0.12s", cursor: "pointer" }} onMouseEnter={(e) => { if (!isActive("/dashboard/reports")) e.currentTarget.style.background = "#f9fafb"; }} onMouseLeave={(e) => { if (!isActive("/dashboard/reports")) e.currentTarget.style.background = "transparent"; }}>
          {isActive("/dashboard/reports") && <span style={{ position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)", width: "3px", height: "18px", background: "#2563eb", borderRadius: "0 3px 3px 0" }}></span>}
          <svg style={{ width: "16px", height: "16px", flexShrink: 0, opacity: isActive("/dashboard/reports") ? 1 : 0.6 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          Laporan & Statistik
        </Link>
        <Link to="/dashboard/settings" style={{ display: "flex", alignItems: "center", gap: "9px", padding: "8px 10px", borderRadius: "7px", color: "#6b7280", fontSize: "13.5px", fontWeight: 400, textDecoration: "none", transition: "all 0.12s", cursor: "pointer" }} onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
          <svg style={{ width: "16px", height: "16px", flexShrink: 0, opacity: 0.6 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></svg>
          Pengaturan
        </Link>
      </div>

      <div style={{ marginTop: "auto", padding: "14px 20px", borderTop: "1px solid #e8eaed" }}>
        <button onClick={handleLogout} style={{ width: "100%", padding: "10px", borderRadius: "7px", border: "1px solid #e8eaed", background: "#fff", color: "#ef4444", fontSize: "13px", fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", transition: "all 0.12s" }} onMouseEnter={(e) => { e.currentTarget.style.background = "#fef2f2"; e.currentTarget.style.borderColor = "#fecaca"; }} onMouseLeave={(e) => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.borderColor = "#e8eaed"; }}>
          <svg style={{ width: "16px", height: "16px" }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          Logout
        </button>
      </div>
    </aside>
  );
}
