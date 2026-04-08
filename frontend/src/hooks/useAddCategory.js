import { useState, useEffect } from "react";
import { categoriesAPI } from "../services/api";

export function useAddCategory(id, navigate) {
  const [formData, setFormData] = useState({ name: "", description: "", color: "#3b82f6" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    categoriesAPI.getById(id)
      .then(r => setFormData({ name: r.data.name, description: r.data.description || "", color: r.data.color || "#3b82f6" }))
      .catch(() => { alert("Gagal memuat data kategori"); navigate("/dashboard/categories"); })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) { alert("Nama kategori wajib diisi!"); return; }
    setLoading(true);
    try {
      if (id) { await categoriesAPI.update(id, formData); alert(`✅ Kategori "${formData.name}" berhasil diperbarui!`); }
      else { await categoriesAPI.create(formData); alert(`✅ Kategori "${formData.name}" berhasil ditambahkan!`); }
      navigate("/dashboard/categories");
    } catch (e) {
      alert(`Gagal: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  return { formData, setFormData, loading, handleSubmit };
}
