import { Link, useLocation } from "react-router-dom";
import { useState, useEffect, useRef, useLayoutEffect } from "react";

const NavItem = ({ to, icon, label, badge, badgeColor, isActive, loading, activeItemRef }) => {
  const itemIsActive = isActive(to);
  
  return (
    <Link 
      to={to} 
      ref={itemIsActive ? activeItemRef : null}
      style={{
        display: "flex", alignItems: "center", gap: "9px", padding: "8px 10px",
        borderRadius: "7px", color: itemIsActive ? "#2563eb" : "#6b7280",
        fontSize: "13.5px", fontWeight: itemIsActive ? 500 : 400,
        textDecoration: "none", background: itemIsActive ? "#eff6ff" : "transparent",
        position: "relative", transition: "all 0.12s", cursor: "pointer"
      }} 
      onMouseEnter={(e) => { if (!itemIsActive) e.currentTarget.style.background = "#f9fafb"; }} 
      onMouseLeave={(e) => { if (!itemIsActive) e.currentTarget.style.background = "transparent"; }}
    >
      {itemIsActive && <span style={{ position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)", width: "3px", height: "18px", background: "#2563eb", borderRadius: "0 3px 3px 0" }} />}
      <svg style={{ width: "16px", height: "16px", flexShrink: 0, opacity: itemIsActive ? 1 : 0.6 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" dangerouslySetInnerHTML={{ __html: icon }} />
      <span style={{ flex: 1 }}>{label}</span>
      {!loading && badge !== undefined && badge !== null && <span style={{ background: badgeColor === "amber" ? "#f59e0b" : badgeColor === "blue" ? "#2563eb" : badgeColor === "green" ? "#16a34a" : "#ef4444", color: "white", fontSize: "10px", fontWeight: 600, padding: "1px 6px", borderRadius: "10px", minWidth: "18px", textAlign: "center", animation: "fadeIn 0.2s ease" }}>{badge}</span>}
    </Link>
  );
};

export default function DashboardSidebarPetugas() {
  const location = useLocation();
  const [badges, setBadges] = useState({ aktif: null, perpanjangan: null, terlambat: null, denda: null, pinjamOnline: null, kembaliOnline: null });
  const [loading, setLoading] = useState(true);
  const sidebarRef = useRef(null);
  const activeItemRef = useRef(null);

  // Save scroll position to sessionStorage on scroll
  useLayoutEffect(() => {
    const sidebar = sidebarRef.current;
    if (!sidebar) return;

    const handleScroll = () => {
      sessionStorage.setItem('sidebar-scroll-petugas', sidebar.scrollTop.toString());
    };

    sidebar.addEventListener('scroll', handleScroll, { passive: true });
    return () => sidebar.removeEventListener('scroll', handleScroll);
  }, []);

  // Restore scroll position from sessionStorage on mount and route change
  useLayoutEffect(() => {
    const sidebar = sidebarRef.current;
    if (!sidebar) return;

    const savedScroll = sessionStorage.getItem('sidebar-scroll-petugas');
    if (savedScroll) {
      sidebar.scrollTop = parseInt(savedScroll, 10);
    }
  }, [location.pathname]);

  useEffect(() => {
    const fetchBadges = async () => {
      try {
        const token = localStorage.getItem('token');
        
        const [borrowingsResponse, extensionResponse, borrowRequestsResponse, returnRequestsResponse] = await Promise.all([
          fetch('http://localhost:5000/api/borrowings/borrowings?status=dipinjam&limit=1000', {
            headers: { 'Authorization': `Bearer ${token}` }
          }),
          fetch('http://localhost:5000/api/borrowings/extension-requests?status=pending', {
            headers: { 'Authorization': `Bearer ${token}` }
          }),
          fetch('http://localhost:5000/api/borrowings/reservations?status=active', {
            headers: { 'Authorization': `Bearer ${token}` }
          }),
          fetch('http://localhost:5000/api/borrowings/borrowings?status=dipinjam&kanal=online&limit=1000', {
            headers: { 'Authorization': `Bearer ${token}` }
          })
        ]);
        
        const newBadges = {};
        
        if (borrowingsResponse.ok) {
          const data = await borrowingsResponse.json();
          newBadges.aktif = data.borrowings?.length || 0;
        }
        
        if (extensionResponse.ok) {
          const data = await extensionResponse.json();
          newBadges.perpanjangan = data.requests?.length || 0;
        }
        
        if (borrowRequestsResponse.ok) {
          const data = await borrowRequestsResponse.json();
          newBadges.pinjamOnline = data.reservations?.length || 0;
        }
        
        if (returnRequestsResponse.ok) {
          const data = await returnRequestsResponse.json();
          newBadges.kembaliOnline = data.borrowings?.filter(b => b.kanal === 'online')?.length || 0;
        }
        
        setBadges(prev => ({ ...prev, ...newBadges }));
      } catch (error) {
        console.error('Error fetching badges:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBadges();
  }, []);

  const isActive = (path) => {
    // Katalog Buku juga aktif saat di detail buku
    if (path === '/dashboard/petugas/katalog' && location.pathname.startsWith('/dashboard/books/')) {
      return true;
    }
    return location.pathname === path;
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <aside className="sidebar" ref={sidebarRef}>
      <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid #e8eaed", display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}>
        <div style={{ width: "32px", height: "32px", background: "#2563eb", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700, fontSize: "14px" }}>Ei</div>
        <div>
          <div style={{ fontWeight: 700, fontSize: "15px", color: "#1a1d23" }}>Ei-Book</div>
          <div style={{ fontSize: "10.5px", color: "#8b92a5", textTransform: "uppercase", letterSpacing: "0.4px", marginTop: "1px" }}>Manajemen Perpustakaan</div>
        </div>
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ padding: "14px 10px 4px" }}>
          <div style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.8px", color: "#b0b7c3", padding: "0 10px", marginBottom: "4px", fontWeight: 500 }}>Utama</div>
          <NavItem to="/dashboard/petugas" icon='<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>' label="Dashboard" isActive={isActive} activeItemRef={activeItemRef} />
          <NavItem to="/dashboard/petugas/katalog" icon='<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' label="Katalog Buku" isActive={isActive} activeItemRef={activeItemRef} />
        </div>

        <div style={{ padding: "14px 10px 4px" }}>
          <div style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.8px", color: "#b0b7c3", padding: "0 10px", marginBottom: "4px", fontWeight: 500 }}>Peminjaman</div>
          <NavItem to="/dashboard/petugas/pinjam-offline" icon='<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/>' label="Pinjam Offline" isActive={isActive} activeItemRef={activeItemRef} />
          <NavItem to="/dashboard/petugas/pinjam-online" icon='<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M12 11v6"/><path d="M9 14l3-3 3 3"/>' label="Pinjam Online" badge={badges.pinjamOnline} badgeColor="blue" isActive={isActive} loading={loading} activeItemRef={activeItemRef} />
          <NavItem to="/dashboard/petugas/peminjaman-aktif" icon='<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>' label="Peminjaman Aktif" badge={badges.aktif} badgeColor="amber" isActive={isActive} loading={loading} activeItemRef={activeItemRef} />
          <NavItem to="/dashboard/petugas/perpanjangan" icon='<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>' label="Perpanjangan" badge={badges.perpanjangan} badgeColor="blue" isActive={isActive} loading={loading} activeItemRef={activeItemRef} />
        </div>

        <div style={{ padding: "14px 10px 4px" }}>
          <div style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.8px", color: "#b0b7c3", padding: "0 10px", marginBottom: "4px", fontWeight: 500 }}>Pengembalian</div>
          <NavItem to="/dashboard/petugas/kembali-offline" icon='<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.5"/>' label="Kembali Offline" isActive={isActive} activeItemRef={activeItemRef} />
          <NavItem to="/dashboard/petugas/kembali-online" icon='<path d="M3 10h11M9 4L3 10l6 6"/><path d="M21 10v8a2 2 0 0 1-2 2H9"/>' label="Kembali Online" badge={badges.kembaliOnline} badgeColor="green" isActive={isActive} loading={loading} activeItemRef={activeItemRef} />
          <NavItem to="/dashboard/petugas/terlambat" icon='<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>' label="Buku Terlambat" badge={badges.terlambat} badgeColor="red" isActive={isActive} loading={loading} activeItemRef={activeItemRef} />
        </div>

        <div style={{ padding: "14px 10px 4px" }}>
          <div style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.8px", color: "#b0b7c3", padding: "0 10px", marginBottom: "4px", fontWeight: 500 }}>Denda & Kasus</div>
          <NavItem to="/dashboard/petugas/denda" icon='<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>' label="Denda Aktif" badge={badges.denda} badgeColor="red" isActive={isActive} loading={loading} activeItemRef={activeItemRef} />
          <NavItem to="/dashboard/petugas/hilang" icon='<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>' label="Buku Hilang" isActive={isActive} activeItemRef={activeItemRef} />
        </div>

        <div style={{ padding: "14px 10px 4px" }}>
          <div style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.8px", color: "#b0b7c3", padding: "0 10px", marginBottom: "4px", fontWeight: 500 }}>Lainnya</div>
          <NavItem to="/dashboard/petugas/riwayat" icon='<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>' label="Riwayat Transaksi" isActive={isActive} activeItemRef={activeItemRef} />
        </div>
      </div>

      <div style={{ marginTop: "auto", padding: "14px 20px", borderTop: "1px solid #e8eaed", flexShrink: 0 }}>
        <button onClick={handleLogout} style={{ width: "100%", padding: "10px", borderRadius: "7px", border: "1px solid #e8eaed", background: "#fff", color: "#ef4444", fontSize: "13px", fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", transition: "all 0.12s" }} onMouseEnter={(e) => { e.currentTarget.style.background = "#fef2f2"; e.currentTarget.style.borderColor = "#fecaca"; }} onMouseLeave={(e) => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.borderColor = "#e8eaed"; }}>
          <svg style={{ width: "16px", height: "16px" }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          Logout
        </button>
      </div>
    </aside>
  );
}
