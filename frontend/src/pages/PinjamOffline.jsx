import { useState, useEffect } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import { booksAPI, membersAPI, borrowingsAPI } from "../services/api";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faCheck, faSearch, faUsers, faBook, faChevronRight, faEnvelope, faPhone } from '@fortawesome/free-solid-svg-icons';

const AVATAR_COLORS = ["#3b82f6","#10b981","#8b5cf6","#ec4899","#f59e0b","#06b6d4","#ef4444","#16a34a"];
const avatarColor = (name) => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
const initials = (name) => name.split(" ").slice(0,2).map(w=>w[0]).join("").toUpperCase();

function Avatar({ name, photo, size = 30 }) {
  if (photo) {
    return (
      <img 
        src={`http://localhost:5000${photo}`} 
        alt={name}
        style={{
          width: size, 
          height: size, 
          borderRadius: "50%",
          objectFit: "cover",
          flexShrink: 0
        }}
      />
    );
  }
  
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: avatarColor(name),
      display:"flex", alignItems:"center", justifyContent:"center",
      color:"white", fontWeight:700, fontSize: size * 0.38,
      flexShrink: 0
    }}>
      {initials(name)}
    </div>
  );
}

function Chip({ children, color }) {
  const map = {
    blue:   { bg:"#eff6ff",  text:"#2563eb" },
    green:  { bg:"#f0fdf4",  text:"#16a34a" },
    red:    { bg:"#fff1f2",  text:"#ef4444" },
    amber:  { bg:"#fffbeb",  text:"#d97706" },
    gray:   { bg:"#f3f4f6",  text:"#6b7280" },
  };
  const s = map[color] || map.gray;
  return (
    <span style={{
      display:"inline-flex", alignItems:"center", gap:4,
      padding:"3px 9px", borderRadius:6,
      fontSize:11.5, fontWeight:500,
      background: s.bg, color: s.text, whiteSpace:"nowrap"
    }}>
      {children}
    </span>
  );
}

function StepIndicator({ step, steps }) {
  return (
    <div style={{ display:"flex", alignItems:"center", marginBottom:32 }}>
      {steps.map((s, i) => {
        const done = step > s.n;
        const current = step === s.n;
        return (
          <div key={s.n} style={{ display:"flex", alignItems:"center", flex: i < steps.length-1 ? 1 : 0 }}>
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:6, flexShrink:0 }}>
              <div style={{
                width:36, height:36, borderRadius:"50%",
                background: done ? "#16a34a" : current ? "#2563eb" : "#f3f4f6",
                border: current ? "3px solid #bfdbfe" : "3px solid transparent",
                display:"flex", alignItems:"center", justifyContent:"center",
                boxShadow: current ? "0 0 0 3px #eff6ff" : "none",
                transition:"all 0.2s"
              }}>
                {done
                  ? <FontAwesomeIcon icon={faCheck} style={{ fontSize:14, color:"white" }} />
                  : <span style={{ fontSize:14, fontWeight:700, color: current ? "white" : "#b0b7c3" }}>{s.n}</span>
                }
              </div>
              <span style={{ fontSize:12, fontWeight: current ? 600 : 400, color: done||current ? "#1a1d23" : "#b0b7c3", whiteSpace:"nowrap" }}>{s.label}</span>
            </div>
            {i < steps.length-1 && (
              <div style={{ flex:1, height:2, background: done ? "#16a34a" : "#e8eaed", margin:"0 8px", marginBottom:20, transition:"background 0.3s" }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function PinjamOffline() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [anggota, setAnggota] = useState(null);
  const [buku, setBuku] = useState(null);
  const [books, setBooks] = useState([]);
  const [searchAnggota, setSearchAnggota] = useState("");
  const [searchBuku, setSearchBuku] = useState("");
  const [selectedAnggota, setSelectedAnggota] = useState(null);
  const [selectedBuku, setSelectedBuku] = useState(null);
  const [durasi, setDurasi] = useState(14);
  const [success, setSuccess] = useState(false);
  const [hoverItem, setHoverItem] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBooks();
    fetchRecentMembers();
  }, []);

  useEffect(() => {
    if (searchAnggota.length >= 2) {
      searchMembers();
    } else if (searchAnggota.length === 0) {
      fetchRecentMembers();
    }
  }, [searchAnggota]);

  const fetchRecentMembers = async () => {
    try {
      setLoading(true);
      const data = await membersAPI.search(''); // Empty query returns recent members
      setMembers(data.members || data || []);
    } catch (err) {
      console.error('Error fetching recent members:', err);
      setMembers([]);
    } finally {
      setLoading(false);
    }
  };

  const searchMembers = async () => {
    try {
      setLoading(true);
      console.log('Searching members with query:', searchAnggota);
      const data = await membersAPI.search(searchAnggota);
      console.log('Members API response:', data);
      setMembers(data.members || data || []);
      console.log('Members state updated:', data.members || data || []);
    } catch (err) {
      console.error('Error searching members:', err);
      setMembers([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchBooks = async () => {
    try {
      const response = await booksAPI.getAll();
      console.log("Books from API:", response);
      console.log("First book cover:", response.books?.[0]?.cover_image);
      setBooks(Array.isArray(response.books) ? response.books : []);
    } catch (error) {
      console.error("Error fetching books:", error);
      setBooks([]);
    }
  };

  const filteredAnggota = members.map(m => ({
    id: m.nomor_anggota,
    nama: m.nama,
    email: m.email,
    aktif: m.buku_dipinjam || 0,
    maxPinjam: 3,
    telp: m.no_telepon,
    user_id: m.id,
    status: m.status,
    photo_profile: m.photo_profile
  }));
  
  const filteredBuku = books.filter(b => {
    const search = searchBuku.toLowerCase();
    const judul = (b.judul || "").toLowerCase();
    const pengarang = (b.pengarang || "").toLowerCase();
    console.log("Filtering:", { search, judul, pengarang, match: judul.includes(search) || pengarang.includes(search) });
    return judul.includes(search) || pengarang.includes(search);
  });

  const tglPinjam = "24 Feb 2026";
  const tglKembali = durasi === 7 ? "3 Mar 2026" : durasi === 14 ? "10 Mar 2026" : "24 Mar 2026";

  const handleBorrow = async () => {
    try {
      setLoading(true);
      setError(null);
      await borrowingsAPI.borrowOffline(anggota.user_id, buku.id);
      setSuccess(true);
    } catch (err) {
      setError(err.message);
      alert(`Gagal memproses peminjaman: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep(1); setAnggota(null); setBuku(null);
    setSelectedAnggota(null); setSelectedBuku(null);
    setSearchAnggota(""); setSearchBuku("");
    setDurasi(14); setSuccess(false);
  };

  if (success) return (
    <DashboardLayout title="Peminjaman Offline">
      <div style={{ padding:"24px 28px", display:"flex", alignItems:"center", justifyContent:"center", minHeight:"60vh" }}>
        <div style={{ textAlign:"center", maxWidth:420 }}>
          <div style={{ width:72, height:72, borderRadius:"50%", background:"#f0fdf4", border:"2px solid #bbf7d0", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 20px" }}>
            <FontAwesomeIcon icon={faCheck} style={{ fontSize:32, color:"#16a34a" }} />
          </div>
          <h2 style={{ fontSize:22, fontWeight:700, color:"#1a1d23", marginBottom:8 }}>Peminjaman Berhasil!</h2>
          <p style={{ fontSize:14, color:"#8b92a5", marginBottom:6 }}>
            <strong style={{ color:"#1a1d23" }}>{buku?.judul}</strong> berhasil dipinjamkan kepada
          </p>
          <p style={{ fontSize:14, color:"#8b92a5", marginBottom:24 }}>
            <strong style={{ color:"#1a1d23" }}>{anggota?.nama}</strong> · Kembali <strong style={{ color:"#2563eb" }}>{tglKembali}</strong>
          </p>
          <div style={{ display:"flex", gap:10, justifyContent:"center" }}>
            <button onClick={reset} style={{ padding:"10px 24px", borderRadius:9, background:"#2563eb", color:"white", border:"none", fontSize:14, fontWeight:600, cursor:"pointer", fontFamily:"inherit" }}>
              + Pinjam Buku Lain
            </button>
            <button onClick={() => navigate("/dashboard/petugas")} style={{ padding:"10px 20px", borderRadius:9, background:"#fff", color:"#6b7280", border:"1px solid #e8eaed", fontSize:14, cursor:"pointer", fontFamily:"inherit" }}>
              Kembali ke Dashboard
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout title="Peminjaman Offline">
      <div style={{ padding:"24px 28px" }}>
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:28 }}>
          {step > 1 && (
            <button
              onClick={() => setStep(s => s-1)}
              style={{ width:32, height:32, borderRadius:8, border:"1px solid #e8eaed", background:"#fff", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:"#6b7280" }}
            >
              <FontAwesomeIcon icon={faArrowLeft} style={{ fontSize:"14px" }} />
            </button>
          )}
          <div>
            <h2 style={{ fontSize:20, fontWeight:600, color:"#1a1d23", margin:0 }}>Peminjaman Offline</h2>
            <p style={{ fontSize:13, color:"#8b92a5", marginTop:2, marginBottom:0 }}>
              Proses peminjaman buku langsung di perpustakaan.
            </p>
          </div>
        </div>

        <StepIndicator step={step} steps={[
          { n:1, label:"Pilih Anggota" },
          { n:2, label:"Pilih Buku" },
          { n:3, label:"Konfirmasi" },
        ]} />

        {step === 1 && (
          <div style={{ display:"grid", gridTemplateColumns:"1fr 340px", gap:20 }}>
            <div>
              <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e8eaed", padding:"20px 24px", marginBottom:16 }}>
                <h3 style={{ fontSize:16, fontWeight:600, color:"#1a1d23", margin:"0 0 4px 0" }}>Cari Anggota</h3>
                <p style={{ fontSize:13, color:"#8b92a5", margin:"0 0 16px 0" }}>Ketik nama atau ID kartu anggota</p>
                <div style={{ position:"relative" }}>
                  <FontAwesomeIcon icon={faSearch} style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)", fontSize:16, color:"#b0b7c3" }} />
                  <input value={searchAnggota} onChange={(e) => setSearchAnggota(e.target.value)} placeholder="Cari nama, ID anggota..." style={{ width:"100%", padding:"11px 14px 11px 42px", border:"1px solid #e8eaed", borderRadius:9, fontSize:13.5, fontFamily:"inherit", boxSizing:"border-box", outline:"none" }} />
                </div>
              </div>
              <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e8eaed", minHeight:400 }}>
                {filteredAnggota.length === 0 && !loading ? (
                  <div style={{ padding:60, textAlign:"center" }}>
                    <div style={{ width:56, height:56, borderRadius:"50%", background:"#f9fafb", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 16px" }}>
                      <FontAwesomeIcon icon={faUsers} style={{ fontSize:24, color:"#b0b7c3" }} />
                    </div>
                    <p style={{ fontSize:14, fontWeight:500, color:"#6b7280", margin:0 }}>Tidak ada anggota ditemukan</p>
                    <p style={{ fontSize:13, color:"#b0b7c3", margin:"4px 0 0 0" }}>Coba kata kunci lain</p>
                  </div>
                ) : (
                  <div>
                    {filteredAnggota.map((a, i) => {
                      const isFull = a.aktif >= a.maxPinjam;
                      const isSelected = selectedAnggota?.id === a.id;
                      const isHover = hoverItem === a.id;
                      return (
                        <div key={a.id} onClick={() => !isFull && setSelectedAnggota(a)} onMouseEnter={() => setHoverItem(a.id)} onMouseLeave={() => setHoverItem(null)} style={{ padding:"18px 24px", borderBottom: i < filteredAnggota.length-1 ? "1px solid #f3f4f6" : "none", display:"flex", alignItems:"center", gap:14, cursor: isFull ? "not-allowed" : "pointer", background: isSelected ? "#eff6ff" : isHover && !isFull ? "#f9fafb" : "transparent", opacity: isFull ? 0.5 : 1, transition:"all 0.15s", borderLeft: isSelected ? "3px solid #2563eb" : "3px solid transparent" }}>
                          <Avatar name={a.nama} photo={a.photo_profile} size={48} />
                          <div style={{ flex:1 }}>
                            <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
                              <span style={{ fontSize:15, fontWeight:600, color:"#1a1d23" }}>{a.nama}</span>
                              {a.status === 'active' && <div style={{ width:6, height:6, borderRadius:"50%", background:"#16a34a" }} />}
                            </div>
                            <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
                              <Chip color="blue">{a.id}</Chip>
                              <Chip color={isFull ? "red" : a.aktif > 0 ? "amber" : "green"}>
                                {isFull ? "Kuota Penuh" : a.aktif > 0 ? `${a.aktif} Buku Aktif` : "Bisa Pinjam"}
                              </Chip>
                            </div>
                            <div style={{ fontSize:12, color:"#8b92a5", display:"flex", alignItems:"center", gap:8 }}>
                              <span><FontAwesomeIcon icon={faEnvelope} style={{ marginRight: 4 }} />{a.email}</span>
                              <span>·</span>
                              <span><FontAwesomeIcon icon={faPhone} style={{ marginRight: 4 }} />{a.telp}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
            <div>
              <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e8eaed", padding:"20px 24px", marginBottom:16 }}>
                <h3 style={{ fontSize:15, fontWeight:600, color:"#1a1d23", margin:"0 0 12px 0" }}>Anggota Dipilih</h3>
                {selectedAnggota ? (
                  <div style={{ padding:14, background:"#f9fafb", borderRadius:9, display:"flex", alignItems:"center", gap:10 }}>
                    <Avatar name={selectedAnggota.nama} photo={selectedAnggota.photo_profile} size={38} />
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, fontWeight:600, color:"#1a1d23" }}>{selectedAnggota.nama}</div>
                      <div style={{ fontSize:11.5, color:"#8b92a5" }}>{selectedAnggota.id}</div>
                    </div>
                  </div>
                ) : (
                  <div style={{ padding:"20px 14px", background:"#f9fafb", borderRadius:9, textAlign:"center" }}>
                    <p style={{ fontSize:12.5, color:"#b0b7c3", margin:0 }}>Belum ada anggota dipilih</p>
                  </div>
                )}
              </div>
              <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e8eaed", padding:"20px 24px" }}>
                <h3 style={{ fontSize:15, fontWeight:600, color:"#1a1d23", margin:"0 0 14px 0" }}>Aturan Peminjaman</h3>
                <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", fontSize:12.5 }}>
                    <span style={{ color:"#6b7280" }}>Maks. buku aktif</span>
                    <span style={{ fontWeight:600, color:"#1a1d23" }}>3 buku / anggota</span>
                  </div>
                  <div style={{ display:"flex", justifyContent:"space-between", fontSize:12.5 }}>
                    <span style={{ color:"#6b7280" }}>Durasi default</span>
                    <span style={{ fontWeight:600, color:"#1a1d23" }}>14 hari</span>
                  </div>
                  <div style={{ display:"flex", justifyContent:"space-between", fontSize:12.5 }}>
                    <span style={{ color:"#6b7280" }}>Perpanjangan</span>
                    <span style={{ fontWeight:600, color:"#1a1d23" }}>Maks. 1×</span>
                  </div>
                  <div style={{ display:"flex", justifyContent:"space-between", fontSize:12.5 }}>
                    <span style={{ color:"#6b7280" }}>Denda terlambat</span>
                    <span style={{ fontWeight:600, color:"#ef4444" }}>Rp 5.000 / hari</span>
                  </div>
                </div>
              </div>
              <div style={{ marginTop:16, padding:"12px 16px", background:"#fffbeb", border:"1px solid #fef3c7", borderRadius:9, fontSize:12, color:"#92400e" }}>
                ℹ️ Pilih 1 anggota untuk melanjutkan
              </div>
              <button onClick={() => selectedAnggota && (setAnggota(selectedAnggota), setStep(2))} disabled={!selectedAnggota} style={{ width:"100%", marginTop:12, padding:"12px", borderRadius:9, background: selectedAnggota ? "#2563eb" : "#e8eaed", color: selectedAnggota ? "white" : "#b0b7c3", border:"none", fontSize:14, fontWeight:600, cursor: selectedAnggota ? "pointer" : "not-allowed", fontFamily:"inherit", display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}>
                Lanjut — Pilih Buku
                <FontAwesomeIcon icon={faChevronRight} style={{ fontSize:14 }} />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div style={{ display:"grid", gridTemplateColumns:"1fr 340px", gap:20 }}>
            <div>
              <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e8eaed", padding:"20px 24px", marginBottom:16 }}>
                <h3 style={{ fontSize:16, fontWeight:600, color:"#1a1d23", margin:"0 0 4px 0" }}>Cari Buku</h3>
                <p style={{ fontSize:13, color:"#8b92a5", margin:"0 0 16px 0" }}>Ketik judul atau pengarang buku</p>
                <div style={{ position:"relative" }}>
                  <FontAwesomeIcon icon={faSearch} style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)", fontSize:16, color:"#b0b7c3" }} />
                  <input value={searchBuku} onChange={(e) => setSearchBuku(e.target.value)} placeholder="Cari judul, pengarang..." style={{ width:"100%", padding:"11px 14px 11px 42px", border:"1px solid #e8eaed", borderRadius:9, fontSize:13.5, fontFamily:"inherit", boxSizing:"border-box", outline:"none" }} />
                </div>
              </div>
              <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e8eaed", minHeight:400 }}>
                {filteredBuku.length === 0 && searchBuku ? (
                  <div style={{ padding:60, textAlign:"center" }}>
                    <div style={{ width:56, height:56, borderRadius:"50%", background:"#f9fafb", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 16px" }}>
                      <FontAwesomeIcon icon={faBook} style={{ fontSize:24, color:"#b0b7c3" }} />
                    </div>
                    <p style={{ fontSize:14, fontWeight:500, color:"#6b7280", margin:0 }}>Tidak ada buku ditemukan</p>
                    <p style={{ fontSize:13, color:"#b0b7c3", margin:"4px 0 0 0" }}>Coba kata kunci lain</p>
                  </div>
                ) : (
                  <div>
                    {filteredBuku.map((b, i) => {
                      const isSelected = selectedBuku?.id === b.id;
                      const isHover = hoverItem === b.id;
                      const tersedia = b.stok > 0;
                      const coverUrl = b.cover_image;
                      console.log("Book:", b.judul, "Cover:", b.cover_image);
                      return (
                        <div key={b.id} onClick={() => tersedia && setSelectedBuku(b)} onMouseEnter={() => setHoverItem(b.id)} onMouseLeave={() => setHoverItem(null)} style={{ padding:"16px 20px", borderBottom: i < filteredBuku.length-1 ? "1px solid #f3f4f6" : "none", display:"flex", alignItems:"center", gap:12, cursor: tersedia ? "pointer" : "not-allowed", background: isSelected ? "#eff6ff" : isHover && tersedia ? "#f9fafb" : "transparent", opacity: tersedia ? 1 : 0.5, transition:"all 0.15s" }}>
                          {coverUrl ? (
                            <img src={coverUrl} alt={b.judul} style={{ width:48, height:64, borderRadius:6, objectFit:"cover", flexShrink:0 }} />
                          ) : (
                            <div style={{ width:48, height:64, borderRadius:6, background:"linear-gradient(135deg, #667eea 0%, #764ba2 100%)", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", color:"white", fontSize:20, fontWeight:700 }}>📚</div>
                          )}
                          <div style={{ flex:1 }}>
                            <div style={{ fontSize:14, fontWeight:600, color:"#1a1d23", marginBottom:3 }}>{b.judul}</div>
                            <div style={{ fontSize:12, color:"#8b92a5", marginBottom:6 }}>{b.pengarang}</div>
                            <div style={{ display:"flex", gap:6, alignItems:"center" }}>
                              <Chip color="blue">{b.category_name || b.kategori}</Chip>
                              <Chip color={tersedia ? "green" : "red"}>{tersedia ? `Stok: ${b.stok}` : "Habis"}</Chip>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
            <div>
              <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e8eaed", padding:"20px 24px", marginBottom:16 }}>
                <h3 style={{ fontSize:15, fontWeight:600, color:"#1a1d23", margin:"0 0 12px 0" }}>Buku Dipilih</h3>
                {selectedBuku ? (
                  <div style={{ padding:14, background:"#f9fafb", borderRadius:9 }}>
                    <div style={{ fontSize:13, fontWeight:600, color:"#1a1d23", marginBottom:2 }}>{selectedBuku.judul}</div>
                    <div style={{ fontSize:11.5, color:"#8b92a5" }}>{selectedBuku.pengarang}</div>
                  </div>
                ) : (
                  <div style={{ padding:"20px 14px", background:"#f9fafb", borderRadius:9, textAlign:"center" }}>
                    <p style={{ fontSize:12.5, color:"#b0b7c3", margin:0 }}>Belum ada buku dipilih</p>
                  </div>
                )}
              </div>
              <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e8eaed", padding:"20px 24px" }}>
                <h3 style={{ fontSize:15, fontWeight:600, color:"#1a1d23", margin:"0 0 12px 0" }}>Peminjam</h3>
                <div style={{ padding:14, background:"#f9fafb", borderRadius:9, display:"flex", alignItems:"center", gap:10 }}>
                  <Avatar name={anggota.nama} photo={anggota.photo_profile} size={38} />
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13, fontWeight:600, color:"#1a1d23" }}>{anggota.nama}</div>
                    <div style={{ fontSize:11.5, color:"#8b92a5" }}>{anggota.id}</div>
                  </div>
                </div>
              </div>
              <div style={{ marginTop:16, padding:"12px 16px", background:"#fffbeb", border:"1px solid #fef3c7", borderRadius:9, fontSize:12, color:"#92400e" }}>
                ℹ️ Pilih 1 buku untuk melanjutkan
              </div>
              <button onClick={() => selectedBuku && (setBuku(selectedBuku), setStep(3))} disabled={!selectedBuku} style={{ width:"100%", marginTop:12, padding:"12px", borderRadius:9, background: selectedBuku ? "#2563eb" : "#e8eaed", color: selectedBuku ? "white" : "#b0b7c3", border:"none", fontSize:14, fontWeight:600, cursor: selectedBuku ? "pointer" : "not-allowed", fontFamily:"inherit", display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}>
                Lanjut — Konfirmasi
                <FontAwesomeIcon icon={faChevronRight} style={{ fontSize:14 }} />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div style={{ maxWidth:720, margin:"0 auto" }}>
            <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e8eaed", padding:"28px 32px" }}>
              <h3 style={{ fontSize:18, fontWeight:600, color:"#1a1d23", margin:"0 0 20px 0" }}>Konfirmasi Peminjaman</h3>
              <div style={{ display:"grid", gap:20 }}>
                <div>
                  <label style={{ display:"block", fontSize:12, fontWeight:500, color:"#6b7280", marginBottom:8 }}>PEMINJAM</label>
                  <div style={{ padding:16, background:"#f9fafb", borderRadius:9, display:"flex", alignItems:"center", gap:12 }}>
                    <Avatar name={anggota.nama} photo={anggota.photo_profile} size={44} />
                    <div>
                      <div style={{ fontSize:14, fontWeight:600, color:"#1a1d23" }}>{anggota.nama}</div>
                      <div style={{ fontSize:12, color:"#8b92a5" }}>{anggota.id} · {anggota.email}</div>
                    </div>
                  </div>
                </div>
                <div>
                  <label style={{ display:"block", fontSize:12, fontWeight:500, color:"#6b7280", marginBottom:8 }}>BUKU</label>
                  <div style={{ padding:16, background:"#f9fafb", borderRadius:9, display:"flex", alignItems:"center", gap:12 }}>
                    {buku.cover_image ? (
                      <img src={buku.cover_image} alt={buku.judul} style={{ width:48, height:64, borderRadius:6, objectFit:"cover", flexShrink:0 }} />
                    ) : (
                      <div style={{ width:48, height:64, borderRadius:6, background:"linear-gradient(135deg, #667eea 0%, #764ba2 100%)", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", color:"white", fontSize:20 }}>📚</div>
                    )}
                    <div>
                      <div style={{ fontSize:14, fontWeight:600, color:"#1a1d23" }}>{buku.judul}</div>
                      <div style={{ fontSize:12, color:"#8b92a5" }}>{buku.pengarang} · {buku.kategori}</div>
                    </div>
                  </div>
                </div>
                <div>
                  <label style={{ display:"block", fontSize:12, fontWeight:500, color:"#6b7280", marginBottom:8 }}>DURASI PEMINJAMAN</label>
                  <div style={{ display:"flex", gap:10 }}>
                    {[7, 14, 30].map(d => (
                      <button key={d} onClick={() => setDurasi(d)} style={{ flex:1, padding:"12px", borderRadius:9, border: durasi === d ? "2px solid #2563eb" : "1px solid #e8eaed", background: durasi === d ? "#eff6ff" : "#fff", color: durasi === d ? "#2563eb" : "#6b7280", fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"inherit" }}>
                        {d} Hari
                      </button>
                    ))}
                  </div>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, padding:16, background:"#f9fafb", borderRadius:9 }}>
                  <div>
                    <div style={{ fontSize:12, color:"#6b7280", marginBottom:4 }}>Tanggal Pinjam</div>
                    <div style={{ fontSize:14, fontWeight:600, color:"#1a1d23" }}>{tglPinjam}</div>
                  </div>
                  <div>
                    <div style={{ fontSize:12, color:"#6b7280", marginBottom:4 }}>Tanggal Kembali</div>
                    <div style={{ fontSize:14, fontWeight:600, color:"#2563eb" }}>{tglKembali}</div>
                  </div>
                </div>
              </div>
              <div style={{ marginTop:24, display:"flex", gap:10 }}>
                <button onClick={() => setStep(2)} style={{ flex:1, padding:"12px", borderRadius:9, background:"#fff", border:"1px solid #e8eaed", color:"#6b7280", fontSize:14, fontWeight:500, cursor:"pointer", fontFamily:"inherit" }}>
                  Kembali
                </button>
                <button onClick={handleBorrow} disabled={loading} style={{ flex:1, padding:"12px", borderRadius:9, background: loading ? "#9ca3af" : "#16a34a", border:"none", color:"white", fontSize:14, fontWeight:600, cursor: loading ? "not-allowed" : "pointer", fontFamily:"inherit", display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}>
                  {loading ? "Memproses..." : "✓ Konfirmasi Peminjaman"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
