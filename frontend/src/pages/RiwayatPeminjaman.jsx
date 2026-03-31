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
    purple: { bg:"#f5f3ff",  text:"#7c3aed" },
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

export default function RiwayatPeminjaman() {
  const [borrowings, setBorrowings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [deleteLoading, setDeleteLoading] = useState(null);

  useEffect(() => {
    fetchBorrowings();
  }, [filter]);

  const fetchBorrowings = async () => {
    setLoading(true);
    try {
      const params = { limit: 100 };
      if (filter !== "all") params.status = filter;
      
      const response = await borrowingsAPI.getAll(params);
      setBorrowings(response.borrowings || []);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm('Yakin ingin menghapus peminjaman ini? Stok buku akan dikembalikan jika status masih dipinjam.')) return;
    
    setDeleteLoading(id);
    try {
      await borrowingsAPI.delete(id);
      await fetchBorrowings();
      alert('Peminjaman berhasil dihapus');
    } catch (error) {
      console.error('Error:', error);
      alert(error.message || 'Gagal menghapus peminjaman');
    } finally {
      setDeleteLoading(null);
    }
  };

  const getStatusChip = (status) => {
    const map = {
      dipinjam: { color: "blue", label: "Dipinjam" },
      dikembalikan: { color: "green", label: "Dikembalikan" },
      terlambat: { color: "red", label: "Terlambat" }
    };
    const s = map[status] || { color: "gray", label: status };
    return <Chip color={s.color}>{s.label}</Chip>;
  };

  if (loading) {
    return (
      <DashboardLayout title="Riwayat Peminjaman">
        <div style={{ padding: "40px", textAlign: "center" }}>Memuat...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Riwayat Peminjaman">
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 600, color: "#1a1d23", margin: 0 }}>Riwayat Peminjaman</h2>
            <p style={{ fontSize: 13, color: "#8b92a5", marginTop: 2, margin: 0 }}>
              {borrowings.length} total peminjaman
            </p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => setFilter("all")} style={{ padding: "8px 16px", borderRadius: 8, border: filter === "all" ? "2px solid #2563eb" : "1px solid #e8eaed", background: filter === "all" ? "#eff6ff" : "#fff", color: filter === "all" ? "#2563eb" : "#6b7280", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>
              Semua
            </button>
            <button onClick={() => setFilter("dipinjam")} style={{ padding: "8px 16px", borderRadius: 8, border: filter === "dipinjam" ? "2px solid #2563eb" : "1px solid #e8eaed", background: filter === "dipinjam" ? "#eff6ff" : "#fff", color: filter === "dipinjam" ? "#2563eb" : "#6b7280", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>
              Dipinjam
            </button>
            <button onClick={() => setFilter("dikembalikan")} style={{ padding: "8px 16px", borderRadius: 8, border: filter === "dikembalikan" ? "2px solid #16a34a" : "1px solid #e8eaed", background: filter === "dikembalikan" ? "#f0fdf4" : "#fff", color: filter === "dikembalikan" ? "#16a34a" : "#6b7280", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>
              Dikembalikan
            </button>
            <button onClick={() => setFilter("terlambat")} style={{ padding: "8px 16px", borderRadius: 8, border: filter === "terlambat" ? "2px solid #ef4444" : "1px solid #e8eaed", background: filter === "terlambat" ? "#fff1f2" : "#fff", color: filter === "terlambat" ? "#ef4444" : "#6b7280", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>
              Terlambat
            </button>
          </div>
        </div>

        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: 12, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Anggota", "Buku", "Tgl Pinjam", "Jatuh Tempo", "Status", "Kanal", "Petugas", "Aksi"].map(h => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "#b0b7c3", textTransform: "uppercase", letterSpacing: "0.5px", background: "#f9fafb", borderBottom: "1px solid #f3f4f6" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {borrowings.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ padding: 60, textAlign: "center" }}>
                    <div style={{ fontSize: 14, color: "#8b92a5" }}>Tidak ada data peminjaman</div>
                  </td>
                </tr>
              ) : (
                borrowings.map((b, i) => (
                  <tr key={b.id} style={{ borderBottom: i < borrowings.length-1 ? "1px solid #f9fafb" : "none", cursor: "pointer", transition: "background 0.12s" }} onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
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
                      {getStatusChip(b.status)}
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
                      <button 
                        onClick={(e) => handleDelete(b.id, e)}
                        disabled={deleteLoading === b.id}
                        style={{ padding: "6px 12px", borderRadius: 6, fontSize: 12, fontWeight: 500, background: deleteLoading === b.id ? "#fca5a5" : "#ef4444", color: "white", border: "none", cursor: deleteLoading === b.id ? "not-allowed" : "pointer", fontFamily: "inherit", opacity: deleteLoading === b.id ? 0.6 : 1 }}
                      >
                        {deleteLoading === b.id ? "..." : "Hapus"}
                      </button>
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
