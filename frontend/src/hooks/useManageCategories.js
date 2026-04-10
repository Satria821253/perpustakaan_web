import { useState, useEffect } from "react";
import { categoriesAPI } from "../services/api";

export function useManageCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null, name: "" });
  const [stats, setStats] = useState({ total: 0, totalBooks: 0, mostPopular: "" });
  const [notification, setNotification] = useState({ show: false, message: "", type: "" });

  const showNotification = (message, type = "info") => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: "", type: "" }), 3000);
  };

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
      showNotification("Gagal memuat data kategori", "error");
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
      setDeleteModal({ show: false, id: null, name: "" });
      showNotification(`Kategori "${deleteModal.name}" berhasil dihapus!`, "success");
      fetchCategories();
    } catch (e) {
      let errorMessage = e.message;
      if (e.message.includes('403') || e.message.includes('Forbidden')) {
        errorMessage = "Akses ditolak. Pastikan Anda login sebagai admin.";
      }
      showNotification(`Gagal menghapus kategori: ${errorMessage}`, "error");
    }
  };

  const totalBooks = categories.reduce((s, c) => s + (c.book_count || 0), 0);

  return { categories, loading, deleteModal, setDeleteModal, stats, totalBooks, notification, handleDelete, confirmDelete };
}
