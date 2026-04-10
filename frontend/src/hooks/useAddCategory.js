import { useState, useEffect } from "react";
import { categoriesAPI } from "../services/api";

export function useAddCategory(id, navigate) {
  const [formData, setFormData] = useState({ name: "", description: "", color: "#3b82f6" });
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState({ show: false, message: "", type: "" });
  
  const colorOptions = [
    "#3b82f6", "#ef4444", "#10b981", "#f59e0b", 
    "#8b5cf6", "#ec4899", "#06b6d4", "#84cc16"
  ];

  const showNotification = (message, type = "info") => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: "", type: "" }), 3000);
  };

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    categoriesAPI.getById(id)
      .then(r => setFormData({ name: r.data.name, description: r.data.description || "", color: r.data.color || "#3b82f6" }))
      .catch(() => { 
        showNotification("Gagal memuat data kategori", "error"); 
        navigate("/dashboard/categories"); 
      })
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) { 
      showNotification("Nama kategori wajib diisi!", "error"); 
      return; 
    }
    setLoading(true);
    try {
      if (id) { 
        await categoriesAPI.update(id, formData); 
        showNotification(`Kategori "${formData.name}" berhasil diperbarui!`, "success"); 
      } else { 
        await categoriesAPI.create(formData); 
        showNotification(`Kategori "${formData.name}" berhasil ditambahkan!`, "success"); 
      }
      setTimeout(() => navigate("/dashboard/categories"), 1500);
    } catch (e) {
      // Handle specific error messages
      let errorMessage = e.message;
      if (e.message.includes('Duplicate entry')) {
        errorMessage = `Kategori "${formData.name}" sudah ada!`;
      } else if (e.message.includes('403') || e.message.includes('Forbidden')) {
        errorMessage = "Akses ditolak. Pastikan Anda login sebagai admin.";
      }
      showNotification(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  return { formData, setFormData, loading, colorOptions, notification, handleSubmit };
}
