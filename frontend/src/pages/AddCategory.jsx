import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import { categoriesAPI } from "../services/api";

export default function AddCategory() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: '#3b82f6'
  });
  const [loading, setLoading] = useState(false);

  const colorOptions = [
    '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', 
    '#ec4899', '#06b6d4', '#64748b', '#d97706', '#16a34a'
  ];

  const fetchCategory = async () => {
    try {
      setLoading(true);
      const response = await categoriesAPI.getById(id);
      setFormData({
        name: response.data.name,
        description: response.data.description || '',
        color: response.data.color || '#3b82f6'
      });
    } catch {
      alert('Gagal memuat data kategori');
      navigate('/dashboard/categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchCategory();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      alert('Nama kategori wajib diisi!');
      return;
    }

    try {
      setLoading(true);
      if (id) {
        await categoriesAPI.update(id, formData);
        alert(`✅ Kategori "${formData.name}" berhasil diperbarui!`);
      } else {
        await categoriesAPI.create(formData);
        alert(`✅ Kategori "${formData.name}" berhasil ditambahkan!`);
      }
      navigate('/dashboard/categories');
    } catch (error) {
      alert(`Gagal ${id ? 'memperbarui' : 'menambahkan'} kategori: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title={id ? "Edit Kategori" : "Tambah Kategori"}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
        <button onClick={() => navigate('/dashboard/categories')} style={{ width: "32px", height: "32px", borderRadius: "8px", border: "1px solid #e8eaed", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#6b7280" }}>
          <i className="fas fa-arrow-left" style={{ fontSize: "14px" }}></i>
        </button>
        <div style={{ display: "flex", gap: "8px" }}>
          <button type="button" onClick={() => navigate('/dashboard/categories')} style={{ padding: "9px 16px", border: "1px solid #e8eaed", borderRadius: "8px", background: "#fff", color: "#6b7280", fontSize: "13.5px", fontWeight: 500, cursor: "pointer" }}>Batal</button>
          <button type="submit" form="categoryForm" disabled={loading} style={{ display: "flex", alignItems: "center", gap: "7px", background: loading ? "#94a3b8" : "#2563eb", color: "white", border: "none", padding: "9px 16px", borderRadius: "8px", fontSize: "13.5px", fontWeight: 600, cursor: loading ? "not-allowed" : "pointer" }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
            {loading ? 'Menyimpan...' : (id ? 'Perbarui' : 'Simpan')}
          </button>
        </div>
      </div>

      {/* Form */}
      <form id="categoryForm" onSubmit={handleSubmit}>
        <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", overflow: "hidden" }}>
          <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "20px" }}>
            
            {/* Nama Kategori */}
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontSize: "13px", fontWeight: 600, color: "#374151" }}>
                Nama Kategori <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Contoh: Novel, Komik, Manga..."
                required
                style={{ padding: "10px 14px", border: "1px solid #e8eaed", borderRadius: "8px", fontSize: "14px", fontFamily: "'Inter', sans-serif", color: "#1a1d23", outline: "none" }}
              />
            </div>

            {/* Deskripsi */}
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontSize: "13px", fontWeight: 600, color: "#374151" }}>Deskripsi</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Penjelasan singkat tentang kategori ini..."
                style={{ padding: "10px 14px", border: "1px solid #e8eaed", borderRadius: "8px", fontSize: "14px", fontFamily: "'Inter', sans-serif", color: "#1a1d23", outline: "none", resize: "none", height: "100px", lineHeight: "1.5" }}
              />
            </div>

            {/* Warna */}
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontSize: "13px", fontWeight: 600, color: "#374151" }}>Warna</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                {colorOptions.map((color) => (
                  <div
                    key={color}
                    onClick={() => setFormData({...formData, color})}
                    style={{
                      width: "36px", height: "36px", borderRadius: "50%", cursor: "pointer",
                      border: formData.color === color ? "3px solid #1a1d23" : "3px solid transparent",
                      background: color, transition: "all 0.12s", position: "relative",
                      display: "flex", alignItems: "center", justifyContent: "center"
                    }}
                  >
                    {formData.color === color && (
                      <i className="fas fa-check" style={{ color: "white", fontSize: "14px" }}></i>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Preview */}
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontSize: "13px", fontWeight: 600, color: "#374151" }}>Preview</label>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "16px", background: "#f9fafb", border: "1px solid #f3f4f6", borderRadius: "10px" }}>
                <div style={{ width: "12px", height: "12px", borderRadius: "50%", flexShrink: 0, background: formData.color }}></div>
                <div>
                  <div style={{ fontSize: "15px", fontWeight: 600, color: "#1a1d23" }}>
                    {formData.name || 'Nama Kategori'}
                  </div>
                  <div style={{ fontSize: "12px", color: "#8b92a5", marginTop: "2px" }}>0 buku</div>
                  {formData.description && (
                    <div style={{ fontSize: "12px", color: "#b0b7c3", marginTop: "4px", lineHeight: "1.4" }}>
                      {formData.description}
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      </form>
    </DashboardLayout>
  );
}
