import { useState, useEffect, useCallback } from "react";
import { booksAPI, categoriesAPI, genresAPI } from "../services/api";

export function useBookCatalog() {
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
      const data = await booksAPI.getAll({
        search: searchQuery || undefined,
        sort: sortBy,
        kategori: selectedCategory !== 'all' ? selectedCategory : undefined,
        genre: selectedGenre !== 'all' ? selectedGenre : undefined,
        status: selectedStatus !== 'all' ? selectedStatus : undefined,
        page: pagination.page,
        limit: pagination.limit
      });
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
      setStats({ total: data.total, tersedia: data.tersedia, dipinjam: data.dipinjam, kritis: data.kritis });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  useEffect(() => { fetchBooks(); }, [fetchBooks]);
  useEffect(() => {
    fetchStats();
    categoriesAPI.getAll(false).then(r => setCategories(r.data || [])).catch(console.error);
    genresAPI.getAll(false).then(r => setGenres(r.data || [])).catch(console.error);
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

  return {
    searchQuery, setSearchQuery, selectedGenre, setSelectedGenre,
    selectedCategory, setSelectedCategory, selectedStatus, setSelectedStatus,
    sortBy, setSortBy, books, loading, stats, pagination, setPagination,
    categories, genres, getBadges
  };
}
