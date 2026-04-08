import { useState, useEffect } from "react";
import { borrowingsAPI } from "../services/api";

export function useRiwayatPeminjaman(filter) {
  const [borrowings, setBorrowings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState(null);

  useEffect(() => { fetchBorrowings(); }, [filter]);

  const fetchBorrowings = async () => {
    setLoading(true);
    try {
      const params = { limit: 100 };
      if (filter !== "all") params.status = filter;
      const res = await borrowingsAPI.getAll(params);
      setBorrowings(res.borrowings || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm("Yakin ingin menghapus peminjaman ini?")) return;
    setDeleteLoading(id);
    try {
      await borrowingsAPI.delete(id);
      await fetchBorrowings();
      alert("Peminjaman berhasil dihapus");
    } catch (err) {
      alert(err.message || "Gagal menghapus peminjaman");
    } finally {
      setDeleteLoading(null);
    }
  };

  return { borrowings, loading, deleteLoading, handleDelete };
}
