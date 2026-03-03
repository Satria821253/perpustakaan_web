import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import { genresAPI } from "../services/api";

export default function ManageGenres() {
  const navigate = useNavigate();
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null, name: '' });
  const [stats, setStats] = useState({ total: 0, totalBooks: 0, mostPopular: '' });

  useEffect(() => {
    fetchGenres();
  }, []);

  const fetchGenres = async () => {
    try {
      setLoading(true);
      const response = await genresAPI.getAll(false);
      setGenres(response.data || []);
      
      // Calculate stats
      const total = response.data?.length || 0;
      const totalBooks = response.data?.reduce((sum, genre) => sum + (genre.book_count || 0), 0) || 0;
      const mostPopular = response.data?.reduce((max, genre) => 
        (genre.book_count || 0) > (max.book_count || 0) ? genre : max, 
        response.data[0] || {}
      );
      
      setStats({
        total,
        totalBooks,
        mostPopular: mostPopular?.name || 'Belum ada'
      });
    } catch (error) {
      console.error('Error fetching genres:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (genre) => {
    setDeleteModal({ show: true, id: genre.id, name: genre.name });
  };

  const confirmDelete = async () => {
    try {
      await genresAPI.delete(deleteModal.id);
      setDeleteModal({ show: false, id: null, name: '' });
      fetchGenres();
      alert('Genre berhasil dihapus!');
    } catch (error) {
      alert(`Gagal menghapus genre: ${error.message}`);
    }
  };

  const totalBooks = genres.reduce((sum, genre) => sum + (genre.book_count || 0), 0);

  return (
    <DashboardLayout title="Genre Buku">
      <div style={{ padding: "24px 28px" }}>
        {/* Page Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
          <div>
            <h2 style={{ fontSize: "20px", fontWeight: 600, color: "#1a1d23", margin: 0 }}>Genre Buku</h2>
            <p style={{ fontSize: "13px", color: "#8b92a5", marginTop: "2px", margin: 0 }}>Kelola genre untuk klasifikasi koleksi buku perpustakaan.</p>
          </div>
        </div>

        {/* Stats Row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", marginBottom: "20px" }}>
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "36px", height: "36px", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", background: "#eff6ff", color: "#2563eb" }}>
              <i className="fas fa-tags" style={{ fontSize: "15px" }}></i>
            </div>
            <div>
              <div style={{ fontSize: "20px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{stats.total}</div>
              <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "1px" }}>Total Genre</div>
            </div>
          </div>
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "36px", height: "36px", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", background: "#f0fdf4", color: "#16a34a" }}>
              <i className="fas fa-book" style={{ fontSize: "15px" }}></i>
            </div>
            <div>
              <div style={{ fontSize: "20px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{stats.totalBooks.toLocaleString('id')}</div>
              <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "1px" }}>Total Buku</div>
            </div>
          </div>
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "36px", height: "36px", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", background: "#fffbeb", color: "#d97706" }}>
              <i className="fas fa-star" style={{ fontSize: "15px" }}></i>
            </div>
            <div>
              <div style={{ fontSize: "20px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>
                {genres.find(g => g.book_count === Math.max(...genres.map(g => g.book_count || 0)))?.book_count || 0}
              </div>
              <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "1px" }}>Terbanyak: {stats.mostPopular}</div>
            </div>
          </div>
        </div>

        {/* Grid Genres */}
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Daftar Genre</div>
              <div style={{ fontSize: "12px", color: "#8b92a5", marginTop: "1px" }}>{genres.length} genre terdaftar</div>
            </div>
            <button onClick={() => navigate('/dashboard/genres/add')} style={{ display: "flex", alignItems: "center", gap: "7px", background: "#2563eb", color: "white", border: "none", padding: "9px 16px", borderRadius: "8px", fontSize: "13.5px", fontWeight: 600, cursor: "pointer", fontFamily: "'Inter', sans-serif" }}>
              <i className="fas fa-plus" style={{ fontSize: "12px" }}></i>
              Tambah Genre
            </button>
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f9fafb", borderBottom: "1px solid #f3f4f6" }}>
                <th style={{ textAlign: "left", padding: "11px 16px", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", color: "#b0b7c3", whiteSpace: "nowrap" }}>Genre</th>
                <th style={{ textAlign: "left", padding: "11px 16px", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", color: "#b0b7c3", whiteSpace: "nowrap" }}>Deskripsi</th>
                <th style={{ textAlign: "center", padding: "11px 16px", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", color: "#b0b7c3", whiteSpace: "nowrap" }}>Jumlah Buku</th>
                <th style={{ textAlign: "left", padding: "11px 16px", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", color: "#b0b7c3", whiteSpace: "nowrap" }}>Proporsi</th>
                <th style={{ textAlign: "center", padding: "11px 16px", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", color: "#b0b7c3", whiteSpace: "nowrap" }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" style={{ textAlign: "center", padding: "40px", color: "#8b92a5" }}>Memuat data...</td></tr>
              ) : genres.length === 0 ? (
                <tr><td colSpan="5" style={{ textAlign: "center", padding: "40px", color: "#8b92a5" }}>Belum ada genre</td></tr>
              ) : (
                genres.map((genre) => {
                  const bookCount = genre.book_count || 0;
                  const percentage = totalBooks > 0 ? Math.round((bookCount / totalBooks) * 100) : 0;
                  
                  return (
                    <tr key={genre.id} style={{ borderBottom: "1px solid #f9fafb", transition: "background 0.1s" }}>
                      <td style={{ padding: "13px 16px", fontSize: "13px", color: "#374151", verticalAlign: "middle" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <div style={{ width: "10px", height: "10px", borderRadius: "50%", flexShrink: 0, background: genre.color || '#3b82f6' }}></div>
                          <div>
                            <div style={{ fontSize: "13.5px", fontWeight: 500, color: "#1a1d23" }}>{genre.name}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: "13px 16px", fontSize: "12.5px", color: "#8b92a5", maxWidth: "200px", verticalAlign: "middle" }}>
                        {genre.description || '—'}
                      </td>
                      <td style={{ padding: "13px 16px", textAlign: "center", verticalAlign: "middle" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", background: "#f3f4f6", color: "#374151", fontSize: "12px", fontWeight: 600, padding: "3px 10px", borderRadius: "6px", minWidth: "36px" }}>
                          {bookCount.toLocaleString('id')}
                        </span>
                      </td>
                      <td style={{ padding: "13px 16px", verticalAlign: "middle" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <div style={{ height: "5px", borderRadius: "4px", background: "#f3f4f6", width: "80px", overflow: "hidden" }}>
                            <div style={{ height: "100%", width: `${percentage}%`, borderRadius: "4px", background: genre.color || '#3b82f6' }}></div>
                          </div>
                          <span style={{ fontSize: "11px", color: "#8b92a5", minWidth: "28px" }}>{percentage}%</span>
                        </div>
                      </td>
                      <td style={{ padding: "13px 16px", verticalAlign: "middle" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "4px", justifyContent: "center" }}>
                          <button onClick={() => navigate(`/dashboard/genres/edit/${genre.id}`)} title="Edit" style={{ width: "30px", height: "30px", borderRadius: "7px", border: "1px solid #e8eaed", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#6b7280", transition: "all 0.12s" }}>
                            <i className="fas fa-edit" style={{ fontSize: "12px" }}></i>
                          </button>
                          <button onClick={() => handleDelete(genre)} title="Hapus" style={{ width: "30px", height: "30px", borderRadius: "7px", border: "1px solid #e8eaed", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#6b7280", transition: "all 0.12s" }}>
                            <i className="fas fa-trash" style={{ fontSize: "12px" }}></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          <div style={{ padding: "12px 20px", borderTop: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ fontSize: "12.5px", color: "#8b92a5" }}>
              Menampilkan <strong style={{ color: "#1a1d23" }}>{genres.length}</strong> genre
            </div>
          </div>
        </div>
      </div>

      {/* Delete Modal */}
      {deleteModal.show && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "white", borderRadius: "12px", maxWidth: "400px", width: "90%", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)", overflow: "hidden" }}>
            <div style={{ padding: "20px 24px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "#fef2f2", display: "flex", alignItems: "center", justifyContent: "center", color: "#ef4444" }}>
                <i className="fas fa-trash-alt" style={{ fontSize: "16px" }}></i>
              </div>
              <div>
                <div style={{ fontSize: "15px", fontWeight: 600, color: "#1a1d23" }}>Hapus Genre</div>
                <div style={{ fontSize: "13px", color: "#6b7280", marginTop: "2px" }}>{deleteModal.name}</div>
              </div>
            </div>
            <div style={{ padding: "0 24px 20px", fontSize: "13px", color: "#6b7280", lineHeight: "1.5" }}>
              Apakah Anda yakin ingin menghapus genre ini? Semua buku yang terdaftar di genre ini <strong>tidak akan terhapus</strong>, namun genre mereka akan menjadi kosong.
            </div>
            <div style={{ padding: "14px 24px", borderTop: "1px solid #f3f4f6", display: "flex", gap: "8px", justifyContent: "flex-end" }}>
              <button onClick={() => setDeleteModal({ show: false, id: null, name: '' })} style={{ padding: "8px 16px", border: "1px solid #e5e7eb", borderRadius: "8px", background: "white", color: "#374151", fontSize: "13px", fontWeight: 500, cursor: "pointer", fontFamily: "'Inter', sans-serif" }}>
                Batal
              </button>
              <button onClick={confirmDelete} style={{ padding: "9px 16px", border: "none", borderRadius: "8px", background: "#ef4444", color: "white", fontSize: "13px", fontWeight: 600, cursor: "pointer", fontFamily: "'Inter', sans-serif" }}>
                Hapus Genre
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}