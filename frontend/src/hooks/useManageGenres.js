import { useState, useEffect } from "react";
import { genresAPI } from "../services/api";

export function useManageGenres() {
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null, name: "" });
  const [stats, setStats] = useState({ total: 0, totalBooks: 0, mostPopular: "" });
  const [notification, setNotification] = useState({ show: false, message: "", type: "" });

  const showNotification = (message, type = "info") => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: "", type: "" }), 3000);
  };

  useEffect(() => { fetchGenres(); }, []);

  const fetchGenres = async () => {
    setLoading(true);
    try {
      const res = await genresAPI.getAll(false);
      const data = res.data || [];
      setGenres(data);
      const totalBooks = data.reduce((s, g) => s + (g.book_count || 0), 0);
      const mostPopular = data.reduce((max, g) => (g.book_count || 0) > (max.book_count || 0) ? g : max, data[0] || {});
      setStats({ total: data.length, totalBooks, mostPopular: mostPopular?.name || "Belum ada" });
    } catch (e) {
      console.error(e);
      showNotification("Gagal memuat data genre", "error");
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
      setDeleteModal({ show: false, id: null, name: "" });
      showNotification(`Genre "${deleteModal.name}" berhasil dihapus!`, "success");
      fetchGenres();
    } catch (e) {
      let errorMessage = e.message;
      if (e.message.includes('403') || e.message.includes('Forbidden')) {
        errorMessage = "Akses ditolak. Pastikan Anda login sebagai admin.";
      }
      showNotification(`Gagal menghapus genre: ${errorMessage}`, "error");
    }
  };

  const totalBooks = genres.reduce((s, g) => s + (g.book_count || 0), 0);

  return { genres, loading, deleteModal, setDeleteModal, stats, totalBooks, notification, handleDelete, confirmDelete };
}
