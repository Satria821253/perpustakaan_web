import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import { booksAPI, categoriesAPI, genresAPI } from "../services/api";
import { getGenreStyle, getBookGradient, getInitials } from "../utils/colorUtils";
import "../styles/dashboard.css";

export default function BookCatalog() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, tersedia: 0, dipinjam: 0, kritis: 0 });
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 });
  const [categories, setCategories] = useState([]);
  const [genres, setGenres] = useState([]);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        search: searchQuery || undefined,
        sort: sortBy,
        kategori: selectedCategory !== 'all' ? selectedCategory : undefined,
        genre: selectedGenre !== 'all' ? selectedGenre : undefined,
        status: selectedStatus !== 'all' ? selectedStatus : undefined,
        page: pagination.page,
        limit: pagination.limit
      };
      const data = await booksAPI.getAll(params);
      setBooks(data.books || []);
      setPagination(data.pagination || { page: 1, limit: 20, total: 0 });
    } catch (error) {
      console.error('Error fetching books:', error);
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, sortBy, selectedCategory, selectedGenre, selectedStatus, pagination.page, pagination.limit]);

  const fetchStats = async () => {
    try {
      const data = await booksAPI.getStats();
      setStats({
        total: data.total,
        tersedia: data.tersedia,
        dipinjam: data.dipinjam,
        kritis: data.kritis
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await categoriesAPI.getAll(false);
      setCategories(response.data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchGenres = async () => {
    try {
      const response = await genresAPI.getAll(false);
      setGenres(response.data || []);
    } catch (error) {
      console.error('Error fetching genres:', error);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  useEffect(() => {
    fetchStats();
    fetchCategories();
    fetchGenres();
  }, []);

  const getBadges = (book) => {
    const badges = [];
    const rating = parseFloat(book.rating || 0);
    const totalDipinjam = parseInt(book.total_dipinjam || 0);
    const totalDibaca = parseInt(book.total_dibaca || 0);
    
    if (rating >= 4.5 && book.total_rating >= 1) {
      badges.push({ text: "⭐ Top Rated", bg: "#fef3c7", color: "#d97706" });
    }
    
    if (totalDipinjam >= 20) {
      badges.push({ text: "🔥 Popular", bg: "#fef2f2", color: "#ef4444" });
    }
    
    if (totalDibaca >= 50) {
      badges.push({ text: "📈 Trending", bg: "#f0fdf4", color: "#16a34a" });
    }
    
    return badges;
  };

  return (
    <DashboardLayout title="Katalog Buku">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
        <div>
          <h2 style={{ fontWeight: 600, fontSize: "20px", color: "#1a1d23", margin: 0 }}>Katalog Buku</h2>
          <p style={{ color: "#8b92a5", fontSize: "13px", marginTop: "3px", margin: 0 }}>Jelajahi koleksi buku perpustakaan.</p>
        </div>
      </div>

      {/* STAT ROW */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "20px" }}>
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "36px", height: "36px", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", background: "#eff6ff", color: "#2563eb" }}>
            <i className="fas fa-book" style={{ fontSize: "17px" }}></i>
          </div>
          <div>
            <div style={{ fontSize: "20px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{stats.total}</div>
            <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "1px" }}>Total Buku</div>
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "36px", height: "36px", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", background: "#f0fdf4", color: "#16a34a" }}>
            <i className="fas fa-check-circle" style={{ fontSize: "17px" }}></i>
          </div>
          <div>
            <div style={{ fontSize: "20px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{stats.tersedia}</div>
            <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "1px" }}>Bisa Dipinjam</div>
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "36px", height: "36px", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", background: "#fffbeb", color: "#d97706" }}>
            <i className="fas fa-book-reader" style={{ fontSize: "17px" }}></i>
          </div>
          <div>
            <div style={{ fontSize: "20px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{stats.dipinjam}</div>
            <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "1px" }}>Sedang Dipinjam</div>
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "36px", height: "36px", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", background: "#fff1f2", color: "#ef4444" }}>
            <i className="fas fa-exclamation-triangle" style={{ fontSize: "17px" }}></i>
          </div>
          <div>
            <div style={{ fontSize: "20px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{stats.kritis}</div>
            <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "1px" }}>Stok Menipis</div>
          </div>
        </div>
      </div>

      {/* TOOLBAR */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px", flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: "220px" }}>
          <svg style={{ position: "absolute", left: "11px", top: "50%", transform: "translateY(-50%)", color: "#b0b7c3", pointerEvents: "none" }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} type="text" placeholder="Cari judul, pengarang, atau ISBN..." style={{ width: "100%", padding: "9px 12px 9px 34px", border: "1px solid #e8eaed", borderRadius: "8px", fontSize: "13.5px", fontFamily: "'Inter', sans-serif", background: "#fff", color: "#1a1d23", outline: "none" }} />
        </div>
        <div style={{ position: "relative" }}>
          <select value={selectedGenre} onChange={(e) => setSelectedGenre(e.target.value)} style={{ padding: "9px 28px 9px 12px", border: "1px solid #e8eaed", borderRadius: "8px", fontSize: "13px", fontFamily: "'Inter', sans-serif", background: "#fff", color: "#374151", cursor: "pointer", outline: "none", minWidth: "140px", WebkitAppearance: "none", MozAppearance: "none", appearance: "none" }}>
            <option value="all">Semua Genre</option>
            {genres.map(genre => (
              <option key={genre.id} value={genre.slug}>{genre.name}</option>
            ))}
          </select>
          <i className="fas fa-chevron-down" style={{ position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)", fontSize: "10px", color: "#6b7280", pointerEvents: "none" }}></i>
        </div>
        <div style={{ position: "relative" }}>
          <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} style={{ padding: "9px 28px 9px 12px", border: "1px solid #e8eaed", borderRadius: "8px", fontSize: "13px", fontFamily: "'Inter', sans-serif", background: "#fff", color: "#374151", cursor: "pointer", outline: "none", minWidth: "140px", WebkitAppearance: "none", MozAppearance: "none", appearance: "none" }}>
            <option value="all">Semua Status</option>
            <option value="tersedia">Tersedia</option>
            <option value="habis">Habis</option>
          </select>
          <i className="fas fa-chevron-down" style={{ position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)", fontSize: "10px", color: "#6b7280", pointerEvents: "none" }}></i>
        </div>
        <div style={{ position: "relative" }}>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ padding: "9px 28px 9px 12px", border: "1px solid #e8eaed", borderRadius: "8px", fontSize: "13px", fontFamily: "'Inter', sans-serif", background: "#fff", color: "#374151", cursor: "pointer", outline: "none", minWidth: "120px", WebkitAppearance: "none", MozAppearance: "none", appearance: "none" }}>
            <option value="newest">Terbaru</option>
            <option value="popular">Terpopuler</option>
            <option value="rating">Rating Tertinggi</option>
            <option value="most_read">Paling Banyak Dibaca</option>
          </select>
          <i className="fas fa-chevron-down" style={{ position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)", fontSize: "10px", color: "#6b7280", pointerEvents: "none" }}></i>
        </div>
      </div>

      {/* FILTER CHIPS */}
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "16px" }}>
        <div 
          onClick={() => { setSelectedCategory("all"); setSelectedGenre("all"); }}
          style={{ padding: "5px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: 500, cursor: "pointer", border: selectedCategory === "all" && selectedGenre === "all" ? "1px solid #bfdbfe" : "1px solid #e8eaed", background: selectedCategory === "all" && selectedGenre === "all" ? "#eff6ff" : "#fff", color: selectedCategory === "all" && selectedGenre === "all" ? "#2563eb" : "#6b7280" }}
        >
          Semua ({stats.total})
        </div>
        {categories.map(category => (
          <div 
            key={category.id}
            onClick={() => { setSelectedCategory(category.slug); setSelectedGenre("all"); }}
            style={{ padding: "5px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: 500, cursor: "pointer", border: selectedCategory === category.slug ? "1px solid #bfdbfe" : "1px solid #e8eaed", background: selectedCategory === category.slug ? "#eff6ff" : "#fff", color: selectedCategory === category.slug ? "#2563eb" : "#6b7280" }}
          >
            {category.name} ({category.book_count || 0})
          </div>
        ))}
      </div>

      <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", borderBottom: "1px solid #f3f4f6" }}>
          <div style={{ fontSize: "12.5px", color: "#8b92a5" }}>Menampilkan <strong style={{ color: "#1a1d23" }}>{books.length > 0 ? ((pagination.page - 1) * pagination.limit + 1) : 0}–{Math.min(pagination.page * pagination.limit, pagination.total)}</strong> dari <strong style={{ color: "#1a1d23" }}>{pagination.total}</strong> buku</div>
        </div>

        {loading ? (
          <div style={{ padding: "60px 20px", textAlign: "center", color: "#8b92a5" }}>
            <div style={{ marginBottom: "12px" }}>Memuat data...</div>
          </div>
        ) : books.length === 0 ? (
          <div style={{ padding: "60px 20px", textAlign: "center", color: "#8b92a5" }}>Tidak ada data buku</div>
        ) : (
          <div style={{ padding: "20px", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "16px" }}>
            {books.map((book) => {
              const badges = getBadges(book);
              
              return (
                <div key={book.id} style={{ border: "1px solid #e8eaed", borderRadius: "10px", padding: "16px", background: "#fff", transition: "all 0.2s", position: "relative", cursor: "pointer" }} onClick={() => navigate(`/dashboard/books/${book.id}`)} onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#2563eb"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(37,99,235,0.1)"; e.currentTarget.style.transform = "translateY(-2px)"; }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#e8eaed"; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.transform = "none"; }}>
                  {badges.length > 0 && (
                    <div style={{ position: "absolute", top: "12px", right: "12px", display: "flex", flexDirection: "column", gap: "4px", alignItems: "flex-end" }}>
                      {badges.map((badge, i) => (
                        <span key={i} style={{ padding: '3px 7px', borderRadius: '4px', fontSize: '9px', fontWeight: 600, background: badge.bg, color: badge.color, boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>{badge.text}</span>
                      ))}
                    </div>
                  )}
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
                    {book.cover_image ? (
                      <img src={book.cover_image} alt={book.judul} style={{ width: "100%", maxWidth: "160px", height: "220px", borderRadius: "8px", objectFit: "cover" }} />
                    ) : (
                      <div style={{ width: "100%", maxWidth: "160px", height: "220px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "32px", fontWeight: 700, color: "white", letterSpacing: "1px", background: getBookGradient(book.id) }}>{getInitials(book.judul)}</div>
                    )}
                    <div style={{ textAlign: "center", width: "100%" }}>
                      <div style={{ fontSize: "15px", fontWeight: 600, color: "#1a1d23", marginBottom: "4px", lineHeight: "1.3" }}>{book.judul}</div>
                      <div style={{ fontSize: "13px", color: "#8b92a5", marginBottom: "8px" }}>{book.pengarang}</div>
                      {book.genre && (
                        <div style={{ display: "flex", gap: "4px", justifyContent: "center", marginBottom: "6px", flexWrap: "wrap" }}>
                          {book.genre.split(',').map((g, i) => {
                            const genre = g.trim();
                            const style = getGenreStyle(genre);
                            return (
                              <span key={i} style={{ padding: '3px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 500, background: style.bg, color: style.color }}>{genre}</span>
                            );
                          })}
                        </div>
                      )}
                      {book.rating > 0 && (
                        <div style={{ display: "flex", alignItems: "center", gap: "4px", justifyContent: "center", marginBottom: "8px" }}>
                          <span style={{ color: "#f59e0b", fontSize: "13px" }}>⭐</span>
                          <span style={{ fontWeight: 600, color: "#1a1d23", fontSize: "12px" }}>{parseFloat(book.rating).toFixed(1)}</span>
                          <span style={{ fontSize: "11px", color: "#9ca3af" }}>({book.total_rating})</span>
                        </div>
                      )}
                      <div style={{ display: "flex", gap: "6px", justifyContent: "center", marginBottom: "12px" }}>
                        <span style={{ padding: "4px 10px", borderRadius: "6px", fontSize: "11px", fontWeight: 500, background: "#eff6ff", color: "#2563eb" }}>{book.category_name || book.kategori}</span>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", padding: "4px 10px", borderRadius: "6px", fontSize: "11px", fontWeight: 500, background: book.status === "tersedia" ? "#f0fdf4" : "#fff1f2", color: book.status === "tersedia" ? "#16a34a" : "#ef4444" }}>
                          <span style={{ width: "5px", height: "5px", borderRadius: "50%", background: book.status === "tersedia" ? "#16a34a" : "#ef4444" }}></span>
                          {book.status === "tersedia" ? "Tersedia" : "Habis"}
                        </span>
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/books/${book.id}`); }} style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #e8eaed", background: "#fff", color: "#2563eb", fontSize: "13px", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", transition: "all 0.12s" }}>
                        <i className="fas fa-eye" style={{ fontSize: "12px" }}></i>
                        Lihat Detail
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* PAGINATION */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", borderTop: "1px solid #f3f4f6" }}>
          <div style={{ fontSize: "12.5px", color: "#8b92a5" }}>Halaman {pagination.page} dari {Math.ceil(pagination.total / pagination.limit) || 1}</div>
          <div style={{ display: "flex", gap: "4px" }}>
            <button 
              disabled={pagination.page === 1}
              onClick={() => setPagination({...pagination, page: pagination.page - 1})}
              style={{ minWidth: "32px", height: "32px", borderRadius: "7px", border: "1px solid #e8eaed", background: "#fff", fontSize: "13px", cursor: pagination.page === 1 ? "not-allowed" : "pointer", color: "#374151", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 6px", opacity: pagination.page === 1 ? 0.4 : 1 }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            {[...Array(Math.min(5, Math.ceil(pagination.total / pagination.limit)))].map((_, i) => {
              const pageNum = i + 1;
              return (
                <button 
                  key={pageNum}
                  onClick={() => setPagination({...pagination, page: pageNum})}
                  style={{ minWidth: "32px", height: "32px", borderRadius: "7px", border: pagination.page === pageNum ? "1px solid #2563eb" : "1px solid #e8eaed", background: pagination.page === pageNum ? "#2563eb" : "#fff", fontSize: "13px", cursor: "pointer", color: pagination.page === pageNum ? "white" : "#374151", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 6px", fontWeight: pagination.page === pageNum ? 600 : 400 }}
                >
                  {pageNum}
                </button>
              );
            })}
            {Math.ceil(pagination.total / pagination.limit) > 5 && (
              <>
                <button style={{ minWidth: "32px", height: "32px", border: "none", background: "none", fontSize: "13px", color: "#b0b7c3", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 6px", pointerEvents: "none" }}>...</button>
                <button 
                  onClick={() => setPagination({...pagination, page: Math.ceil(pagination.total / pagination.limit)})}
                  style={{ minWidth: "32px", height: "32px", borderRadius: "7px", border: "1px solid #e8eaed", background: "#fff", fontSize: "13px", cursor: "pointer", color: "#374151", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 6px" }}
                >
                  {Math.ceil(pagination.total / pagination.limit)}
                </button>
              </>
            )}
            <button 
              disabled={pagination.page >= Math.ceil(pagination.total / pagination.limit)}
              onClick={() => setPagination({...pagination, page: pagination.page + 1})}
              style={{ minWidth: "32px", height: "32px", borderRadius: "7px", border: "1px solid #e8eaed", background: "#fff", fontSize: "13px", cursor: pagination.page >= Math.ceil(pagination.total / pagination.limit) ? "not-allowed" : "pointer", color: "#374151", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 6px", opacity: pagination.page >= Math.ceil(pagination.total / pagination.limit) ? 0.4 : 1 }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
