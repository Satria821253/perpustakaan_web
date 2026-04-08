import { useState, useEffect } from "react";
import { genresAPI } from "../services/api";

export function useAddGenre(id, navigate) {
  const [formData, setFormData] = useState({ name: "", description: "", color: "#3b82f6" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    genresAPI.getById(id)
      .then(r => setFormData({ name: r.data.name, description: r.data.description || "", color: r.data.color || "#3b82f6" }))
      .catch(() => { alert("Gagal memuat data genre"); navigate("/dashboard/genres"); })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) { alert("Nama genre wajib diisi!"); return; }
    setLoading(true);
    try {
      if (id) { await genresAPI.update(id, formData); alert(`✅ Genre "${formData.name}" berhasil diperbarui!`); }
      else { await genresAPI.create(formData); alert(`✅ Genre "${formData.name}" berhasil ditambahkan!`); }
      navigate("/dashboard/genres");
    } catch (e) {
      alert(`Gagal: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  return { formData, setFormData, loading, handleSubmit };
}
