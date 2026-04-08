import { useState, useEffect } from "react";
import { borrowingsAPI } from "../services/api";

export function usePeminjamanAktif() {
  const [borrowings, setBorrowings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState(null);

  useEffect(() => { fetchBorrowings(); }, []);

  const fetchBorrowings = async () => {
    setLoading(true);
    try {
      const res = await borrowingsAPI.getAll({ status: "dipinjam", limit: 100 });
      setBorrowings(res.borrowings || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm("Yakin ingin menghapus peminjaman ini? Stok buku akan dikembalikan.")) return;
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

  return { borrowings, loading, deleteLoading, fetchBorrowings, handleDelete };
}
