
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import { getGenreStyle } from "../utils/colorUtils";

export default function BookDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isPetugas = user.role === "petugas";

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/books/${id}`);
        const data = await response.json();
        setBook(data.book);
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchBook();
  }, [id]);

  if (loading) return <DashboardLayout title="Loading..."><div style={{ padding: "40px", textAlign: "center" }}>Memuat...</div></DashboardLayout>;
  if (!book) return <DashboardLayout title="Not Found"><div style={{ padding: "40px", textAlign: "center" }}>Buku tidak ditemukan</div></DashboardLayout>;

  return (
    <DashboardLayout title="Detail Buku">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
        <button onClick={() => navigate(isPetugas ? "/dashboard/petugas/katalog" : "/dashboard/books")} style={{ width: "32px", height: "32px", borderRadius: "8px", border: "1px solid #e8eaed", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#6b7280" }}>
          <i className="fas fa-arrow-left" style={{ fontSize: "14px" }}></i>
        </button>
        {!isPetugas && (
          <div style={{ display: "flex", gap: "8px" }}>
            <button onClick={() => navigate(`/dashboard/books/edit/${id}`)} style={{ display: "flex", alignItems: "center", gap: "7px", background: "#2563eb", color: "white", border: "none", padding: "9px 16px", borderRadius: "8px", fontSize: "13.5px", fontWeight: 600, cursor: "pointer" }}>
              <i className="fas fa-edit" style={{ fontSize: "13px" }}></i>
              Edit Buku
            </button>
          </div>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: "20px" }}>
        {/* Sidebar */}
        <div>
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", padding: "20px", marginBottom: "16px" }}>
            {book.cover_image ? (
              <img src={book.cover_image} alt={book.judul} style={{ width: "100%", borderRadius: "8px", marginBottom: "16px" }} />
            ) : (
              <div style={{ width: "100%", height: "380px", borderRadius: "8px", background: "linear-gradient(135deg, #3b82f6, #1d4ed8)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: "48px", fontWeight: 700, marginBottom: "16px" }}>
                {book.judul.substring(0, 2).toUpperCase()}
              </div>
            )}
            
            {book.preview_pdf && (
              <button onClick={() => window.open(book.preview_pdf, '_blank')} style={{ width: "100%", padding: "10px", background: "#dc2626", color: "white", border: "none", borderRadius: "8px", fontSize: "13px", fontWeight: 600, cursor: "pointer", marginBottom: "12px" }}>
                <i className="fas fa-file-pdf" style={{ marginRight: "8px" }}></i>
                Preview PDF
              </button>
            )}

            <div style={{ padding: "12px", background: "#f9fafb", borderRadius: "8px" }}>
              <div style={{ fontSize: "11px", color: "#8b92a5", marginBottom: "8px" }}>INFORMASI</div>
              {book.rating > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #f3f4f6", fontSize: "12px" }}>
                  <span style={{ color: "#6b7280" }}>Rating</span>
                  <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <span style={{ color: "#f59e0b", fontSize: "13px" }}>⭐</span>
                    <span style={{ fontWeight: 600, color: "#1a1d23" }}>{parseFloat(book.rating).toFixed(1)}</span>
                    <span style={{ fontSize: "10px", color: "#9ca3af" }}>({book.total_rating})</span>
                  </div>
                </div>
              )}
              {!isPetugas && (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #f3f4f6", fontSize: "12px" }}>
                    <span style={{ color: "#6b7280" }}>Stok</span>
                    <span style={{ fontWeight: 600, color: "#1a1d23" }}>{book.stok}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #f3f4f6", fontSize: "12px" }}>
                    <span style={{ color: "#6b7280" }}>Dipinjam</span>
                    <span style={{ fontWeight: 600, color: "#1a1d23" }}>{book.total_dipinjam || 0}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #f3f4f6", fontSize: "12px" }}>
                    <span style={{ color: "#6b7280" }}>Dibaca</span>
                    <span style={{ fontWeight: 600, color: "#1a1d23" }}>{book.total_dibaca || 0}</span>
                  </div>
                </>
              )}
              <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #f3f4f6", fontSize: "12px" }}>
                <span style={{ color: "#6b7280" }}>Halaman</span>
                <span style={{ fontWeight: 600, color: "#1a1d23" }}>{book.jumlah_halaman || '-'}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: "12px" }}>
                <span style={{ color: "#6b7280" }}>Status</span>
                <span style={{ padding: "2px 8px", borderRadius: "4px", fontSize: "11px", fontWeight: 500, background: book.status === 'tersedia' ? '#f0fdf4' : '#fff1f2', color: book.status === 'tersedia' ? '#16a34a' : '#ef4444' }}>
                  {book.status === 'tersedia' ? 'Tersedia' : 'Habis'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div>
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", padding: "24px", marginBottom: "16px" }}>
            <h1 style={{ fontSize: "24px", fontWeight: 700, color: "#1a1d23", marginBottom: "8px" }}>{book.judul}</h1>
            <div style={{ fontSize: "16px", color: "#6b7280", marginBottom: "16px" }}>oleh {book.pengarang}</div>
            
            {book.genre && (
              <div style={{ display: "flex", gap: "6px", marginBottom: "16px", flexWrap: "wrap" }}>
                {book.genre.split(',').map((g, i) => {
                  const genre = g.trim();
                  const style = getGenreStyle(genre);
                  return <span key={i} style={{ padding: '4px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 500, background: style.bg, color: style.color }}>{genre}</span>;
                })}
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginBottom: "24px" }}>
              <div style={{ padding: "12px", background: "#f9fafb", borderRadius: "8px" }}>
                <div style={{ fontSize: "11px", color: "#8b92a5", marginBottom: "4px" }}>Penerbit</div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>{book.penerbit || '-'}</div>
              </div>
              <div style={{ padding: "12px", background: "#f9fafb", borderRadius: "8px" }}>
                <div style={{ fontSize: "11px", color: "#8b92a5", marginBottom: "4px" }}>Tahun Terbit</div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>{book.tahun_terbit || '-'}</div>
              </div>
              <div style={{ padding: "12px", background: "#f9fafb", borderRadius: "8px" }}>
                <div style={{ fontSize: "11px", color: "#8b92a5", marginBottom: "4px" }}>ISBN</div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23", fontFamily: "monospace" }}>{book.isbn || '-'}</div>
              </div>
            </div>

            <div>
              <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23", marginBottom: "8px" }}>Deskripsi</div>
              <div style={{ fontSize: "14px", color: "#6b7280", lineHeight: "1.6", whiteSpace: "pre-wrap" }}>
                {book.deskripsi || 'Tidak ada deskripsi'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
