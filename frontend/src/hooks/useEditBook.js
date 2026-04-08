import { useState, useEffect } from "react";
import { booksAPI, categoriesAPI, genresAPI } from "../services/api";
import { detectPdfPages } from "../utils/pdfUtils";

export function useEditBook(id, navigate) {
  const [formData, setFormData] = useState({
    judul: "", pengarang: "", penerbit: "", isbn: "",
    tahun: "", category_id: "", stok: 1, deskripsi: "", jumlah_halaman: ""
  });
  const [categories, setCategories] = useState([]);
  const [genres, setGenres] = useState([]);
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [coverPreview, setCoverPreview] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState(null);
  const [existingCover, setExistingCover] = useState(null);
  const [existingPdf, setExistingPdf] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    categoriesAPI.getAll().then(r => setCategories(r.data || [])).catch(console.error);
    genresAPI.getAll().then(r => setGenres(r.data || [])).catch(console.error);
    fetchBook();
  }, [id]);

  const fetchBook = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/books/${id}`);
      const data = await res.json();
      const book = data.book;
      setFormData({
        judul: book.judul, pengarang: book.pengarang, penerbit: book.penerbit || "",
        isbn: book.isbn || "", tahun: book.tahun_terbit || "",
        category_id: book.category_id || "", stok: book.stok,
        deskripsi: book.deskripsi || "", jumlah_halaman: book.jumlah_halaman || ""
      });
      if (book.genres) setSelectedGenres(book.genres.map(g => g.id));
      if (book.cover_image) { setExistingCover(book.cover_image); setCoverPreview(book.cover_image); }
      if (book.preview_pdf) { setExistingPdf(book.preview_pdf); setPdfPreviewUrl(book.preview_pdf); }
    } catch (e) {
      alert("Gagal memuat data buku");
      navigate("/dashboard/books");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === "stok" ? parseInt(value) || 1 : value }));
  };

  const toggleGenre = (gid) => {
    setSelectedGenres(prev => prev.includes(gid) ? prev.filter(g => g !== gid) : [...prev, gid]);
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
      let coverUrl = existingCover, previewUrl = existingPdf;
      if (coverFile) { const r = await booksAPI.uploadCover(coverFile); coverUrl = r.coverUrl; }
      if (pdfFile) { const r = await booksAPI.uploadPreview(pdfFile); previewUrl = r.previewUrl; }
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/books/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          judul: formData.judul, pengarang: formData.pengarang,
          penerbit: formData.penerbit || null, tahun_terbit: formData.tahun ? parseInt(formData.tahun) : null,
          isbn: formData.isbn || null, category_id: formData.category_id ? parseInt(formData.category_id) : null,
          genre_ids: selectedGenres, deskripsi: formData.deskripsi || null,
          stok: parseInt(formData.stok), cover_image: coverUrl, preview_pdf: previewUrl,
          jumlah_halaman: formData.jumlah_halaman ? parseInt(formData.jumlah_halaman) : 0
        })
      });
      if (res.ok) { alert(`✅ Buku "${formData.judul}" berhasil diupdate!`); navigate("/dashboard/books"); }
      else { const err = await res.json(); alert(`❌ Gagal: ${err.message}`); }
    } catch (e) {
      alert(`❌ Gagal: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  return {
    formData, setFormData, categories, genres, selectedGenres,
    coverPreview, pdfFile, pdfPreviewUrl, existingPdf, loading,
    handleInputChange, toggleGenre, handleCoverUpload, handlePdfUpload, handleSubmit
  };
}
