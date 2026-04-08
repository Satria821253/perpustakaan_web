import { useState, useEffect } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import { Avatar, Chip } from "../components/common";
import { useKembaliOffline } from "../hooks/useKembaliOffline";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faCheck, faSearch, faBook } from '@fortawesome/free-solid-svg-icons';

// Add keyframes for spin animation
const style = document.createElement('style');
style.textContent = `
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;
document.head.appendChild(style);

const AVATAR_COLORS = ["#3b82f6","#10b981","#8b5cf6","#ec4899","#f59e0b","#06b6d4","#ef4444","#16a34a"];
const avatarColor = (name) => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
const initials = (name) => name.split(" ").slice(0,2).map(w=>w[0]).join("").toUpperCase();

function StepIndicator({ step, steps }) {
  return (
    <div style={{ display:"flex", alignItems:"center", marginBottom:32 }}>
      {steps.map((s, i) => {
        const done = step > s.n;
        const current = step === s.n;
        return (
          <div key={s.n} style={{ display:"flex", alignItems:"center", flex: i < steps.length-1 ? 1 : 0 }}>
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:6, flexShrink:0 }}>
              <div style={{ width:36, height:36, borderRadius:"50%", background: done ? "#16a34a" : current ? "#2563eb" : "#f3f4f6", border: current ? "3px solid #bfdbfe" : "3px solid transparent", display:"flex", alignItems:"center", justifyContent:"center", boxShadow: current ? "0 0 0 3px #eff6ff" : "none" }}>
                {done ? <FontAwesomeIcon icon={faCheck} style={{ fontSize:14, color:"white" }} /> : <span style={{ fontSize:14, fontWeight:700, color: current ? "white" : "#b0b7c3" }}>{s.n}</span>}
              </div>
              <span style={{ fontSize:12, fontWeight: current ? 600 : 400, color: done||current ? "#1a1d23" : "#b0b7c3", whiteSpace:"nowrap" }}>{s.label}</span>
            </div>
            {i < steps.length-1 && <div style={{ flex:1, height:2, background: done ? "#16a34a" : "#e8eaed", margin:"0 8px", marginBottom:20 }} />}
          </div>
        );
      })}
    </div>
  );
}

export default function KembaliOffline() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedBorrowing, setSelectedBorrowing] = useState(null);
  const [kondisiBuku, setKondisiBuku] = useState("baik");
  const [search, setSearch] = useState("");
  const { borrowings, loading, success, denda, handleReturn, reset: resetHook } = useKembaliOffline();

  const filteredBorrowings = borrowings.filter(b => {
    const s = search.toLowerCase();
    return b.user_nama.toLowerCase().includes(s) || b.book_judul.toLowerCase().includes(s) || b.nomor_anggota.toLowerCase().includes(s);
  });

  const handleReturnClick = () => handleReturn(selectedBorrowing.id, kondisiBuku);

  const reset = () => { resetHook(); setStep(1); setSelectedBorrowing(null); setKondisiBuku("baik"); setSearch(""); };

  if (success) return (
    <DashboardLayout title="Pengembalian Offline">
      <div style={{ padding:"24px 28px", display:"flex", alignItems:"center", justifyContent:"center", minHeight:"60vh" }}>
        <div style={{ textAlign:"center", maxWidth:420 }}>
          <div style={{ width:72, height:72, borderRadius:"50%", background:"#f0fdf4", border:"2px solid #bbf7d0", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 20px" }}>
            <FontAwesomeIcon icon={faCheck} style={{ fontSize:32, color:"#16a34a" }} />
          </div>
          <h2 style={{ fontSize:22, fontWeight:700, color:"#1a1d23", marginBottom:8 }}>Pengembalian Berhasil!</h2>
          <p style={{ fontSize:14, color:"#8b92a5", marginBottom:6 }}>
            <strong style={{ color:"#1a1d23" }}>{selectedBorrowing?.book_judul}</strong> telah dikembalikan
          </p>
          {denda > 0 && (
            <div style={{ padding:"12px 16px", background:"#fff1f2", border:"1px solid #fecdd3", borderRadius:8, marginBottom:16 }}>
              <div style={{ fontSize:13, fontWeight:600, color:"#ef4444" }}>Denda Keterlambatan: Rp {denda.toLocaleString('id')}</div>
            </div>
          )}
          <div style={{ display:"flex", gap:10, justifyContent:"center" }}>
            <button onClick={() => window.location.reload()} style={{ padding:"10px 24px", borderRadius:9, background:"#2563eb", color:"white", border:"none", fontSize:14, fontWeight:600, cursor:"pointer" }}>
              + Kembalikan Lagi
            </button>
            <button onClick={() => navigate("/dashboard/petugas")} style={{ padding:"10px 20px", borderRadius:9, background:"#fff", color:"#6b7280", border:"1px solid #e8eaed", fontSize:14, cursor:"pointer" }}>
              Dashboard
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout title="Pengembalian Offline">
      <div style={{ padding:"24px 28px" }}>
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:28 }}>
          {step > 1 && (
            <button onClick={() => setStep(s => s-1)} style={{ width:32, height:32, borderRadius:8, border:"1px solid #e8eaed", background:"#fff", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
              <FontAwesomeIcon icon={faArrowLeft} style={{ fontSize:14, color:"#6b7280" }} />
            </button>
          )}
          <div>
            <h2 style={{ fontSize:20, fontWeight:600, color:"#1a1d23", margin:0 }}>Pengembalian Offline</h2>
            <p style={{ fontSize:13, color:"#8b92a5", marginTop:2, marginBottom:0 }}>Proses pengembalian buku di perpustakaan</p>
          </div>
        </div>

        <StepIndicator step={step} steps={[
          { n:1, label:"Pilih Peminjaman" },
          { n:2, label:"Cek Kondisi" },
          { n:3, label:"Konfirmasi" },
        ]} />

        {step === 1 && (
          <div>
            <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e8eaed", padding:"20px 24px", marginBottom:16 }}>
              <h3 style={{ fontSize:16, fontWeight:600, color:"#1a1d23", margin:"0 0 4px 0" }}>Cari Peminjaman</h3>
              <p style={{ fontSize:13, color:"#8b92a5", margin:"0 0 16px 0" }}>Ketik nama anggota atau judul buku</p>
              <div style={{ position:"relative" }}>
                <FontAwesomeIcon icon={faSearch} style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)", fontSize:16, color:"#b0b7c3" }} />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama, judul buku..." style={{ width:"100%", padding:"11px 14px 11px 42px", border:"1px solid #e8eaed", borderRadius:9, fontSize:13.5, boxSizing:"border-box", outline:"none" }} />
              </div>
            </div>
            <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e8eaed", minHeight:400 }}>
              {filteredBorrowings.length === 0 ? (
                <div style={{ padding:60, textAlign:"center" }}>
                  <FontAwesomeIcon icon={faBook} style={{ fontSize:48, color:"#b0b7c3", marginBottom:16 }} />
                  <p style={{ fontSize:14, fontWeight:500, color:"#6b7280", margin:0 }}>Tidak ada peminjaman aktif</p>
                </div>
              ) : (
                filteredBorrowings.map((b, i) => (
                  <div key={b.id} onClick={() => { setSelectedBorrowing(b); setStep(2); }} style={{ padding:"18px 24px", borderBottom: i < filteredBorrowings.length-1 ? "1px solid #f3f4f6" : "none", display:"flex", alignItems:"center", gap:14, cursor:"pointer", background: selectedBorrowing?.id === b.id ? "#eff6ff" : "transparent", transition:"all 0.15s" }} onMouseEnter={(e) => e.currentTarget.style.background = "#f9fafb"} onMouseLeave={(e) => e.currentTarget.style.background = selectedBorrowing?.id === b.id ? "#eff6ff" : "transparent"}>
                    <Avatar name={b.user_nama} photo={b.photo_profile} size={48} />
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:15, fontWeight:600, color:"#1a1d23", marginBottom:4 }}>{b.user_nama}</div>
                      <div style={{ fontSize:13, color:"#6b7280", marginBottom:6 }}>{b.book_judul}</div>
                      <div style={{ display:"flex", gap:6 }}>
                        <Chip color="blue">{b.nomor_anggota}</Chip>
                        <Chip color={b.hari_tersisa <= 0 ? "red" : b.hari_tersisa <= 3 ? "amber" : "green"}>
                          {b.hari_tersisa <= 0 ? `Terlambat ${Math.abs(b.hari_tersisa)} hari` : `${b.hari_tersisa} hari lagi`}
                        </Chip>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {step === 2 && selectedBorrowing && (
          <div>
            <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e8eaed", padding:"24px 28px" }}>
              <h3 style={{ fontSize:18, fontWeight:600, color:"#1a1d23", marginBottom:20 }}>Cek Kondisi Buku</h3>
              <div style={{ padding:16, background:"#f9fafb", borderRadius:9, marginBottom:20 }}>
                <div style={{ fontSize:13, fontWeight:600, color:"#1a1d23", marginBottom:8 }}>{selectedBorrowing.book_judul}</div>
                <div style={{ fontSize:12, color:"#8b92a5", marginBottom:4 }}>Dipinjam oleh: {selectedBorrowing.user_nama}</div>
                <div style={{ fontSize:12, color:"#8b92a5" }}>Tanggal Pinjam: {selectedBorrowing.tanggal_pinjam_formatted || new Date(selectedBorrowing.tanggal_pinjam).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</div>
              </div>
              <label style={{ display:"block", fontSize:12, fontWeight:500, color:"#6b7280", marginBottom:8 }}>KONDISI BUKU</label>
              <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:24, maxWidth:500 }}>
                {[{v:"baik",l:"Baik",c:"#16a34a"},{v:"rusak_ringan",l:"Rusak Ringan",c:"#d97706"},{v:"rusak_berat",l:"Rusak Berat",c:"#ef4444"}].map(k => (
                  <button key={k.v} onClick={() => setKondisiBuku(k.v)} style={{ width:"100%", padding:"14px", borderRadius:9, border: kondisiBuku === k.v ? `2px solid ${k.c}` : "1px solid #e8eaed", background: kondisiBuku === k.v ? `${k.c}15` : "#fff", color: kondisiBuku === k.v ? k.c : "#6b7280", fontSize:14, fontWeight:600, cursor:"pointer", transition:"all 0.2s" }}>
                    {kondisiBuku === k.v && "✓ "}{k.l}
                  </button>
                ))}
              </div>
              <button onClick={() => setStep(3)} disabled={!kondisiBuku} style={{ maxWidth:500, width:"100%", padding:"14px", borderRadius:9, background: kondisiBuku ? "#2563eb" : "#9ca3af", color:"white", border:"none", fontSize:14, fontWeight:600, cursor: kondisiBuku ? "pointer" : "not-allowed" }}>
                Lanjut ke Konfirmasi →
              </button>
            </div>
          </div>
        )}

        {step === 3 && selectedBorrowing && (
          <div>
            <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e8eaed", padding:"24px 28px" }}>
              <h3 style={{ fontSize:18, fontWeight:600, color:"#1a1d23", marginBottom:20 }}>Konfirmasi Pengembalian</h3>
              <div style={{ padding:16, background:"#f9fafb", borderRadius:9, marginBottom:16 }}>
                <div style={{ fontSize:13, fontWeight:600, color:"#1a1d23" }}>{selectedBorrowing.book_judul}</div>
                <div style={{ fontSize:12, color:"#8b92a5", marginTop:4 }}>Peminjam: {selectedBorrowing.user_nama}</div>
                <div style={{ fontSize:12, color:"#8b92a5" }}>Tanggal Pinjam: {selectedBorrowing.tanggal_pinjam_formatted || new Date(selectedBorrowing.tanggal_pinjam).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</div>
                <div style={{ fontSize:12, color:"#8b92a5" }}>Kondisi: <span style={{ fontWeight:600, color: kondisiBuku === "baik" ? "#16a34a" : "#ef4444" }}>{kondisiBuku === "baik" ? "Baik" : kondisiBuku === "rusak_ringan" ? "Rusak Ringan" : "Rusak Berat"}</span></div>
              </div>
              {selectedBorrowing.hari_tersisa < 0 && (
                <div style={{ padding:"12px 16px", background:"#fff1f2", border:"1px solid #fecdd3", borderRadius:8, marginBottom:16 }}>
                  <div style={{ fontSize:13, fontWeight:600, color:"#ef4444" }}>⚠️ Terlambat {Math.abs(selectedBorrowing.hari_tersisa)} hari</div>
                  <div style={{ fontSize:12, color:"#8b92a5", marginTop:4 }}>Denda akan dihitung otomatis</div>
                </div>
              )}
              <div style={{ display:"flex", gap:10 }}>
                <button onClick={() => setStep(2)} style={{ flex:1, padding:"12px", borderRadius:9, background:"#fff", border:"1px solid #e8eaed", color:"#6b7280", fontSize:14, cursor:"pointer" }}>Kembali</button>
                <button onClick={handleReturnClick} disabled={loading} style={{ flex:1, padding:"12px", borderRadius:9, background: loading ? "#9ca3af" : "#16a34a", color:"white", border:"none", fontSize:14, fontWeight:600, cursor: loading ? "not-allowed" : "pointer" }}>
                  {loading ? "Memproses..." : "✓ Konfirmasi"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
