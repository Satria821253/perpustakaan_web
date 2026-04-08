import { useState, useEffect } from "react";
import { borrowingsAPI } from "../services/api";

const API_URL = "http://localhost:5000";

export function useKembaliOffline() {
  const [borrowings, setBorrowings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [denda, setDenda] = useState(0);

  useEffect(() => { fetchBorrowings(); }, []);

  const fetchBorrowings = async () => {
    try {
      const res = await borrowingsAPI.getAll({ status: "dipinjam", limit: 100 });
      setBorrowings(res.borrowings || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleReturn = async (borrowingId, kondisiBuku, onSuccess) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/api/borrowings/return-offline`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ borrowing_id: borrowingId, kondisi_buku: kondisiBuku })
      });
      if (!res.ok) throw new Error("Failed to return book");
      const data = await res.json();
      setDenda(data.denda);
      setSuccess(true);
      onSuccess?.(data);
    } catch (e) {
      alert(`Gagal: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => { setSuccess(false); setDenda(0); };

  return { borrowings, loading, success, denda, handleReturn, reset };
}
