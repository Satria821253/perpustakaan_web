import { useState, useEffect } from "react";

const API_URL = "http://localhost:5000";

export function useStaff() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState({ show: false, message: "", type: "" });

  const token = localStorage.getItem("token");
  const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

  const showNotification = (message, type = "info") => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: "", type: "" }), 3000);
  };

  useEffect(() => { fetchStaff(); }, []);

  const fetchStaff = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/staff`, { headers });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to fetch staff');
      }
      const data = await res.json();
      setStaff(data.staff || []);
    } catch (e) {
      console.error('Fetch staff error:', e);
      showNotification(`Gagal memuat data petugas: ${e.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  const saveStaff = async (form, modal) => {
    try {
      const isEdit = modal?.mode === "edit";
      const url = isEdit ? `${API_URL}/api/auth/staff/${modal.data.id}` : `${API_URL}/api/auth/register-staff`;
      const method = isEdit ? "PUT" : "POST";
      const body = { ...form };
      if (isEdit && !body.password) delete body.password;

      const res = await fetch(url, { method, headers, body: JSON.stringify(body) });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || err.error || "Gagal menyimpan petugas");
      }
      
      showNotification(
        isEdit ? "Petugas berhasil diperbarui!" : "Petugas berhasil ditambahkan!", 
        "success"
      );
      await fetchStaff();
    } catch (e) {
      showNotification(`Gagal: ${e.message}`, "error");
      throw e; // Re-throw to handle in component
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    if (!confirm(`${newStatus === "active" ? "Aktifkan" : "Nonaktifkan"} petugas ini?`)) return;
    
    try {
      const res = await fetch(`${API_URL}/api/auth/staff/${id}/status`, {
        method: "PUT", 
        headers, 
        body: JSON.stringify({ status: newStatus })
      });
      
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Gagal update status");
      }
      
      showNotification("Status petugas berhasil diperbarui!", "success");
      await fetchStaff();
    } catch (e) {
      showNotification(`Gagal update status: ${e.message}`, "error");
    }
  };

  const deleteStaff = async (id) => {
    if (!confirm("Hapus petugas ini? Aksi tidak bisa dibatalkan.")) return;
    
    try {
      const res = await fetch(`${API_URL}/api/auth/staff/${id}`, { 
        method: "DELETE", 
        headers 
      });
      
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Gagal menghapus petugas");
      }
      
      showNotification("Petugas berhasil dihapus!", "success");
      await fetchStaff();
    } catch (e) {
      showNotification(`Gagal menghapus: ${e.message}`, "error");
    }
  };

  return { staff, loading, notification, saveStaff, toggleStatus, deleteStaff };
}
