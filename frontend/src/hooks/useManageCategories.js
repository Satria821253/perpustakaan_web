import { useState, useEffect } from "react";
import { categoriesAPI } from "../services/api";

export function useManageCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null, name: "" });
  const [stats, setStats] = useState({ total: 0, totalBooks: 0, mostPopular: "" });

  useEffect(() => { fetchCategories(); }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await categoriesAPI.getAll(false);
      const data = res.data || [];
      setCategories(data);
      const totalBooks = data.reduce((s, c) => s + (c.book_count || 0), 0);
      const mostPopular = data.reduce((max, c) => (c.book_count || 0) > (max.book_count || 0) ? c : max, data[0] || {});
      setStats({ total: data.length, totalBooks, mostPopular: mostPopular?.name || "Belum ada" });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await categoriesAPI.delete(deleteModal.id);
      setDeleteModal({ show: false, id: null, name: "" });
      fetchCategories();
      alert("Kategori berhasil dihapus!");
    } catch (e) {
      alert(`Gagal: ${e.message}`);
    }
  };

  return { categories, loading, deleteModal, setDeleteModal, stats, confirmDelete };
}
