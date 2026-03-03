import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import { categoriesAPI } from "../services/api";

export default function ManageCategories() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null, name: '' });
  const [stats, setStats] = useState({ total: 0, totalBooks: 0, mostPopular: '' });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await categoriesAPI.getAll(false);
      setCategories(response.data || []);
      
      // Calculate stats
      const total = response.data?.length || 0;
      const totalBooks = response.data?.reduce((sum, cat) => sum + (cat.book_count || 0), 0) || 0;
      const mostPopular = response.data?.reduce((max, cat) => 
        (cat.book_count || 0) > (max.book_count || 0) ? cat : max, 
        response.data[0] || {}
      );
      
      setStats({
        total,
        totalBooks,
        mostPopular: mostPopular?.name || 'Belum ada'
      });
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (category) => {
    setDeleteModal({ show: true, id: category.id, name: category.name });
  };

  const confirmDelete = async () => {
    try {
      await categoriesAPI.delete(deleteModal.id);
      setDeleteModal({ show: false, id: null, name: '' });
      fetchCategories();
      alert('Kategori berhasil dihapus!');
    } catch (error) {
      alert(`Gagal menghapus kategori: ${error.message}`);
    }
  };

  return (
    <DashboardLayout title="Kategori Buku">
      <div style={{ padding: "24px 28px" }}>
        {/* Page Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
          <div>
            <h2 style={{ fontSize: "20px", fontWeight: 600, color: "#1a1d23", margin: 0 }}>Kategori Buku</h2>
            <p style={{ fontSize: "13px", color: "#8b92a5", marginTop: "2px", margin: 0 }}>Kelola format dan jenis fisik buku — Novel, Komik, Manga, Majalah, dll.</p>
          </div>
        </div>

        {/* Stats Row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", marginBottom: "20px" }}>
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "36px", height: "36px", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", background: "#eff6ff", color: "#2563eb" }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="8 6 2 12 8 18"/>
                <polyline points="16 6 22 12 16 18"/>
              </svg>
            </div>
            <div>
              <div style={{ fontSize: "20px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{stats.total}</div>
              <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "1px" }}>Total Kategori</div>
            </div>
          </div>
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "36px", height: "36px", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", background: "#f0fdf4", color: "#16a34a" }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
              </svg>
            </div>
            <div>
              <div style={{ fontSize: "20px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{stats.totalBooks.toLocaleString('id')}</div>
              <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "1px" }}>Total Buku</div>
            </div>
          </div>
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "36px", height: "36px", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", background: "#fffbeb", color: "#d97706" }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            </div>
            <div>
              <div style={{ fontSize: "20px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>
                {categories.find(c => c.book_count === Math.max(...categories.map(c => c.book_count || 0)))?.book_count || 0}
              </div>
              <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "1px" }}>Terbanyak: {stats.mostPopular}</div>
            </div>
          </div>
        </div>

        {/* Grid Categories */}
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Daftar Kategori Buku</div>
                <div style={{ fontSize: "12px", color: "#8b92a5", marginTop: "1px" }}>{categories.length} kategori terdaftar</div>
              </div>
              <button onClick={() => navigate('/add-category')} style={{ display: "flex", alignItems: "center", gap: "7px", background: "#2563eb", color: "white", border: "none", padding: "9px 16px", borderRadius: "8px", fontSize: "13.5px", fontWeight: 600, cursor: "pointer", fontFamily: "'Inter', sans-serif" }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                  <line x1="12" y1="5" x2="12" y2="19"/>
                  <line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                Tambah Kategori
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "12px", padding: "20px" }}>
              {loading ? (
                <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "40px", color: "#8b92a5" }}>Memuat data...</div>
              ) : categories.length === 0 ? (
                <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "40px", color: "#8b92a5" }}>Belum ada kategori</div>
              ) : (
                categories.map((category, idx) => (
                  <div key={category.id} className="category-card" style={{ border: "1px solid #e8eaed", borderRadius: "10px", padding: "16px", cursor: "pointer", transition: "all 0.15s", position: "relative", background: "#fff", animation: `fadeUp 0.2s ease both ${idx * 0.04}s` }}>
                    <div style={{ position: "absolute", top: "10px", right: "10px", display: "flex", gap: "4px" }} className="category-actions">
                      <button onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/categories/edit/${category.id}`); }} title="Edit" style={{ width: "26px", height: "26px", borderRadius: "6px", border: "1px solid #e8eaed", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#6b7280", transition: "all 0.12s" }}>
                        <i className="fas fa-edit" style={{ fontSize: "11px" }}></i>
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); handleDelete(category); }} title="Hapus" style={{ width: "26px", height: "26px", borderRadius: "6px", border: "1px solid #e8eaed", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#6b7280", transition: "all 0.12s" }}>
                        <i className="fas fa-trash" style={{ fontSize: "11px" }}></i>
                      </button>
                    </div>
                    <div style={{ width: "10px", height: "10px", borderRadius: "50%", flexShrink: 0, marginBottom: "10px", background: category.color || '#3b82f6' }}></div>
                    <div style={{ fontSize: "13.5px", fontWeight: 600, color: "#1a1d23", marginBottom: "3px" }}>{category.name}</div>
                    <div style={{ fontSize: "12px", color: "#8b92a5" }}>{(category.book_count || 0).toLocaleString('id')} buku</div>
                    <div style={{ fontSize: "11.5px", color: "#b0b7c3", marginTop: "4px", lineHeight: "1.4" }}>{category.description || '—'}</div>
                  </div>
                ))
              )}
            </div>

            <div style={{ padding: "12px 20px", borderTop: "1px solid #f3f4f6" }}>
              <div style={{ fontSize: "12.5px", color: "#8b92a5" }}>
                Menampilkan <strong style={{ color: "#1a1d23" }}>{categories.length}</strong> kategori
              </div>
            </div>
          </div>
        </div>

      {/* Delete Modal */}
      {deleteModal.show && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 }}>
          <div style={{ background: "#fff", borderRadius: "14px", maxWidth: "400px", width: "90%", boxShadow: "0 20px 60px rgba(0,0,0,0.15)", overflow: "hidden" }}>
            <div style={{ padding: "20px 24px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: "#fff1f2", display: "flex", alignItems: "center", justifyContent: "center", color: "#ef4444" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                  <path d="M10 11v6M14 11v6"/>
                </svg>
              </div>
              <div>
                <div style={{ fontSize: "15px", fontWeight: 600, color: "#1a1d23" }}>Hapus Kategori Buku</div>
                <div style={{ fontSize: "13px", color: "#6b7280", marginTop: "2px" }}>{deleteModal.name}</div>
              </div>
            </div>
            <div style={{ padding: "0 24px 20px", fontSize: "13px", color: "#6b7280", lineHeight: "1.5" }}>
              Apakah Anda yakin ingin menghapus kategori buku ini? Buku yang terdaftar di kategori ini <strong>tidak akan terhapus</strong>, namun kategori mereka akan menjadi kosong.
            </div>
            <div style={{ padding: "14px 24px", borderTop: "1px solid #f3f4f6", display: "flex", gap: "8px", justifyContent: "flex-end" }}>
              <button onClick={() => setDeleteModal({ show: false, id: null, name: '' })} style={{ padding: "8px 16px", border: "1px solid #e5e7eb", borderRadius: "8px", background: "white", color: "#374151", fontSize: "13px", fontWeight: 500, cursor: "pointer", fontFamily: "'Inter', sans-serif" }}>
                Batal
              </button>
              <button onClick={confirmDelete} style={{ padding: "9px 16px", border: "none", borderRadius: "8px", background: "#ef4444", color: "white", fontSize: "13px", fontWeight: 600, cursor: "pointer", fontFamily: "'Inter', sans-serif" }}>
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .category-actions {
          opacity: 0;
          transition: opacity 0.12s;
        }
        .category-card:hover .category-actions {
          opacity: 1 !important;
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </DashboardLayout>
  );
}