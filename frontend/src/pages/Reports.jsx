import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";

export default function Reports() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("analytics");
  const [analytics, setAnalytics] = useState({
    stats: { 
      totalBooks: 0, newBooksThisMonth: 0, todayBorrowings: 0, yesterdayBorrowings: 0, 
      avgRating: 0, avgRatingThisMonth: 0, criticalStock: 0, outOfStock: 0 
    },
    topRated: [],
    mostPopular: [],
    mostRead: [],
    monthlyTrend: [],
    categoryDistribution: [],
    genreDistribution: []
  });
  const [loading, setLoading] = useState(true);

  // Mock data
  const mockData = {
    topRated: [
      { judul: 'Laskar Pelangi', pengarang: 'Andrea Hirata', rating: 4.9, total_rating: 128, color: '#3b82f6' },
      { judul: 'Filosofi Teras', pengarang: 'Henry Manampiring', rating: 4.7, total_rating: 94, color: '#10b981' },
      { judul: 'Bumi Manusia', pengarang: 'Pramoedya A. Toer', rating: 4.7, total_rating: 87, color: '#ef4444' },
      { judul: 'Sapiens', pengarang: 'Yuval Noah Harari', rating: 4.6, total_rating: 76, color: '#8b5cf6' },
      { judul: 'Atomic Habits', pengarang: 'James Clear', rating: 4.5, total_rating: 112, color: '#06b6d4' }
    ],
    mostPopular: [
      { judul: 'Atomic Habits', pengarang: 'James Clear', total_dipinjam: 6, color: '#06b6d4' },
      { judul: 'Harry Potter', pengarang: 'J.K. Rowling', total_dipinjam: 9, color: '#ef4444' },
      { judul: 'Bumi Manusia', pengarang: 'Pramoedya A. Toer', total_dipinjam: 8, color: '#10b981' },
      { judul: 'Rich Dad Poor Dad', pengarang: 'Robert Kiyosaki', total_dipinjam: 7, color: '#ec4899' },
      { judul: 'Laskar Pelangi', pengarang: 'Andrea Hirata', total_dipinjam: 2, color: '#3b82f6' }
    ],
    mostRead: [
      { judul: 'Harry Potter', pengarang: 'J.K. Rowling', total_dibaca: 214, color: '#ef4444' },
      { judul: 'Laskar Pelangi', pengarang: 'Andrea Hirata', total_dibaca: 198, color: '#3b82f6' },
      { judul: 'Atomic Habits', pengarang: 'James Clear', total_dibaca: 187, color: '#06b6d4' },
      { judul: 'Sapiens', pengarang: 'Yuval Noah Harari', total_dibaca: 165, color: '#8b5cf6' },
      { judul: 'Filosofi Teras', pengarang: 'Henry Manampiring', total_dibaca: 143, color: '#10b981' }
    ],
    monthlyTrend: [
      { month: 'Mar', total: 312 }, { month: 'Apr', total: 287 }, { month: 'Mei', total: 342 },
      { month: 'Jun', total: 298 }, { month: 'Jul', total: 376 }, { month: 'Agt', total: 354 },
      { month: 'Sep', total: 391 }, { month: 'Okt', total: 418 }, { month: 'Nov', total: 387 },
      { month: 'Des', total: 423 }, { month: 'Jan', total: 445 }, { month: 'Feb', total: 467 }
    ],
    genreDistribution: [
      { genre: 'Romance', count: 432, color: '#3b82f6' },
      { genre: 'Fantasy', count: 318, color: '#10b981' },
      { genre: 'Mystery', count: 224, color: '#16a34a' },
      { genre: 'Sci-Fi', count: 198, color: '#ec4899' },
      { genre: 'Horror', count: 215, color: '#8b5cf6' },
      { genre: 'Drama', count: 187, color: '#d97706' },
      { genre: 'Comedy', count: 176, color: '#f59e0b' },
      { genre: 'Action', count: 150, color: '#64748b' }
    ]
  };

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/analytics/analytics');
      const data = await response.json();
      
      setAnalytics({
        stats: data.stats || { 
          totalBooks: 0, newBooksThisMonth: 0, todayBorrowings: 0, yesterdayBorrowings: 0, 
          avgRating: 0, avgRatingThisMonth: 0, criticalStock: 0, outOfStock: 0 
        },
        topRated: data.topRated || [],
        mostPopular: data.mostPopular || [],
        mostRead: data.mostRead || [],
        monthlyTrend: data.monthlyTrend || [],
        categoryDistribution: data.categoryDistribution || [],
        genreDistribution: data.genreDistribution || []
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
      // Set empty arrays instead of mock data
      setAnalytics({
        stats: { 
          totalBooks: 0, newBooksThisMonth: 0, todayBorrowings: 0, yesterdayBorrowings: 0, 
          avgRating: 0, avgRatingThisMonth: 0, criticalStock: 0, outOfStock: 0 
        },
        topRated: [],
        mostPopular: [],
        mostRead: [],
        monthlyTrend: [],
        categoryDistribution: [],
        genreDistribution: []
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'analytics') {
      fetchAnalytics();
    }
  }, [activeTab, fetchAnalytics]);

  const getInitials = (title) => {
    return title.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  };

  const getRankClass = (index) => {
    if (index === 0) return { color: '#d97706', fontWeight: 700 };
    if (index === 1) return { color: '#6b7280', fontWeight: 700 };
    if (index === 2) return { color: '#b45309', fontWeight: 700 };
    return { color: '#b0b7c3', fontWeight: 700 };
  };

  const renderAnalytics = () => {
    if (loading) {
      return (
        <div style={{ textAlign: "center", padding: "40px", color: "#8b92a5" }}>
          Memuat data analytics...
        </div>
      );
    }

    return (
      <>
        {/* Page Header with Period Tabs */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
          <div>
            <h2 style={{ fontSize: "20px", fontWeight: 600, color: "#1a1d23", margin: 0 }}>Analytics Buku</h2>
            <p style={{ fontSize: "13px", color: "#8b92a5", marginTop: "2px", margin: 0 }}>Analisis performa dan popularitas koleksi buku perpustakaan.</p>
          </div>
          <div style={{ display: "flex", border: "1px solid #e8eaed", borderRadius: "8px", overflow: "hidden", background: "#fff" }}>
            {['7 Hari', '1 Bulan', '3 Bulan', '1 Tahun'].map((p) => (
              <button
                key={p}
                style={{
                  padding: "7px 14px", border: "none", background: p === '1 Bulan' ? "#2563eb" : "transparent",
                  fontSize: "12.5px", fontWeight: 500, color: p === '1 Bulan' ? "white" : "#6b7280",
                  cursor: "pointer", fontFamily: "Inter, sans-serif", transition: "all 0.12s"
                }}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Stats Row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "20px" }}>
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "38px", height: "38px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: "#eff6ff", fontSize: "18px" }}>📚</div>
            <div>
              <div style={{ fontSize: "22px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{analytics.stats.totalBooks.toLocaleString()}</div>
              <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "2px" }}>Total Koleksi</div>
              <div style={{ fontSize: "11.5px", fontWeight: 600, marginTop: "3px", color: analytics.stats.newBooksThisMonth > 0 ? "#16a34a" : "#8b92a5" }}>
                {analytics.stats.newBooksThisMonth > 0 ? `↑ +${analytics.stats.newBooksThisMonth} bulan ini` : '→ Tidak ada penambahan'}
              </div>
            </div>
          </div>
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "38px", height: "38px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: "#fff7ed", fontSize: "18px" }}>🔥</div>
            <div>
              <div style={{ fontSize: "22px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{analytics.stats.todayBorrowings}</div>
              <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "2px" }}>Dipinjam Hari Ini</div>
              <div style={{ fontSize: "11.5px", fontWeight: 600, marginTop: "3px", color: analytics.stats.todayBorrowings > analytics.stats.yesterdayBorrowings ? "#16a34a" : analytics.stats.todayBorrowings < analytics.stats.yesterdayBorrowings ? "#ef4444" : "#8b92a5" }}>
                {analytics.stats.todayBorrowings > analytics.stats.yesterdayBorrowings ? 
                  `↑ +${analytics.stats.todayBorrowings - analytics.stats.yesterdayBorrowings} vs kemarin` :
                  analytics.stats.todayBorrowings < analytics.stats.yesterdayBorrowings ?
                  `↓ ${analytics.stats.todayBorrowings - analytics.stats.yesterdayBorrowings} vs kemarin` :
                  '→ Sama dengan kemarin'
                }
              </div>
            </div>
          </div>
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "38px", height: "38px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: "#f0fdf4", fontSize: "18px" }}>⭐</div>
            <div>
              <div style={{ fontSize: "22px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{analytics.stats.avgRating ? parseFloat(analytics.stats.avgRating).toFixed(1) : '0.0'}</div>
              <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "2px" }}>Rating Rata-rata</div>
              <div style={{ fontSize: "11.5px", fontWeight: 600, marginTop: "3px", color: (parseFloat(analytics.stats.avgRatingThisMonth) || 0) > (parseFloat(analytics.stats.avgRating) || 0) ? "#16a34a" : "#8b92a5" }}>
                {(parseFloat(analytics.stats.avgRatingThisMonth) || 0) > (parseFloat(analytics.stats.avgRating) || 0) ? 
                  `↑ +${((parseFloat(analytics.stats.avgRatingThisMonth) || 0) - (parseFloat(analytics.stats.avgRating) || 0)).toFixed(1)} bulan ini` :
                  '→ Stabil bulan ini'
                }
              </div>
            </div>
          </div>
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "38px", height: "38px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: "#fff1f2", fontSize: "18px" }}>⚠️</div>
            <div>
              <div style={{ fontSize: "22px", fontWeight: 700, color: "#1a1d23", letterSpacing: "-0.5px" }}>{analytics.stats.criticalStock}</div>
              <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "2px" }}>Stok Kritis</div>
              <div style={{ fontSize: "11.5px", fontWeight: 600, marginTop: "3px", color: analytics.stats.outOfStock > 0 ? "#ef4444" : "#16a34a" }}>
                {analytics.stats.outOfStock > 0 ? `↑ ${analytics.stats.outOfStock} habis` : '✓ Stok aman'}
              </div>
            </div>
          </div>
        </div>

        {/* Insight Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px", marginBottom: "16px" }}>
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "14px 16px" }}>
            <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.5px", color: "#b0b7c3", fontWeight: 600, marginBottom: "6px" }}>Buku Terpopuler</div>
            <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>
              {(analytics.mostPopular[0] && analytics.mostPopular[0].judul) || 'Belum ada data'}
            </div>
            <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "3px" }}>
              {analytics.mostPopular[0] ? 
                `${analytics.mostPopular[0].pengarang} · ${analytics.mostPopular[0].total_dipinjam} peminjaman aktif` : 
                'Belum ada peminjaman'
              }
            </div>
          </div>
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "14px 16px" }}>
            <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.5px", color: "#b0b7c3", fontWeight: 600, marginBottom: "6px" }}>Rating Tertinggi</div>
            <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>
              {(analytics.topRated[0] && analytics.topRated[0].judul) || 'Belum ada data'}
            </div>
            <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "3px" }}>
              {analytics.topRated[0] ? 
                `${analytics.topRated[0].pengarang} · ⭐ ${analytics.topRated[0].rating} / 5.0` : 
                'Belum ada rating'
              }
            </div>
          </div>
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "10px", padding: "14px 16px" }}>
            <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.5px", color: "#b0b7c3", fontWeight: 600, marginBottom: "6px" }}>Kategori Terlaris</div>
            <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>
              {(analytics.categoryDistribution[0] && analytics.categoryDistribution[0].name) || 'Belum ada data'}
            </div>
            <div style={{ fontSize: "11.5px", color: "#8b92a5", marginTop: "3px" }}>
              {analytics.categoryDistribution[0] ? 
                `${analytics.categoryDistribution[0].count} buku tersedia` : 
                'Belum ada kategori'
              }
            </div>
          </div>
        </div>

        {/* Section Label */}
        <div style={{ fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.6px", color: "#b0b7c3", margin: "20px 0 12px", display: "flex", alignItems: "center", gap: "8px" }}>
          Peringkat Buku
          <div style={{ flex: 1, height: "1px", background: "#e8eaed" }}></div>
        </div>

        {/* Rankings Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginBottom: "16px" }}>
          {/* Top Rated */}
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#fffbeb" }}>⭐</div>
              <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Top Rated</div>
            </div>
            <div style={{ padding: "16px 20px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {(analytics.topRated || []).slice(0, 5).map((book, index) => (
                  <div key={index} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "9px 12px", borderRadius: "8px", background: "#f9fafb", border: "1px solid #f3f4f6" }}>
                    <div style={{ fontSize: "12px", ...getRankClass(index), minWidth: "18px" }}>#{index + 1}</div>
                    <div style={{ width: "30px", height: "40px", borderRadius: "4px", background: `linear-gradient(135deg, ${book.color || '#3b82f6'}, ${book.color || '#3b82f6'}cc)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: 700, color: "white" }}>
                      {getInitials(book.judul)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "12.5px", fontWeight: 500, color: "#1a1d23", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{book.judul}</div>
                      <div style={{ fontSize: "11px", color: "#8b92a5", marginTop: "1px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{book.pengarang}</div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                      <div style={{ fontSize: "13px", fontWeight: 700, color: "#d97706" }}>⭐ {book.rating}</div>
                      <div style={{ fontSize: "10px", color: "#b0b7c3", marginTop: "1px" }}>{book.total_rating} ulasan</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Most Popular */}
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#fff1f2" }}>🔥</div>
              <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Paling Sering Dipinjam</div>
            </div>
            <div style={{ padding: "16px 20px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {(analytics.mostPopular || []).slice(0, 5).map((book, index) => (
                  <div key={index} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "9px 12px", borderRadius: "8px", background: "#f9fafb", border: "1px solid #f3f4f6" }}>
                    <div style={{ fontSize: "12px", ...getRankClass(index), minWidth: "18px" }}>#{index + 1}</div>
                    <div style={{ width: "30px", height: "40px", borderRadius: "4px", background: `linear-gradient(135deg, ${book.color || '#ef4444'}, ${book.color || '#ef4444'}cc)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: 700, color: "white" }}>
                      {getInitials(book.judul)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "12.5px", fontWeight: 500, color: "#1a1d23", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{book.judul}</div>
                      <div style={{ fontSize: "11px", color: "#8b92a5", marginTop: "1px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{book.pengarang}</div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                      <div style={{ fontSize: "13px", fontWeight: 700, color: "#ef4444" }}>🔥 {book.total_dipinjam}</div>
                      <div style={{ fontSize: "10px", color: "#b0b7c3", marginTop: "1px" }}>dipinjam</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Most Read */}
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#f0fdf4" }}>📈</div>
              <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Paling Banyak Dibaca</div>
            </div>
            <div style={{ padding: "16px 20px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {(analytics.mostRead || []).slice(0, 5).map((book, index) => (
                  <div key={index} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "9px 12px", borderRadius: "8px", background: "#f9fafb", border: "1px solid #f3f4f6" }}>
                    <div style={{ fontSize: "12px", ...getRankClass(index), minWidth: "18px" }}>#{index + 1}</div>
                    <div style={{ width: "30px", height: "40px", borderRadius: "4px", background: `linear-gradient(135deg, ${book.color || '#16a34a'}, ${book.color || '#16a34a'}cc)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: 700, color: "white" }}>
                      {getInitials(book.judul)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "12.5px", fontWeight: 500, color: "#1a1d23", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{book.judul}</div>
                      <div style={{ fontSize: "11px", color: "#8b92a5", marginTop: "1px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{book.pengarang}</div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                      <div style={{ fontSize: "13px", fontWeight: 700, color: "#16a34a" }}>📈 {book.total_dibaca}</div>
                      <div style={{ fontSize: "10px", color: "#b0b7c3", marginTop: "1px" }}>dibaca</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Section Label */}
        <div style={{ fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.6px", color: "#b0b7c3", margin: "20px 0 12px", display: "flex", alignItems: "center", gap: "8px" }}>
          Tren & Distribusi
          <div style={{ flex: 1, height: "1px", background: "#e8eaed" }}></div>
        </div>
        {/* Chart & Category Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          {/* Category Distribution */}
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#fff7ed" }}>📚</div>
              <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Distribusi Kategori</div>
            </div>
            <div style={{ padding: "16px 20px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {(analytics.categoryDistribution || []).map((category, index) => {
                  const totalBooks = (analytics.categoryDistribution || []).reduce((s, c) => s + c.count, 0);
                  const percentage = totalBooks > 0 ? ((category.count / totalBooks) * 100).toFixed(1) : '0.0';
                  const colors = ['#f59e0b', '#10b981', '#3b82f6', '#ec4899', '#8b5cf6', '#d97706', '#16a34a', '#64748b'];
                  return (
                    <div key={index} style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
                          <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: colors[index % colors.length] }}></div>
                          <span style={{ fontSize: "12.5px", fontWeight: 500, color: "#1a1d23" }}>{category.name}</span>
                        </div>
                        <span style={{ fontSize: "11.5px", color: "#8b92a5" }}>{category.count} buku ({percentage}%)</span>
                      </div>
                      <div style={{ height: "6px", background: "#f3f4f6", borderRadius: "4px", overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${percentage}%`, background: colors[index % colors.length], borderRadius: "4px" }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Genre Distribution */}
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#f5f3ff" }}>📊</div>
              <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Distribusi Genre</div>
            </div>
            <div style={{ padding: "16px 20px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {(analytics.genreDistribution || []).map((genre, index) => {
                  const totalBooks = (analytics.genreDistribution || []).reduce((s, g) => s + g.count, 0);
                  const percentage = totalBooks > 0 ? ((genre.count / totalBooks) * 100).toFixed(1) : '0.0';
                  const colors = ['#3b82f6', '#10b981', '#16a34a', '#ec4899', '#8b5cf6', '#d97706', '#f59e0b', '#64748b'];
                  return (
                    <div key={index} style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
                          <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: colors[index % colors.length] }}></div>
                          <span style={{ fontSize: "12.5px", fontWeight: 500, color: "#1a1d23" }}>{genre.genre}</span>
                        </div>
                        <span style={{ fontSize: "11.5px", color: "#8b92a5" }}>{genre.count} buku ({percentage}%)</span>
                      </div>
                      <div style={{ height: "6px", background: "#f3f4f6", borderRadius: "4px", overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${percentage}%`, background: colors[index % colors.length], borderRadius: "4px" }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </>
    );
  };

  return (
    <DashboardLayout title="Laporan & Statistik">
      {/* Tab Navigation */}
      <div style={{ display: "flex", border: "1px solid #e8eaed", borderRadius: "8px", overflow: "hidden", background: "#fff", marginBottom: "20px" }}>
        {[
          { id: "analytics", label: "Analytics Buku", path: "/dashboard/analytics-buku" },
          { id: "borrowing", label: "Peminjaman", path: "/dashboard/laporan-peminjaman" },
          { id: "financial", label: "Keuangan", path: "/dashboard/laporan-keuangan" },
          { id: "users", label: "Pengguna", path: "/dashboard/laporan-pengguna" }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => navigate(tab.path)}
            style={{
              padding: "12px 20px", border: "none", background: activeTab === tab.id ? "#2563eb" : "transparent",
              fontSize: "13px", fontWeight: 500, color: activeTab === tab.id ? "white" : "#6b7280",
              cursor: "pointer", fontFamily: "Inter, sans-serif", transition: "all 0.12s", flex: 1
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content based on active tab */}
      {activeTab === "analytics" && renderAnalytics()}
      
      {activeTab === "borrowing" && (
        <>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
            <div>
              <h2 style={{ fontSize: "20px", fontWeight: 600, color: "#1a1d23", margin: 0 }}>Laporan Peminjaman</h2>
              <p style={{ fontSize: "13px", color: "#8b92a5", marginTop: "2px", margin: 0 }}>Data dan tren peminjaman buku perpustakaan.</p>
            </div>
          </div>
          
          {/* Monthly Trend Chart */}
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden", marginBottom: "20px" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "30px", height: "30px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", background: "#eff6ff" }}>📅</div>
              <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Tren Peminjaman Bulanan</div>
            </div>
            <div style={{ padding: "16px 20px 12px" }}>
              <div style={{ display: "flex", alignItems: "flex-end", gap: "6px", height: "160px" }}>
                {(analytics.monthlyTrend || []).map((month, index) => {
                  const maxVal = Math.max(...(analytics.monthlyTrend || []).map(m => m.total));
                  const height = maxVal > 0 ? Math.round((month.total / maxVal) * 140) : 4;
                  return (
                    <div key={index} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "5px", height: "100%", justifyContent: "flex-end" }}>
                      <div style={{ fontSize: "10px", fontWeight: 600, color: "#374151" }}>{month.total}</div>
                      <div style={{ width: "100%", height: `${height}px`, background: "#2563eb", borderRadius: "4px 4px 0 0", minHeight: "4px" }}></div>
                      <div style={{ fontSize: "10px", color: "#b0b7c3", marginTop: "6px" }}>{month.month}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "16px" }}>
            <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", padding: "20px", textAlign: "center", color: "#8b92a5" }}>
              <div style={{ fontSize: "48px", marginBottom: "16px" }}>🚧</div>
              <h3 style={{ fontSize: "16px", fontWeight: 600, color: "#1a1d23", margin: "0 0 8px" }}>Dalam Pengembangan</h3>
              <p style={{ fontSize: "13px", margin: 0 }}>Fitur laporan peminjaman lainnya sedang dalam tahap pengembangan</p>
            </div>
          </div>
        </>
      )}
      
      {activeTab !== "analytics" && activeTab !== "borrowing" && (
        <>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
            <div>
              <h2 style={{ fontSize: "20px", fontWeight: 600, color: "#1a1d23", margin: 0 }}>Laporan & Statistik</h2>
              <p style={{ fontSize: "13px", color: "#8b92a5", marginTop: "2px", margin: 0 }}>Kelola dan unduh laporan perpustakaan.</p>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "16px" }}>
            <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", padding: "20px", textAlign: "center", color: "#8b92a5" }}>
              <div style={{ fontSize: "48px", marginBottom: "16px" }}>🚧</div>
              <h3 style={{ fontSize: "16px", fontWeight: 600, color: "#1a1d23", margin: "0 0 8px" }}>Dalam Pengembangan</h3>
              <p style={{ fontSize: "13px", margin: 0 }}>Fitur {activeTab} sedang dalam tahap pengembangan</p>
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}