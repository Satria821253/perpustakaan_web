import { useState, useEffect, useCallback } from "react";
import { booksAPI, categoriesAPI, genresAPI } from "../services/api";

export function useManageBooks() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, tersedia: 0, dipinjam: 0, kritis: 0 });
  const [categories, setCategories] = useState([]);
  const [genres, setGenres] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 });
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedBooks, setSelectedBooks] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ show: false, bookId: null, bookTitle: "" });

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await booksAPI.getAll({
        search: searchQuery || undefined,
        sort: sortBy,
        kategori: selectedCategory !== "all" ? selectedCategory : undefined,
        genre: selectedGenre !== "all" ? selectedGenre : undefined,
        status: selectedStatus !== "all" ? selectedStatus : undefined,
        page: pagination.page,
        limit: pagination.limit
      });
      
      // Add borrow status for each book
      const booksWithStatus = await Promise.all(data.books.map(async (book) => {
        try {
          const token = localStorage.getItem('token');
          const detailRes = await fetch(`http://localhost:5000/api/books/${book.id}`, {
            headers: {
              'Content-Type': 'application/json',
              ...(token && { 'Authorization': `Bearer ${token}` })
            }
          });
          if (detailRes.ok) {
            const detail = await detailRes.json();
            return { ...book, borrow_status: detail.borrow_status };
          }
        } catch (e) {
          console.warn(`Failed to get borrow status for book ${book.id}:`, e);
        }
        return { ...book, borrow_status: { has_active_borrow: false } };
      }));
      
      setBooks(booksWithStatus);
      setPagination(p => ({ ...p, total: data.pagination?.total || 0 }));
    } catch (e) {
      console.error(e); setBooks([]);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, sortBy, selectedCategory, selectedGenre, selectedStatus, pagination.page, pagination.limit]);

  const fetchStats = async () => {
    try { const d = await booksAPI.getStats(); setStats(d); } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchBooks(); }, [fetchBooks]);
  useEffect(() => {
    fetchStats();
    categoriesAPI.getAll(false).then(r => setCategories(r.data || [])).catch(console.error);
    genresAPI.getAll(false).then(r => setGenres(r.data || [])).catch(console.error);
  }, []);

  const handleSelectAll = () => {
    setSelectedBooks(selectAll ? [] : books.map(b => b.id));
    setSelectAll(!selectAll);
  };

  const handleSelectBook = (id) => {
    setSelectedBooks(prev => prev.includes(id) ? prev.filter(b => b !== id) : [...prev, id]);
  };

  const handleDeleteConfirm = async () => {
    try {
      await booksAPI.delete(deleteModal.bookId);
      setDeleteModal({ show: false, bookId: null, bookTitle: "" });
      fetchBooks(); fetchStats();
    } catch {
      alert("Gagal menghapus buku");
    }
  };

  const handleBulkDelete = async () => {
    if (!selectedBooks.length) return;
    if (!confirm(`Hapus ${selectedBooks.length} buku?`)) return;
    try {
      await Promise.all(selectedBooks.map(id => booksAPI.delete(id)));
      setSelectedBooks([]); setSelectAll(false);
      fetchBooks(); fetchStats();
    } catch {
      alert("Gagal menghapus beberapa buku");
    }
  };

  return {
    books, loading, stats, categories, genres, pagination, setPagination,
    searchQuery, setSearchQuery, selectedGenre, setSelectedGenre,
    selectedCategory, setSelectedCategory, selectedStatus, setSelectedStatus,
    sortBy, setSortBy, selectedBooks, selectAll,
    deleteModal, setDeleteModal,
    handleSelectAll, handleSelectBook, handleDeleteConfirm, handleBulkDelete
  };
}
