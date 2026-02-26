import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import { booksAPI } from "../services/api";
import * as pdfjsLib from 'pdfjs-dist';

// Setup PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

export default function EditBook() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [formData, setFormData] = useState({
    judul: "",
    pengarang: "",
    penerbit: "",
    isbn: "",
    tahun: "",
    kategori: "",
    stok: 1,
    status: "Tersedia",
    deskripsi: "",
    jumlah_halaman: ""
  });
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [coverPreview, setCoverPreview] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState(null);
  const [existingCover, setExistingCover] = useState(null);
  const [existingPdf, setExistingPdf] = useState(null);
  const [loading, setLoading] = useState(true);

  const genres = ["Fiksi", "Non-Fiksi", "Romance", "Fantasy", "Mystery", "Thriller", "Horror", "Sci-Fi", "Petualangan", "Komedi", "Drama", "Sains & Teknologi", "Sejarah", "Biografi", "Anak-anak", "Remaja", "Referensi", "Agama", "Hukum", "Ekonomi & Bisnis", "Psikologi", "Kesehatan", "Puisi", "Filsafat", "Seni & Budaya", "Olahraga", "Kuliner", "Travel"];

  const maxYear = new Date().getFullYear() - 1;

  useEffect(() => {
    fetchBook();
  }, [id]);

  const fetchBook = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/books/${id}`);
      const data = await response.json();
      const book = data.book;
      
      setFormData({
        judul: book.judul,
        pengarang: book.pengarang,
        penerbit: book.penerbit || "",
        isbn: book.isbn || "",
        tahun: book.tahun_terbit || "",
        kategori: book.kategori.charAt(0).toUpperCase() + book.kategori.slice(1).replace(/_/g, ' '),
        stok: book.stok,
        status: "",
        deskripsi: book.deskripsi || "",
        jumlah_halaman: book.jumlah_halaman || ""
      });
      
      if (book.genre) {
        setSelectedGenres(book.genre.split(',').map(g => g.trim()));
      }
      
      if (book.cover_image) {
        setExistingCover(book.cover_image);
        setCoverPreview(book.cover_image);
      }
      
      if (book.preview_pdf) {
        setExistingPdf(book.preview_pdf);
        setPdfPreviewUrl(book.preview_pdf);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: name === 'stok' ? parseInt(value) || 1 : value });
  };

  const toggleGenre = (genre) => {
    setSelectedGenres(prev => prev.includes(genre) ? prev.filter(g => g !== genre) : [...prev, genre]);
  };

  const handleCoverUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setCoverPreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.type !== 'application/pdf') {
      alert('Hanya file PDF yang diperbolehkan');
      return;
    }
    
    setPdfFile(file);
    
    // Buat URL lokal untuk preview
    const localUrl = URL.createObjectURL(file);
    setPdfPreviewUrl(localUrl);
    
    // Detect jumlah halaman PASTI dengan PDF.js
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const numPages = pdf.numPages;
      setFormData({ ...formData, jumlah_halaman: numPages });
    } catch (error) {
      console.error('Gagal detect halaman:', error);
    }
  };

  const handlePdfUploadToServer = async (file) => {
    try {
      const result = await booksAPI.uploadPreview(file);
      if (result.numPages) {
        setFormData({ ...formData, jumlah_halaman: result.numPages });
      }
      return result;
    } catch (error) {
      console.error('Gagal upload PDF:', error);
      throw error;
    }
  };

  const handleSubmit = async () => {
    if (!formData.judul) { alert("Judul buku wajib diisi!"); return; }
    if (!formData.pengarang) { alert("Pengarang wajib diisi!"); return; }
    if (!formData.kategori) { alert("Kategori wajib diisi!"); return; }
    
    setLoading(true);
    try {
      let coverUrl = existingCover;
      let previewUrl = existingPdf;
      
      // Upload cover baru jika ada
      if (coverFile) {
        const uploadResult = await booksAPI.uploadCover(coverFile);
        coverUrl = uploadResult.coverUrl;
      }
      
      // Upload PDF baru jika ada
      if (pdfFile) {
        const uploadResult = await booksAPI.uploadPreview(pdfFile);
        previewUrl = uploadResult.previewUrl;
      }
      
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/books/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          judul: formData.judul,
          pengarang: formData.pengarang,
          penerbit: formData.penerbit || null,
          tahun_terbit: formData.tahun ? parseInt(formData.tahun) : null,
          isbn: formData.isbn || null,
          kategori: formData.kategori.toLowerCase().replace(/ /g, '_'),
          genre: selectedGenres.join(', ') || null,
          deskripsi: formData.deskripsi || null,
          stok: parseInt(formData.stok),
          cover_image: coverUrl,
          preview_pdf: previewUrl,
          jumlah_halaman: formData.jumlah_halaman ? parseInt(formData.jumlah_halaman) : 0
        })
      });
      
      if (response.ok) {
        alert(`✅ Buku "${formData.judul}" berhasil diupdate!`);
        navigate("/dashboard/books");
      } else {
        const error = await response.json();
        alert(`❌ Gagal update: ${error.message}`);
      }
    } catch (error) {
      alert(`❌ Gagal update: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title="Edit Buku">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
        <button onClick={() => navigate("/dashboard/books")} style={{ width: "32px", height: "32px", borderRadius: "8px", border: "1px solid #e8eaed", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#6b7280" }}>
          <i className="fas fa-arrow-left" style={{ fontSize: "14px" }}></i>
        </button>
        <div style={{ display: "flex", gap: "8px" }}>
          <button onClick={() => navigate("/dashboard/books")} style={{ padding: "9px 16px", border: "1px solid #e8eaed", borderRadius: "8px", background: "#fff", color: "#6b7280", fontSize: "13.5px", fontWeight: 500, cursor: "pointer" }}>Batal</button>
          <button onClick={handleSubmit} disabled={loading} style={{ display: "flex", alignItems: "center", gap: "7px", background: loading ? "#94a3b8" : "#2563eb", color: "white", border: "none", padding: "9px 16px", borderRadius: "8px", fontSize: "13.5px", fontWeight: 600, cursor: loading ? "not-allowed" : "pointer" }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
            {loading ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "20px" }}>
        <div>
          {/* Informasi Utama */}
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", marginBottom: "16px" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "32px", height: "32px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", background: "#eff6ff", color: "#2563eb" }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
              </div>
              <div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Informasi Utama</div>
                <div style={{ fontSize: "12px", color: "#8b92a5" }}>Data dasar identitas buku</div>
              </div>
            </div>
            <div style={{ padding: "20px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                <div style={{ gridColumn: "span 2" }}>
                  <label style={{ fontSize: "12px", fontWeight: 600, color: "#374151", display: "block", marginBottom: "5px" }}>Judul Buku <span style={{ color: "#ef4444" }}>*</span></label>
                  <input name="judul" value={formData.judul} onChange={handleInputChange} type="text" placeholder="Masukkan judul lengkap buku..." style={{ width: "100%", padding: "9px 12px", border: "1px solid #e8eaed", borderRadius: "8px", fontSize: "13.5px", outline: "none" }} />
                </div>
                <div>
                  <label style={{ fontSize: "12px", fontWeight: 600, color: "#374151", display: "block", marginBottom: "5px" }}>Pengarang <span style={{ color: "#ef4444" }}>*</span></label>
                  <input name="pengarang" value={formData.pengarang} onChange={handleInputChange} type="text" placeholder="Nama pengarang" style={{ width: "100%", padding: "9px 12px", border: "1px solid #e8eaed", borderRadius: "8px", fontSize: "13.5px", outline: "none" }} />
                </div>
                <div>
                  <label style={{ fontSize: "12px", fontWeight: 600, color: "#374151", display: "block", marginBottom: "5px" }}>Penerbit</label>
                  <input name="penerbit" value={formData.penerbit} onChange={handleInputChange} type="text" placeholder="Nama penerbit" style={{ width: "100%", padding: "9px 12px", border: "1px solid #e8eaed", borderRadius: "8px", fontSize: "13.5px", outline: "none" }} />
                </div>
                <div>
                  <label style={{ fontSize: "12px", fontWeight: 600, color: "#374151", display: "block", marginBottom: "5px" }}>ISBN</label>
                  <input name="isbn" value={formData.isbn} onChange={handleInputChange} type="text" placeholder="978-xxx-xxx-xxx-x" style={{ width: "100%", padding: "9px 12px", border: "1px solid #e8eaed", borderRadius: "8px", fontSize: "13.5px", outline: "none" }} />
                </div>
                <div>
                  <label style={{ fontSize: "12px", fontWeight: 600, color: "#374151", display: "block", marginBottom: "5px" }}>Tahun Terbit</label>
                  <input name="tahun" value={formData.tahun} onChange={handleInputChange} type="number" placeholder="2024" min="1900" max={maxYear} style={{ width: "100%", padding: "9px 12px", border: "1px solid #e8eaed", borderRadius: "8px", fontSize: "13.5px", outline: "none" }} />
                </div>
                <div>
                  <label style={{ fontSize: "12px", fontWeight: 600, color: "#374151", display: "block", marginBottom: "5px" }}>Kategori <span style={{ color: "#ef4444" }}>*</span></label>
                  <div style={{ position: "relative" }}>
                    <select name="kategori" value={formData.kategori} onChange={handleInputChange} style={{ width: "100%", padding: "9px 12px", border: "1px solid #e8eaed", borderRadius: "8px", fontSize: "13.5px", outline: "none", cursor: "pointer", appearance: "none", WebkitAppearance: "none", MozAppearance: "none" }}>
                      <option value="">Pilih kategori...</option>
                      <option>Novel</option>
                      <option>Komik</option>
                      <option>Cerpen</option>
                      <option>Majalah</option>
                      <option>Ensiklopedia</option>
                      <option>Kamus</option>
                      <option>Biografi</option>
                      <option>Referensi</option>
                    </select>
                    <svg style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} width="10" height="6" viewBox="0 0 10 6" fill="none"><path d="M1 1L5 5L9 1" stroke="#6b7280" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Genre */}
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", marginBottom: "16px" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "32px", height: "32px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", background: "#f5f3ff", color: "#7c3aed" }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 7h10M7 12h10M7 17h6"/><rect x="2" y="2" width="20" height="20" rx="3"/></svg>
              </div>
              <div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Genre</div>
                <div style={{ fontSize: "12px", color: "#8b92a5" }}>Pilih satu atau lebih genre</div>
              </div>
            </div>
            <div style={{ padding: "20px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {genres.map(genre => (
                  <div key={genre} onClick={() => toggleGenre(genre)} style={{ padding: "5px 12px", border: "1px solid #e8eaed", borderRadius: "20px", fontSize: "12px", fontWeight: 500, cursor: "pointer", background: selectedGenres.includes(genre) ? "#eff6ff" : "#fff", color: selectedGenres.includes(genre) ? "#2563eb" : "#6b7280", borderColor: selectedGenres.includes(genre) ? "#bfdbfe" : "#e8eaed" }}>
                    {genre}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Stok */}
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", marginBottom: "16px" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "32px", height: "32px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", background: "#f0fdf4", color: "#16a34a" }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
              </div>
              <div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Stok & Ketersediaan</div>
                <div style={{ fontSize: "12px", color: "#8b92a5" }}>Jumlah stok buku</div>
              </div>
            </div>
            <div style={{ padding: "20px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                <div style={{ gridColumn: "span 2" }}>
                  <label style={{ fontSize: "12px", fontWeight: 600, color: "#374151", display: "block", marginBottom: "5px" }}>Jumlah Stok <span style={{ color: "#ef4444" }}>*</span></label>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <button onClick={() => setFormData({...formData, stok: Math.max(1, formData.stok - 1)})} style={{ width: "32px", height: "32px", border: "1px solid #e8eaed", borderRadius: "7px", background: "#fff", cursor: "pointer", fontSize: "18px", color: "#374151", display: "flex", alignItems: "center", justifyContent: "center" }}>−</button>
                    <input name="stok" value={formData.stok} onChange={handleInputChange} type="number" min="1" style={{ width: "70px", textAlign: "center", padding: "7px 10px", border: "1px solid #e8eaed", borderRadius: "7px", fontSize: "15px", fontWeight: 600, outline: "none" }} />
                    <button onClick={() => setFormData({...formData, stok: parseInt(formData.stok) + 1})} style={{ width: "32px", height: "32px", border: "1px solid #e8eaed", borderRadius: "7px", background: "#fff", cursor: "pointer", fontSize: "18px", color: "#374151", display: "flex", alignItems: "center", justifyContent: "center" }}>+</button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Deskripsi */}
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "32px", height: "32px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", background: "#fffbeb", color: "#d97706" }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="17" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="17" y1="18" x2="3" y2="18"/></svg>
              </div>
              <div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Deskripsi</div>
                <div style={{ fontSize: "12px", color: "#8b92a5" }}>Sinopsis atau ringkasan</div>
              </div>
            </div>
            <div style={{ padding: "20px" }}>
              <textarea name="deskripsi" value={formData.deskripsi} onChange={handleInputChange} placeholder="Tulis ringkasan atau sinopsis buku..." style={{ width: "100%", padding: "9px 12px", border: "1px solid #e8eaed", borderRadius: "8px", fontSize: "13.5px", outline: "none", resize: "vertical", minHeight: "120px" }}></textarea>
            </div>
          </div>
        </div>

        <div>
          {/* Cover */}
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", marginBottom: "16px" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "32px", height: "32px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", background: "#eff6ff", color: "#2563eb" }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              </div>
              <div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Cover Buku</div>
              </div>
            </div>
            <div style={{ padding: "20px" }}>
              <div onClick={() => document.getElementById("coverInput").click()} style={{ border: "2px dashed #e8eaed", borderRadius: "10px", padding: "24px 16px", textAlign: "center", cursor: "pointer", background: "#fafbfc" }}>
                <div style={{ width: "80px", height: "110px", borderRadius: "6px", margin: "0 auto 12px", display: "flex", alignItems: "center", justifyContent: "center", background: coverPreview ? "none" : "linear-gradient(135deg, #3b82f6, #1d4ed8)", color: "white" }}>
                  {coverPreview ? <img src={coverPreview} style={{ width: "80px", height: "110px", objectFit: "cover", borderRadius: "6px" }} alt="Cover" /> : <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>}
                </div>
                <div style={{ fontSize: "13px", fontWeight: 500, color: "#374151", marginBottom: "4px" }}>Upload Cover Buku</div>
                <div style={{ fontSize: "11.5px", color: "#8b92a5" }}>JPG, PNG — maks. 2MB</div>
                <input type="file" id="coverInput" accept="image/*" style={{ display: "none" }} onChange={handleCoverUpload} />
              </div>
            </div>
          </div>

          {/* Preview PDF */}
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px", marginBottom: "16px" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "32px", height: "32px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", background: "#fef2f2", color: "#dc2626" }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
              </div>
              <div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Preview PDF</div>
              </div>
            </div>
            <div style={{ padding: "20px" }}>
              {existingPdf && !pdfFile ? (
                <div style={{ marginBottom: "12px" }}>
                  <iframe src={existingPdf} style={{ width: "100%", height: "200px", border: "1px solid #e8eaed", borderRadius: "8px" }}></iframe>
                  <button onClick={() => document.getElementById("pdfInput").click()} style={{ width: "100%", marginTop: "8px", padding: "8px", background: "#dc2626", color: "white", border: "none", borderRadius: "6px", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}>
                    Ganti PDF
                  </button>
                </div>
              ) : (
                <div onClick={() => pdfPreviewUrl ? window.open(pdfPreviewUrl, '_blank') : document.getElementById("pdfInput").click()} style={{ border: "2px dashed #e8eaed", borderRadius: "10px", padding: "20px 16px", textAlign: "center", cursor: "pointer", background: "#fafbfc" }}>
                  <div style={{ width: "48px", height: "48px", borderRadius: "50%", margin: "0 auto 10px", display: "flex", alignItems: "center", justifyContent: "center", background: pdfFile ? "#dcfce7" : "#fee2e2", color: pdfFile ? "#16a34a" : "#dc2626" }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                  </div>
                  <div style={{ fontSize: "13px", fontWeight: 500, color: "#374151", marginBottom: "4px" }}>{pdfFile ? pdfFile.name : "Upload Preview PDF"}</div>
                  <div style={{ fontSize: "11.5px", color: "#8b92a5" }}>{pdfFile ? "Klik untuk preview" : "PDF — maks. 10MB"}</div>
                </div>
              )}
              <input type="file" id="pdfInput" accept="application/pdf" style={{ display: "none" }} onChange={handlePdfUpload} />
              <div style={{ marginTop: "12px" }}>
                <label style={{ fontSize: "12px", fontWeight: 600, color: "#374151", display: "block", marginBottom: "5px" }}>Jumlah Halaman</label>
                <input name="jumlah_halaman" value={formData.jumlah_halaman} onChange={handleInputChange} type="number" placeholder="0" min="0" style={{ width: "100%", padding: "9px 12px", border: "1px solid #e8eaed", borderRadius: "8px", fontSize: "13.5px", outline: "none" }} />
              </div>
            </div>
          </div>

          {/* Preview Data */}
          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: "12px" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "32px", height: "32px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", background: "#eff6ff", color: "#2563eb" }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </div>
              <div>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23" }}>Preview Data</div>
              </div>
            </div>
            <div style={{ padding: "16px 20px" }}>
              {[
                { label: "Judul", value: formData.judul || "-", color: formData.judul ? "#1a1d23" : "#b0b7c3" },
                { label: "Pengarang", value: formData.pengarang || "-", color: formData.pengarang ? "#1a1d23" : "#b0b7c3" },
                { label: "Penerbit", value: formData.penerbit || "-", color: formData.penerbit ? "#1a1d23" : "#b0b7c3" },
                { label: "ISBN", value: formData.isbn || "-", color: formData.isbn ? "#1a1d23" : "#b0b7c3" },
                { label: "Tahun", value: formData.tahun || "-", color: formData.tahun ? "#1a1d23" : "#b0b7c3" },
                { label: "Kategori", value: formData.kategori || "-", color: formData.kategori ? "#1a1d23" : "#b0b7c3" },
                { label: "Genre", value: selectedGenres.length ? selectedGenres.join(", ") : "-", color: selectedGenres.length ? "#1a1d23" : "#b0b7c3" },
                { label: "Stok", value: `${formData.stok} buku`, color: "#1a1d23" }
              ].map((item, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: i < 7 ? "1px solid #f9fafb" : "none", fontSize: "12.5px" }}>
                  <span style={{ color: "#8b92a5" }}>{item.label}</span>
                  <span style={{ color: item.color, fontWeight: 500, textAlign: "right", maxWidth: "160px" }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
