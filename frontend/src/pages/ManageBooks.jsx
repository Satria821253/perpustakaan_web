import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import { booksAPI } from "../services/api";
import "../styles/dashboard.css";

export default function ManageBooks() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedBooks, setSelectedBooks] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [viewMode, setViewMode] = useState("list");
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, tersedia: 0, dipinjam: 0, kritis: 0 });
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 });
  const [categoryStats, setCategoryStats] = useState({});

  useEffect(() => {
    fetchBooks();
  }, [searchQuery, sortBy, selectedCategory, selectedGenre, selectedStatus, pagination.page]);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const data = await booksAPI.getStats();
      setStats({
        total: data.total,
        tersedia: data.tersedia,
        dipinjam: data.dipinjam,
        kritis: data.kritis
      });
      setCategoryStats(data.categoryStats || {});
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchBooks = async () => {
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
  }; // "list" or "grid"

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedBooks([]);
    } else {
      setSelectedBooks(books.map(b => b.id));
    }
    setSelectAll(!selectAll);
  };

  const handleSelectBook = (id) => {
    if (selectedBooks.includes(id)) {
      setSelectedBooks(selectedBooks.filter(bookId => bookId !== id));
    } else {
      setSelectedBooks([...selectedBooks, id]);
    }
  };

  const getInitials = (title) => {
    return title.split(' ').slice(0, 2).map(word => word[0]).join('').toUpperCase();
  };

  const getColorGradient = (index) => {
    const colors = [
      "linear-gradient(135deg,#3b82f6,#1d4ed8)",
      "linear-gradient(135deg,#10b981,#047857)",
      "linear-gradient(135deg,#8b5cf6,#6d28d9)",
      "linear-gradient(135deg,#f59e0b,#b45309)",
      "linear-gradient(135deg,#ef4444,#b91c1c)",
      "linear-gradient(135deg,#06b6d4,#0e7490)",
      "linear-gradient(135deg,#ec4899,#be185d)",
      "linear-gradient(135deg,#64748b,#334155)"
    ];
    return colors[index % colors.length];
  };

  return (
    <DashboardLayout title="Katalog Buku">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
        <div>
          <h2 style={{ fontWeight: 600, fontSize: "20px", color: "#1a1d23", margin: 0 }}>Katalog Buku</h2>
          <p style={{ color: "#8b92a5", fontSize: "13px", marginTop: "3px", margin: 0 }}>Kelola seluruh koleksi buku perpustakaan.</p>
        </div>
        <button onClick={() => navigate("/add-book")} style={{ display: "flex", alignItems: "center", gap: "7px", background: "#2563eb", color: "white", border: "none", padding: "9px 16px", borderRadius: "8px", fontSize: "13.5px", fontWeight: 600, cursor: "pointer", fontFamily: "'Inter', sans-serif" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Tambah Buku
        </button>
      </div>

      {/* STAT ROW */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "20px" }}>
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "36px", height: "36px", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", background: "#eff6ff", color: "#2563eb" }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
          </div>
          <div>
            <div style={{ fontSize: "20px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{stats.total}</div>
            <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "1px" }}>Total Koleksi</div>
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "36px", height: "36px", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", background: "#f0fdf4", color: "#16a34a" }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <div>
            <div style={{ fontSize: "20px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{stats.tersedia}</div>
            <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "1px" }}>Tersedia</div>
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "36px", height: "36px", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", background: "#fffbeb", color: "#d97706" }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg>
          </div>
          <div>
            <div style={{ fontSize: "20px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{stats.dipinjam}</div>
            <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "1px" }}>Sedang Dipinjam</div>
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "36px", height: "36px", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", background: "#fff1f2", color: "#ef4444" }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          </div>
          <div>
            <div style={{ fontSize: "20px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{stats.kritis}</div>
            <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "1px" }}>Stok Kritis (≤2)</div>
          </div>
        </div>
      </div>

      {/* TOOLBAR */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px", flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: "220px" }}>
          <svg style={{ position: "absolute", left: "11px", top: "50%", transform: "translateY(-50%)", color: "#b0b7c3", pointerEvents: "none" }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} type="text" placeholder="Cari judul, pengarang, atau ISBN..." style={{ width: "100%", padding: "9px 12px 9px 34px", border: "1px solid #e8eaed", borderRadius: "8px", fontSize: "13.5px", fontFamily: "'Inter', sans-serif", background: "#fff", color: "#1a1d23", outline: "none" }} />
        </div>
        <select value={selectedGenre} onChange={(e) => setSelectedGenre(e.target.value)} style={{ padding: "9px 32px 9px 12px", border: "1px solid #e8eaed", borderRadius: "8px", fontSize: "13px", fontFamily: "'Inter', sans-serif", background: "#fff", color: "#374151", cursor: "pointer", outline: "none", minWidth: "140px", WebkitAppearance: "none", MozAppearance: "none", appearance: "none", backgroundImage: "url('data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1L5 5L9 1' stroke='%236b7280' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E')", backgroundRepeat: "no-repeat", backgroundPosition: "right 10px center" }}>
          <option value="all">Semua Genre</option>
          <option value="Fiksi">Fiksi</option>
          <option value="Romance">Romance</option>
          <option value="Fantasy">Fantasy</option>
          <option value="Mystery">Mystery</option>
          <option value="Thriller">Thriller</option>
          <option value="Horror">Horror</option>
          <option value="Sci-Fi">Sci-Fi</option>
          <option value="Remaja">Remaja</option>
          <option value="Anak-anak">Anak-anak</option>
        </select>
        <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} style={{ padding: "9px 32px 9px 12px", border: "1px solid #e8eaed", borderRadius: "8px", fontSize: "13px", fontFamily: "'Inter', sans-serif", background: "#fff", color: "#374151", cursor: "pointer", outline: "none", minWidth: "140px", WebkitAppearance: "none", MozAppearance: "none", appearance: "none", backgroundImage: "url('data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1L5 5L9 1' stroke='%236b7280' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E')", backgroundRepeat: "no-repeat", backgroundPosition: "right 10px center" }}>
          <option value="all">Semua Status</option>
          <option value="tersedia">Tersedia</option>
          <option value="habis">Habis</option>
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ padding: "9px 32px 9px 12px", border: "1px solid #e8eaed", borderRadius: "8px", fontSize: "13px", fontFamily: "'Inter', sans-serif", background: "#fff", color: "#374151", cursor: "pointer", outline: "none", minWidth: "120px", WebkitAppearance: "none", MozAppearance: "none", appearance: "none", backgroundImage: "url('data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1L5 5L9 1' stroke='%236b7280' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E')", backgroundRepeat: "no-repeat", backgroundPosition: "right 10px center" }}>
          <option value="newest">Urutkan: Terbaru</option>
          <option value="popular">Terpopuler</option>
          <option value="rating">Rating Tertinggi</option>
        </select>
      </div>

      {/* FILTER CHIPS */}
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "16px" }}>
        <div 
          onClick={() => { setSelectedCategory("all"); setSelectedGenre("all"); }}
          style={{ padding: "5px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: 500, cursor: "pointer", border: selectedCategory === "all" && selectedGenre === "all" ? "1px solid #bfdbfe" : "1px solid #e8eaed", background: selectedCategory === "all" && selectedGenre === "all" ? "#eff6ff" : "#fff", color: selectedCategory === "all" && selectedGenre === "all" ? "#2563eb" : "#6b7280" }}
        >
          Semua ({stats.total})
        </div>
        {Object.entries({
          novel: 'Novel',
          komik: 'Komik',
          cerpen: 'Cerpen',
          majalah: 'Majalah',
          ensiklopedia: 'Ensiklopedia',
          buku_pelajaran: 'Buku Pelajaran',
          biografi: 'Biografi'
        }).map(([key, label]) => (
          <div 
            key={key}
            onClick={() => { setSelectedCategory(key); setSelectedGenre("all"); }}
            style={{ padding: "5px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: 500, cursor: "pointer", border: selectedCategory === key ? "1px solid #bfdbfe" : "1px solid #e8eaed", background: selectedCategory === key ? "#eff6ff" : "#fff", color: selectedCategory === key ? "#2563eb" : "#6b7280" }}
          >
            {label} ({categoryStats[key] || 0})
          </div>
        ))}
      </div>

        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", borderBottom: "1px solid #f3f4f6" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ fontSize: "12.5px", color: "#8b92a5" }}>Menampilkan <strong style={{ color: "#1a1d23" }}>{books.length > 0 ? ((pagination.page - 1) * pagination.limit + 1) : 0}–{Math.min(pagination.page * pagination.limit, pagination.total)}</strong> dari <strong style={{ color: "#1a1d23" }}>{pagination.total}</strong> buku</div>
            {viewMode === "grid" && (
              <button onClick={handleSelectAll} style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid #e8eaed", background: "#fff", color: "#2563eb", fontSize: "12px", fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", gap: "5px", transition: "all 0.12s" }}>
                <input type="checkbox" checked={selectAll} readOnly style={{ accentColor: "#2563eb", cursor: "pointer" }} />
                {selectAll ? "Batal Pilih" : "Pilih Semua"}
              </button>
            )}
            {selectedBooks.length > 0 && (
              <>
                <div style={{ padding: "4px 10px", borderRadius: "6px", background: "#eff6ff", color: "#2563eb", fontSize: "12px", fontWeight: 500 }}>{selectedBooks.length} dipilih</div>
                <button style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid #fecaca", background: "#fff", color: "#ef4444", fontSize: "12px", fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", gap: "5px", transition: "all 0.12s" }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                  Hapus Terpilih
                </button>
              </>
            )}
          </div>
          <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            <span style={{ fontSize: "12px", color: "#8b92a5" }}>Tampilan:</span>
            <div style={{ display: "flex", border: "1px solid #e8eaed", borderRadius: "8px", overflow: "hidden", background: "#fff" }}>
              <button onClick={() => setViewMode("list")} style={{ padding: "8px 12px", border: "none", background: viewMode === "list" ? "#eff6ff" : "transparent", cursor: "pointer", color: viewMode === "list" ? "#2563eb" : "#8b92a5", display: "flex", alignItems: "center", transition: "all 0.12s" }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
              </button>
              <button onClick={() => setViewMode("grid")} style={{ padding: "8px 12px", border: "none", background: viewMode === "grid" ? "#eff6ff" : "transparent", cursor: "pointer", color: viewMode === "grid" ? "#2563eb" : "#8b92a5", display: "flex", alignItems: "center", transition: "all 0.12s" }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
              </button>
            </div>
          </div>
        </div>

        {viewMode === "list" ? (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#f9fafb", borderBottom: "1px solid #f3f4f6" }}>
              <th style={{ width: "36px", padding: "11px 8px 11px 16px", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", color: "#b0b7c3" }}>
                <input type="checkbox" checked={selectAll} onChange={handleSelectAll} style={{ accentColor: "#2563eb", cursor: "pointer" }} />
              </th>
              <th style={{ textAlign: "left", padding: "11px 16px", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", color: "#b0b7c3", whiteSpace: "nowrap" }}>Buku</th>
              <th style={{ textAlign: "left", padding: "11px 16px", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", color: "#b0b7c3", whiteSpace: "nowrap" }}>Kategori</th>
              <th style={{ textAlign: "left", padding: "11px 16px", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", color: "#b0b7c3", whiteSpace: "nowrap" }}>Tahun Terbit</th>
              <th style={{ textAlign: "left", padding: "11px 16px", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", color: "#b0b7c3", whiteSpace: "nowrap" }}>Stok</th>
              <th style={{ textAlign: "left", padding: "11px 16px", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", color: "#b0b7c3", whiteSpace: "nowrap" }}>Dipinjam</th>
              <th style={{ textAlign: "left", padding: "11px 16px", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", color: "#b0b7c3", whiteSpace: "nowrap" }}>Status</th>
              <th style={{ textAlign: "center", padding: "11px 16px", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", color: "#b0b7c3", whiteSpace: "nowrap" }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="8" style={{ textAlign: "center", padding: "40px", color: "#8b92a5" }}>Memuat data...</td></tr>
            ) : books.length === 0 ? (
              <tr><td colSpan="8" style={{ textAlign: "center", padding: "40px", color: "#8b92a5" }}>Tidak ada data buku</td></tr>
            ) : (
              books.map((book, index) => {
                const stockPercent = book.stok > 0 ? 100 : 0;
                const stockColor = book.stok === 0 ? "#ef4444" : book.stok <= 2 ? "#d97706" : "#16a34a";
                const statusStyle = book.status === "tersedia" ? { bg: "#f0fdf4", color: "#16a34a" } : book.status === "habis" ? { bg: "#fff1f2", color: "#ef4444" } : { bg: "#fffbeb", color: "#d97706" };
                const statusText = book.status === "tersedia" ? "Tersedia" : book.status === "habis" ? "Habis" : "Rusak";
                
                return (
                  <tr key={book.id} style={{ borderBottom: "1px solid #f9fafb", transition: "background 0.1s" }}>
                    <td style={{ padding: "13px 8px 13px 16px" }}>
                      <input type="checkbox" checked={selectedBooks.includes(book.id)} onChange={() => handleSelectBook(book.id)} style={{ accentColor: "#2563eb", cursor: "pointer" }} />
                    </td>
                    <td style={{ padding: "13px 16px", fontSize: "13px", color: "#374151", verticalAlign: "middle" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "11px" }}>
                        {book.cover_image ? (
                          <img src={book.cover_image} alt={book.judul} style={{ width: "36px", height: "48px", borderRadius: "4px", objectFit: "cover", flexShrink: 0 }} />
                        ) : (
                          <div style={{ width: "36px", height: "48px", borderRadius: "4px", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: 700, color: "white", letterSpacing: "0.3px", background: getColorGradient(index) }}>{getInitials(book.judul)}</div>
                        )}
                        <div>
                          <div style={{ fontSize: "13px", fontWeight: 500, color: "#1a1d23" }}>{book.judul}</div>
                          <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "2px" }}>{book.pengarang}</div>
                          <div style={{ display: "flex", gap: "4px", marginTop: "4px", flexWrap: "wrap" }}>
                            {book.genre && book.genre.split(',').map((g, i) => {
                              const genre = g.trim();
                              const colors = {
                                'Romance': { bg: '#fce7f3', color: '#ec4899' },
                                'Fantasy': { bg: '#ede9fe', color: '#8b5cf6' },
                                'Mystery': { bg: '#dbeafe', color: '#3b82f6' },
                                'Thriller': { bg: '#fee2e2', color: '#ef4444' },
                                'Horror': { bg: '#fef3c7', color: '#f59e0b' },
                                'Sci-Fi': { bg: '#d1fae5', color: '#10b981' },
                                'Fiksi': { bg: '#e0e7ff', color: '#6366f1' },
                                'Non-Fiksi': { bg: '#f3f4f6', color: '#6b7280' },
                                'Remaja': { bg: '#fef3c7', color: '#d97706' },
                                'Anak-anak': { bg: '#fce7f3', color: '#ec4899' },
                                'Biografi': { bg: '#dbeafe', color: '#3b82f6' },
                                'Sejarah': { bg: '#fef2f2', color: '#dc2626' }
                              };
                              const style = colors[genre] || { bg: '#f3f4f6', color: '#6b7280' };
                              return (
                                <span key={i} style={{ padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 500, background: style.bg, color: style.color }}>{genre}</span>
                              );
                            })}
                            {book.jumlah_halaman > 0 && <span style={{ fontSize: '10px', color: '#9ca3af', marginLeft: '4px' }}>• {book.jumlah_halaman} hal</span>}
                          </div>
                          <div style={{ fontSize: "11px", color: "#b0b7c3", marginTop: "2px", fontFamily: "monospace" }}>{book.isbn || '-'}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "13px 16px", fontSize: "13px", color: "#374151", verticalAlign: "middle" }}>
                      <span style={{ display: "inline-block", padding: "3px 9px", borderRadius: "5px", fontSize: "11px", fontWeight: 500, background: "#eff6ff", color: "#2563eb" }}>{book.kategori}</span>
                    </td>
                    <td style={{ padding: "13px 16px", fontSize: "13px", color: "#6b7280", verticalAlign: "middle" }}>{book.tahun_terbit || '-'}</td>
                    <td style={{ padding: "13px 16px", fontSize: "13px", color: "#374151", verticalAlign: "middle" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ fontWeight: 600, color: "#1a1d23", minWidth: "20px" }}>{book.stok}</span>
                        <div style={{ width: "48px", height: "4px", background: "#f3f4f6", borderRadius: "4px", overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${stockPercent}%`, borderRadius: "4px", background: stockColor }}></div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "13px 16px", fontSize: "13px", color: "#6b7280", verticalAlign: "middle" }}>{book.total_dipinjam || 0}</td>
                    <td style={{ padding: "13px 16px", fontSize: "13px", color: "#374151", verticalAlign: "middle" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "4px 10px", borderRadius: "6px", fontSize: "11.5px", fontWeight: 500, whiteSpace: "nowrap", background: statusStyle.bg, color: statusStyle.color }}>
                        <span style={{ width: "6px", height: "6px", borderRadius: "50%", flexShrink: 0, background: statusStyle.color }}></span>
                        {statusText}
                      </span>
                    </td>
                    <td style={{ padding: "13px 16px", fontSize: "13px", color: "#374151", verticalAlign: "middle" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "4px", justifyContent: "center" }}>
                        {book.preview_pdf && (
                          <button onClick={() => window.open(book.preview_pdf, '_blank')} title="Preview PDF" style={{ width: "30px", height: "30px", borderRadius: "7px", border: "1px solid #e8eaed", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#dc2626", transition: "all 0.12s" }}>
                            <i className="fas fa-file-pdf" style={{ fontSize: "13px" }}></i>
                          </button>
                        )}
                        <button onClick={() => navigate(`/dashboard/books/${book.id}`)} title="Lihat Detail" style={{ width: "30px", height: "30px", borderRadius: "7px", border: "1px solid #e8eaed", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#6b7280", transition: "all 0.12s" }}>
                          <i className="fas fa-eye" style={{ fontSize: "13px" }}></i>
                        </button>
                        <button onClick={() => navigate(`/dashboard/books/edit/${book.id}`)} title="Edit" style={{ width: "30px", height: "30px", borderRadius: "7px", border: "1px solid #e8eaed", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#6b7280", transition: "all 0.12s" }}>
                          <i className="fas fa-edit" style={{ fontSize: "13px" }}></i>
                        </button>
                        <button title="Hapus" style={{ width: "30px", height: "30px", borderRadius: "7px", border: "1px solid #e8eaed", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#6b7280", transition: "all 0.12s" }}>
                          <i className="fas fa-trash" style={{ fontSize: "13px" }}></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        ) : (
          <div style={{ padding: "20px", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "16px" }}>
            {books.map((book) => {
              const stockPercent = (book.stock / book.total) * 100;
              const stockColor = book.stock === 0 ? "#ef4444" : book.stock <= 2 ? "#d97706" : "#16a34a";
              const statusStyle = book.status === "tersedia" ? { bg: "#f0fdf4", color: "#16a34a" } : book.status === "terbatas" ? { bg: "#fffbeb", color: "#d97706" } : { bg: "#fff1f2", color: "#ef4444" };
              const statusText = book.status === "tersedia" ? "Tersedia" : book.status === "terbatas" ? "Terbatas" : "Habis";
              
              return (
                <div key={book.id} style={{ border: "1px solid #e8eaed", borderRadius: "10px", padding: "16px", background: "#fff", transition: "all 0.2s", cursor: "pointer", position: "relative" }}>
                  <input type="checkbox" checked={selectedBooks.includes(book.id)} onChange={() => handleSelectBook(book.id)} style={{ position: "absolute", top: "12px", right: "12px", accentColor: "#2563eb", cursor: "pointer", width: "16px", height: "16px" }} />
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
                    {book.cover_image ? (
                      <img src={book.cover_image} alt={book.judul} style={{ width: "80px", height: "110px", borderRadius: "6px", objectFit: "cover" }} />
                    ) : (
                      <div style={{ width: "80px", height: "110px", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px", fontWeight: 700, color: "white", letterSpacing: "1px", background: getColorGradient(book.id) }}>{getInitials(book.judul)}</div>
                    )}
                    <div style={{ textAlign: "center", width: "100%" }}>
                      <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23", marginBottom: "4px", lineHeight: "1.3" }}>{book.judul}</div>
                      <div style={{ fontSize: "12px", color: "#8b92a5", marginBottom: "6px" }}>{book.pengarang}</div>
                      {book.genre && (
                        <div style={{ display: "flex", gap: "4px", justifyContent: "center", marginBottom: "4px", flexWrap: "wrap" }}>
                          {book.genre.split(',').map((g, i) => {
                            const genre = g.trim();
                            const colors = {
                              'Romance': { bg: '#fce7f3', color: '#ec4899' },
                              'Fantasy': { bg: '#ede9fe', color: '#8b5cf6' },
                              'Mystery': { bg: '#dbeafe', color: '#3b82f6' },
                              'Thriller': { bg: '#fee2e2', color: '#ef4444' },
                              'Horror': { bg: '#fef3c7', color: '#f59e0b' },
                              'Sci-Fi': { bg: '#d1fae5', color: '#10b981' },
                              'Fiksi': { bg: '#e0e7ff', color: '#6366f1' },
                              'Non-Fiksi': { bg: '#f3f4f6', color: '#6b7280' },
                              'Remaja': { bg: '#fef3c7', color: '#d97706' },
                              'Anak-anak': { bg: '#fce7f3', color: '#ec4899' },
                              'Biografi': { bg: '#dbeafe', color: '#3b82f6' },
                              'Sejarah': { bg: '#fef2f2', color: '#dc2626' }
                            };
                            const style = colors[genre] || { bg: '#f3f4f6', color: '#6b7280' };
                            return (
                              <span key={i} style={{ padding: '2px 6px', borderRadius: '4px', fontSize: '9px', fontWeight: 500, background: style.bg, color: style.color }}>{genre}</span>
                            );
                          })}
                        </div>
                      )}
                      {book.jumlah_halaman > 0 && <div style={{ fontSize: "10px", color: "#9ca3af", marginBottom: "4px" }}>{book.jumlah_halaman} halaman</div>}
                      <div style={{ fontSize: "10px", color: "#b0b7c3", marginBottom: "8px", fontFamily: "monospace" }}>{book.isbn}</div>
                      <div style={{ display: "flex", gap: "6px", justifyContent: "center", marginBottom: "8px" }}>
                        <span style={{ padding: "3px 8px", borderRadius: "5px", fontSize: "10px", fontWeight: 500, background: "#eff6ff", color: "#2563eb" }}>{book.kategori}</span>
                        <span style={{ padding: "3px 8px", borderRadius: "5px", fontSize: "10px", fontWeight: 500, background: "#f3f4f6", color: "#6b7280" }}>{book.tahun_terbit}</span>
                      </div>
                    </div>
                  </div>
                  <div style={{ borderTop: "1px solid #f3f4f6", paddingTop: "12px", marginTop: "12px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                      <span style={{ fontSize: "11px", color: "#8b92a5" }}>Stok</span>
                      <span style={{ fontSize: "12px", fontWeight: 600, color: "#1a1d23" }}>{book.stok}</span>
                    </div>
                    <div style={{ width: "100%", height: "4px", background: "#f3f4f6", borderRadius: "4px", overflow: "hidden", marginBottom: "8px" }}>
                      <div style={{ height: "100%", width: `${book.stok > 0 ? 100 : 0}%`, borderRadius: "4px", background: book.stok === 0 ? "#ef4444" : book.stok <= 2 ? "#d97706" : "#16a34a" }}></div>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                      <span style={{ fontSize: "11px", color: "#8b92a5" }}>Status</span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", padding: "3px 8px", borderRadius: "5px", fontSize: "10px", fontWeight: 500, background: book.status === "tersedia" ? "#f0fdf4" : "#fff1f2", color: book.status === "tersedia" ? "#16a34a" : "#ef4444" }}>
                        <span style={{ width: "5px", height: "5px", borderRadius: "50%", background: book.status === "tersedia" ? "#16a34a" : "#ef4444" }}></span>
                        {book.status === "tersedia" ? "Tersedia" : "Habis"}
                      </span>
                    </div>
                    <div style={{ display: "flex", gap: "6px" }}>
                      {book.preview_pdf && (
                        <button onClick={() => window.open(book.preview_pdf, '_blank')} title="Preview PDF" style={{ flex: 1, padding: "8px", borderRadius: "6px", border: "1px solid #fecaca", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#dc2626", fontSize: "12px", gap: "4px" }}>
                          <i className="fas fa-file-pdf" style={{ fontSize: "11px" }}></i>
                        </button>
                      )}
                      <button onClick={() => navigate(`/dashboard/books/${book.id}`)} title="Lihat Detail" style={{ flex: 1, padding: "8px", borderRadius: "6px", border: "1px solid #e8eaed", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#6b7280", fontSize: "12px", gap: "4px" }}>
                        <i className="fas fa-eye" style={{ fontSize: "11px" }}></i>
                      </button>
                      <button onClick={() => navigate(`/dashboard/books/edit/${book.id}`)} title="Edit" style={{ flex: 1, padding: "8px", borderRadius: "6px", border: "1px solid #e8eaed", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#6b7280", fontSize: "12px", gap: "4px" }}>
                        <i className="fas fa-edit" style={{ fontSize: "11px" }}></i>
                      </button>
                      <button title="Hapus" style={{ flex: 1, padding: "8px", borderRadius: "6px", border: "1px solid #e8eaed", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#6b7280", fontSize: "12px", gap: "4px" }}>
                        <i className="fas fa-trash" style={{ fontSize: "11px" }}></i>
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
