import { useState, useEffect } from "react";

const API_URL = "http://localhost:5000";

export function useStaff() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");
  const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchStaff(); }, []);

  const fetchStaff = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/staff`, { headers });
      const data = await res.json();
      setStaff(data.staff || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const saveStaff = async (form, modal) => {
    const isEdit = modal?.mode === "edit";
    const url = isEdit ? `${API_URL}/api/auth/staff/${modal.data.id}` : `${API_URL}/api/auth/register-staff`;
    const method = isEdit ? "PUT" : "POST";
    const body = { ...form };
    if (isEdit && !body.password) delete body.password;

    const res = await fetch(url, { method, headers, body: JSON.stringify(body) });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || err.error || "Gagal");
    }
    await fetchStaff();
  };

  const toggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    if (!confirm(`${newStatus === "active" ? "Aktifkan" : "Nonaktifkan"} petugas ini?`)) return;
    try {
      const res = await fetch(`${API_URL}/api/auth/staff/${id}/status`, {
        method: "PUT", headers, body: JSON.stringify({ status: newStatus })
      });
      if (!res.ok) throw new Error("Gagal update status");
      await fetchStaff();
    } catch (e) {
      alert(e.message);
    }
  };

  const deleteStaff = async (id) => {
    if (!confirm("Hapus petugas ini? Aksi tidak bisa dibatalkan.")) return;
    try {
      const res = await fetch(`${API_URL}/api/auth/staff/${id}`, { method: "DELETE", headers });
      if (!res.ok) throw new Error("Gagal menghapus");
      await fetchStaff();
    } catch (e) {
      alert(e.message);
    }
  };

  return { staff, loading, saveStaff, toggleStatus, deleteStaff };
}
