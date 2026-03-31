import { useState, useEffect } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { borrowingsAPI } from "../services/api";

const AVATAR_COLORS = ["#3b82f6","#10b981","#8b5cf6","#ec4899","#f59e0b","#06b6d4","#ef4444","#16a34a"];
const avatarColor = (name) => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
const initials = (name) => name.split(" ").slice(0,2).map(w=>w[0]).join("").toUpperCase();
const API_URL = 'http://localhost:5000';

function Avatar({ name, photo, size = 30 }) {
  const [imageError, setImageError] = useState(false);
  
  if (photo && !imageError) {
    const photoUrl = photo.startsWith('http') ? photo : `${API_URL}${photo}`;
    return (
      <img 
        src={photoUrl} 
        alt={name}
        onError={() => setImageError(true)}
        style={{
          width: size, 
          height: size, 
          borderRadius: "50%",
          objectFit: "cover",
          flexShrink: 0
        }}
      />
    );
  }
  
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

function Chip({ children, color }) {
  const map = {
    blue:   { bg:"#eff6ff",  text:"#2563eb" },
    green:  { bg:"#f0fdf4",  text:"#16a34a" },
    red:    { bg:"#fff1f2",  text:"#ef4444" },
    amber:  { bg:"#fffbeb",  text:"#d97706" },
    gray:   { bg:"#f3f4f6",  text:"#6b7280" },
  };
  const s = map[color] || map.gray;
  return (
    <span style={{
      display:"inline-flex", alignItems:"center", gap:4,
      padding:"3px 9px", borderRadius:6,
      fontSize:11.5, fontWeight:500,
      background: s.bg, color: s.text, whiteSpace:"nowrap"
    }}>
      {children}
    </span>
  );
}

export default function PeminjamanAktif() {
  const [borrowings, setBorrowings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [deleteLoading, setDeleteLoading] = useState(null);

  useEffect(() => {
    fetchBorrowings();
  }, []);

  const fetchBorrowings = async () => {
    try {
      const response = await borrowingsAPI.getAll({ status: "dipinjam", limit: 100 });
      setBorrowings(response.borrowings || []);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm('Yakin ingin menghapus peminjaman ini? Stok buku akan dikembalikan.')) return;
    
    setDeleteLoading(id);
    try {
      await borrowingsAPI.delete(id);
      await fetchBorrowings(); // Refresh data
      alert('Peminjaman berhasil dihapus');
    } catch (error) {
      console.error('Error:', error);
      alert(error.message || 'Gagal menghapus peminjaman');
    } finally {
      setDeleteLoading(null);
    }
  };

  const filteredBorrowings = borrowings.filter(b => {
    if (filter === "all") return true;
    if (filter === "jatuh_tempo") return b.hari_tersisa <= 3;
    if (filter === "normal") return b.hari_tersisa > 3;
    return true;
  });

  if (loading) {
    return (
      <DashboardLayout title="Peminjaman Aktif">
        <div style={{ padding: "40px", textAlign: "center" }}>Memuat...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Peminjaman Aktif">
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 600, color: "#1a1d23", margin: 0 }}>Peminjaman Aktif</h2>
            <p style={{ fontSize: 13, color: "#8b92a5", marginTop: 2, margin: 0 }}>
              {filteredBorrowings.length} peminjaman sedang berlangsung
            </p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => setFilter("all")} style={{ padding: "8px 16px", borderRadius: 8, border: filter === "all" ? "2px solid #2563eb" : "1px solid #e8eaed", background: filter === "all" ? "#eff6ff" : "#fff", color: filter === "all" ? "#2563eb" : "#6b7280", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>
              Semua ({borrowings.length})
            </button>
            <button onClick={() => setFilter("jatuh_tempo")} style={{ padding: "8px 16px", borderRadius: 8, border: filter === "jatuh_tempo" ? "2px solid #d97706" : "1px solid #e8eaed", background: filter === "jatuh_tempo" ? "#fffbeb" : "#fff", color: filter === "jatuh_tempo" ? "#d97706" : "#6b7280", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>
              Jatuh Tempo ({borrowings.filter(b => b.hari_tersisa <= 3).length})
            </button>
            <button onClick={() => setFilter("normal")} style={{ padding: "8px 16px", borderRadius: 8, border: filter === "normal" ? "2px solid #16a34a" : "1px solid #e8eaed", background: filter === "normal" ? "#f0fdf4" : "#fff", color: filter === "normal" ? "#16a34a" : "#6b7280", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>
              Normal ({borrowings.filter(b => b.hari_tersisa > 3).length})
            </button>
          </div>
        </div>

        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: 12, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Anggota", "Buku", "Tgl Pinjam", "Jatuh Tempo", "Sisa Hari", "Kanal", "Petugas", "Aksi"].map(h => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "#b0b7c3", textTransform: "uppercase", letterSpacing: "0.5px", background: "#f9fafb", borderBottom: "1px solid #f3f4f6" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredBorrowings.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ padding: 60, textAlign: "center" }}>
                    <div style={{ fontSize: 14, color: "#8b92a5" }}>Tidak ada peminjaman aktif</div>
                  </td>
                </tr>
              ) : (
                filteredBorrowings.map((b, i) => (
                  <tr key={b.id} style={{ borderBottom: i < filteredBorrowings.length-1 ? "1px solid #f9fafb" : "none", cursor: "pointer", transition: "background 0.12s" }} onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <Avatar name={b.user_nama} photo={b.photo_profile} size={36} />
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 500, color: "#1a1d23" }}>{b.user_nama}</div>
                          <div style={{ fontSize: 11, color: "#8b92a5" }}>{b.nomor_anggota}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: "#1a1d23" }}>{b.book_judul}</div>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 12, color: "#6b7280" }}>
                      {new Date(b.tanggal_pinjam).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 12, color: "#6b7280" }}>
                      {new Date(b.tanggal_kembali).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <Chip color={b.hari_tersisa <= 0 ? "red" : b.hari_tersisa <= 3 ? "amber" : "green"}>
                        {b.hari_tersisa <= 0 ? `Terlambat ${Math.abs(b.hari_tersisa)} hari` : `${b.hari_tersisa} hari lagi`}
                      </Chip>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <Chip color={b.kanal === "online" ? "blue" : "purple"}>
                        {b.kanal === "online" ? "Online" : "Offline"}
                      </Chip>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 12, color: "#6b7280" }}>
                      {b.petugas_nama || "-"}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button style={{ padding: "6px 12px", borderRadius: 6, fontSize: 12, fontWeight: 500, background: "#16a34a", color: "white", border: "none", cursor: "pointer", fontFamily: "inherit" }}>
                          Kembalikan
                        </button>
                        <button 
                          onClick={(e) => handleDelete(b.id, e)}
                          disabled={deleteLoading === b.id}
                          style={{ padding: "6px 12px", borderRadius: 6, fontSize: 12, fontWeight: 500, background: deleteLoading === b.id ? "#fca5a5" : "#ef4444", color: "white", border: "none", cursor: deleteLoading === b.id ? "not-allowed" : "pointer", fontFamily: "inherit", opacity: deleteLoading === b.id ? 0.6 : 1 }}
                        >
                          {deleteLoading === b.id ? "..." : "Hapus"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
