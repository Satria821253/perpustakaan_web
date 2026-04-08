import { useState } from "react";

const API_URL = "http://localhost:5000";

export function useKembaliOnline() {
  const [kode, setKode] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [kondisi, setKondisi] = useState("baik");

  const token = () => localStorage.getItem("token");
  const headers = (json = false) => ({
    Authorization: `Bearer ${token()}`,
    ...(json && { "Content-Type": "application/json" })
  });

  const verify = async () => {
    if (!kode.trim()) { alert("Masukkan kode!"); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/borrowings/verify-return-code/${kode}`, { headers: headers() });
      const d = await res.json();
      if (!res.ok) throw new Error(d.message || "Kode tidak valid");
      setData(d);
    } catch (e) {
      alert(`Error: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const confirm = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/borrowings/process-return-code`, {
        method: "POST",
        headers: headers(true),
        body: JSON.stringify({ code: kode, kondisi_buku: kondisi })
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.message || "Gagal");
      alert("Pengembalian berhasil diproses!");
      reset();
    } catch (e) {
      alert(`Error: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => { setKode(""); setData(null); setKondisi("baik"); };

  return { kode, setKode, loading, data, kondisi, setKondisi, verify, confirm, reset };
}
