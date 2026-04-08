import { useState, useEffect } from "react";
import { booksAPI, categoriesAPI, genresAPI } from "../services/api";
import { detectPdfPages } from "../utils/pdfUtils";

const INITIAL_FORM = {
  judul: "", pengarang: "", penerbit: "", isbn: "",
  tahun: "", category_id: "", stok: 1, deskripsi: "", jumlah_halaman: ""
};

export function useAddBook(navigate) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [categories, setCategories] = useState([]);
  const [genres, setGenres] = useState([]);
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [coverPreview, setCoverPreview] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    categoriesAPI.getAll().then(r => setCategories(r.data || [])).catch(console.error);
    genresAPI.getAll().then(r => setGenres(r.data || [])).catch(console.error);
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === "stok" ? parseInt(value) || 1 : value }));
  };

  const toggleGenre = (id) => {
    setSelectedGenres(prev => prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]);
  };

  const handleCoverUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCoverFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setCoverPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== "application/pdf") { alert("Hanya file PDF"); return; }
    setPdfFile(file);
    setPdfPreviewUrl(URL.createObjectURL(file));
    const numPages = await detectPdfPages(file);
    if (numPages > 0) setFormData(prev => ({ ...prev, jumlah_halaman: numPages }));
  };

  const handleSubmit = async () => {
    if (!formData.judul) { alert("Judul wajib diisi!"); return; }
    if (!formData.pengarang) { alert("Pengarang wajib diisi!"); return; }
    if (!formData.category_id) { alert("Kategori wajib diisi!"); return; }
    setLoading(true);
    try {
      let coverUrl = null, previewUrl = null;
      if (coverFile) { const r = await booksAPI.uploadCover(coverFile); coverUrl = r.coverUrl; }
      if (pdfFile) { const r = await booksAPI.uploadPreview(pdfFile); previewUrl = r.previewUrl; }
      await booksAPI.create({
        judul: formData.judul, pengarang: formData.pengarang,
        penerbit: formData.penerbit || null, tahun_terbit: formData.tahun ? parseInt(formData.tahun) : null,
        isbn: formData.isbn || null, category_id: formData.category_id ? parseInt(formData.category_id) : null,
        genre_ids: selectedGenres, deskripsi: formData.deskripsi || null,
        stok: parseInt(formData.stok), cover_image: coverUrl, preview_pdf: previewUrl,
        jumlah_halaman: formData.jumlah_halaman ? parseInt(formData.jumlah_halaman) : 0
      });
      alert(`✅ Buku "${formData.judul}" berhasil disimpan!`);
      navigate("/dashboard/books");
    } catch (e) {
      alert(`❌ Gagal: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  return {
    formData, setFormData, categories, genres, selectedGenres,
    coverPreview, pdfFile, pdfPreviewUrl, loading,
    handleInputChange, toggleGenre, handleCoverUpload, handlePdfUpload, handleSubmit
  };
}
