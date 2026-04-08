import { useState, useEffect } from "react";
import { genresAPI } from "../services/api";

export function useManageGenres() {
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null, name: "" });
  const [stats, setStats] = useState({ total: 0, totalBooks: 0, mostPopular: "" });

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
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await genresAPI.delete(deleteModal.id);
      setDeleteModal({ show: false, id: null, name: "" });
      fetchGenres();
      alert("Genre berhasil dihapus!");
    } catch (e) {
      alert(`Gagal: ${e.message}`);
    }
  };

  const totalBooks = genres.reduce((s, g) => s + (g.book_count || 0), 0);

  return { genres, loading, deleteModal, setDeleteModal, stats, totalBooks, confirmDelete };
}
