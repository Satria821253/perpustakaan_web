import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck, faBook, faExclamationTriangle, faRotateLeft,
  faCalendarCheck, faCalendarXmark, faHashtag,
  faCheckCircle, faTimesCircle, faTriangleExclamation
} from "@fortawesome/free-solid-svg-icons";

/* ─── inject once ─── */
if (!document.getElementById("kb-sty")) {
  const s = document.createElement("style");
  s.id = "kb-sty";
  s.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
    .kb-root * { box-sizing: border-box; }
    .kb-root { font-family: 'Plus Jakarta Sans', sans-serif; }
    .kb-input {
      width:100%; padding:11px 14px;
      border:1.5px solid #e2e8f0; border-radius:10px;
      font-size:15px; font-family:'DM Mono',monospace; font-weight:500;
      letter-spacing:1.5px; color:#0f172a; background:#f8fafc;
      outline:none; transition:border-color .18s, box-shadow .18s, background .18s;
    }
    .kb-input:focus { border-color:#6366f1; background:#fff; box-shadow:0 0 0 3px rgba(99,102,241,.12); }
    .kb-input:disabled { opacity:.55; cursor:not-allowed; }
    .kb-input::placeholder { color:#cbd5e1; font-family:'DM Mono',monospace; font-weight:400; }

    .kb-btn { border:none; cursor:pointer; font-family:'Plus Jakarta Sans',sans-serif; font-weight:700; transition:all .18s; }
    .kb-btn:disabled { cursor:not-allowed; opacity:.55; }
    .kb-btn-indigo {
      background:linear-gradient(135deg,#6366f1,#818cf8);
      color:#fff; border-radius:10px; padding:11px 22px; font-size:14px;
      box-shadow:0 4px 14px rgba(99,102,241,.3);
    }
    .kb-btn-indigo:hover:not(:disabled) { transform:translateY(-1px); box-shadow:0 6px 18px rgba(99,102,241,.38); }
    .kb-btn-green {
      background:linear-gradient(135deg,#059669,#10b981);
      color:#fff; border-radius:10px; padding:12px; font-size:14px;
      box-shadow:0 4px 14px rgba(5,150,105,.25);
    }
    .kb-btn-green:hover:not(:disabled) { transform:translateY(-1px); box-shadow:0 6px 18px rgba(5,150,105,.35); }
    .kb-btn-ghost { background:#f1f5f9; color:#64748b; border-radius:10px; padding:12px; font-size:14px; }
    .kb-btn-ghost:hover { background:#e2e8f0; }

    .kb-cond-btn {
      flex:1; padding:10px 6px; border-radius:9px; cursor:pointer;
      font-family:'Plus Jakarta Sans',sans-serif; font-weight:600; font-size:12px;
      transition:all .18s; border:1.5px solid transparent;
    }

    @keyframes kb-in { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
    .kb-in { animation:kb-in .3s ease forwards; }

    @keyframes kb-pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
    .kb-dot-pulse { animation:kb-pulse 1.4s ease-in-out infinite; }

    .kb-stat-card { border-radius:12px; padding:14px 16px; display:flex; align-items:center; gap:12px; }
    .kb-divider { height:1px; background:#f1f5f9; margin:16px 0; }

    .kb-tag {
      display:inline-flex; align-items:center; gap:5px;
      padding:3px 10px; border-radius:6px; font-size:11.5px; font-weight:600;
    }
  `;
  document.head.appendChild(s);
}

/* ─── helpers ─── */
const COLORS = ["#6366f1","#10b981","#f59e0b","#ec4899","#06b6d4","#ef4444","#8b5cf6","#14b8a6"];
const ac = (n) => COLORS[n.charCodeAt(0) % COLORS.length];
const ini = (n) => n.split(" ").slice(0,2).map(w=>w[0]).join("").toUpperCase();

function Avatar({ name, photo, size=44 }) {
  if (photo) return <img src={`http://localhost:5000${photo}`} alt={name} style={{width:size,height:size,borderRadius:"50%",objectFit:"cover",border:"2px solid #e2e8f0"}} />;
  return (
    <div style={{width:size,height:size,borderRadius:"50%",background:`linear-gradient(135deg,${ac(name)},${ac(name)}cc)`,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:800,fontSize:size*.36,flexShrink:0,boxShadow:`0 2px 10px ${ac(name)}44`}}>
      {ini(name)}
    </div>
  );
}

const KONDISI = [
  { v:"baik",        l:"Baik",        icon:faCheckCircle,   c:"#059669", bg:"#ecfdf5", bc:"#059669" },
  { v:"rusak_ringan",l:"Rusak Ringan",icon:faTriangleExclamation, c:"#d97706", bg:"#fffbeb", bc:"#d97706" },
  { v:"rusak_berat", l:"Rusak Berat", icon:faTimesCircle,   c:"#dc2626", bg:"#fef2f2", bc:"#dc2626" },
];

function InfoRow({ icon, label, value, accent }) {
  return (
    <div style={{display:"flex",alignItems:"center",gap:10,padding:"10px 0",borderBottom:"1px solid #f1f5f9"}}>
      <div style={{width:32,height:32,borderRadius:8,background:"#f1f5f9",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
        <FontAwesomeIcon icon={icon} style={{fontSize:13,color:"#94a3b8"}} />
      </div>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:11,fontWeight:600,color:"#94a3b8",textTransform:"uppercase",letterSpacing:.5,marginBottom:1}}>{label}</div>
        <div style={{fontSize:13,fontWeight:600,color: accent || "#0f172a",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{value}</div>
      </div>
    </div>
  );
}

/* ─── LEFT PANEL (static info) ─── */
function LeftPanel() {
  const steps = [
    { n:"1", t:"Input Kode", d:"Masukkan kode pengembalian" },
    { n:"2", t:"Verifikasi",  d:"Cek data peminjaman" },
    { n:"3", t:"Cek Kondisi", d:"Pilih kondisi fisik buku" },
    { n:"4", t:"Konfirmasi",  d:"Proses pengembalian" },
  ];
  return (
    <div style={{width:280,flexShrink:0,background:"linear-gradient(160deg,#f8fafc 0%,#f1f5f9 100%)",borderRadius:16,padding:28,display:"flex",flexDirection:"column",color:"#475569",position:"relative",overflow:"hidden",border:"1px solid #e2e8f0"}}>
      {/* decorative circles */}
      <div style={{position:"absolute",top:-60,right:-60,width:200,height:200,borderRadius:"50%",background:"rgba(99,102,241,.03)"}} />
      <div style={{position:"absolute",bottom:-40,left:-40,width:160,height:160,borderRadius:"50%",background:"rgba(99,102,241,.02)"}} />

      <div style={{position:"relative",zIndex:1}}>
        <div style={{width:44,height:44,borderRadius:12,background:"#6366f1",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:16}}>
          <FontAwesomeIcon icon={faRotateLeft} style={{fontSize:20,color:"#fff"}} />
        </div>
        <div style={{fontSize:20,fontWeight:800,marginBottom:6,lineHeight:1.2,color:"#0f172a"}}>Pengembalian<br/>Online</div>
        <div style={{fontSize:12.5,color:"#64748b",marginBottom:28,lineHeight:1.5}}>Proses pengembalian buku dengan cepat menggunakan kode unik</div>

        {/* Steps */}
        <div style={{fontSize:11,fontWeight:700,color:"#94a3b8",textTransform:"uppercase",letterSpacing:1,marginBottom:14}}>Alur Proses</div>
        {steps.map((s, i) => (
          <div key={i} style={{display:"flex",gap:12,alignItems:"flex-start",paddingBottom: i < steps.length-1 ? 18 : 0,position:"relative"}}>
            {i < steps.length-1 && (
              <div style={{position:"absolute",left:13,top:26,width:1,height:"calc(100% - 12px)",background:"#e2e8f0"}} />
            )}
            <div style={{width:26,height:26,borderRadius:"50%",background:"#e0e7ff",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:800,flexShrink:0,color:"#6366f1"}}>
              {s.n}
            </div>
            <div style={{paddingTop:4}}>
              <div style={{fontSize:13,fontWeight:700,marginBottom:2,color:"#1e293b"}}>{s.t}</div>
              <div style={{fontSize:11.5,color:"#64748b",lineHeight:1.4}}>{s.d}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── MAIN ─── */
export default function KembaliOnline() {
  const [kode, setKode] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [kondisi, setKondisi] = useState("baik");

  const verify = async () => {
    if (!kode.trim()) { alert("Masukkan kode!"); return; }
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/borrowings/verify-return-code/${kode}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.message || "Kode tidak valid");
      setData(d);
    } catch (e) { alert(`Error: ${e.message}`); }
    finally { setLoading(false); }
  };

  const confirm = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/borrowings/process-return-code", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ kode_pengembalian: kode, kondisi_buku: kondisi }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.message || "Gagal");
      alert("Pengembalian berhasil diproses!");
      reset();
    } catch (e) { alert(`Error: ${e.message}`); }
    finally { setLoading(false); }
  };

  const reset = () => { setKode(""); setData(null); setKondisi("baik"); };

  const isLate = data && data.hari_tersisa < 0;
  const fmt = (d) => new Date(d).toLocaleDateString("id-ID", { day:"numeric", month:"short", year:"numeric" });
  const selectedKond = KONDISI.find(k => k.v === kondisi);

  return (
    <DashboardLayout title="Pengembalian Online">
      <div className="kb-root" style={{padding:"24px",height:"calc(100vh - 64px)",display:"flex",flexDirection:"column"}}>

        {/* Two-column layout fills remaining height */}
        <div style={{display:"flex",gap:20,flex:1,minHeight:0}}>

          {/* LEFT */}
          <LeftPanel />

          {/* RIGHT */}
          <div style={{flex:1,display:"flex",flexDirection:"column",gap:16,minWidth:0}}>

            {/* ── Step 1: Input Kode ── */}
            <div style={{background:"#fff",borderRadius:16,border:"1px solid #e2e8f0",padding:"20px 24px",boxShadow:"0 1px 4px rgba(0,0,0,.04)"}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
                <div>
                  <div style={{fontSize:14,fontWeight:700,color:"#0f172a"}}>Input Kode Pengembalian</div>
                  <div style={{fontSize:12,color:"#94a3b8",marginTop:1}}>Ketik atau scan kode dari anggota</div>
                </div>
                {data && (
                  <button className="kb-btn" onClick={reset} style={{padding:"6px 14px",borderRadius:8,background:"#f1f5f9",border:"none",color:"#64748b",fontSize:12,fontWeight:600,cursor:"pointer"}}>
                    ↺ Reset
                  </button>
                )}
              </div>
              <div style={{display:"flex",gap:10}}>
                <input
                  className="kb-input"
                  value={kode}
                  onChange={(e) => setKode(e.target.value.toUpperCase())}
                  placeholder="RTN-20240115-001"
                  disabled={!!data}
                  onKeyPress={(e) => e.key === "Enter" && verify()}
                  style={{flex:1}}
                />
                {!data && (
                  <button
                    className="kb-btn kb-btn-indigo"
                    onClick={verify}
                    disabled={loading || !kode.trim()}
                    style={{whiteSpace:"nowrap",minWidth:100}}
                  >
                    {loading ? "Checking..." : "Verifikasi →"}
                  </button>
                )}
                {data && (
                  <div style={{display:"flex",alignItems:"center",gap:6,padding:"0 14px",background:"#ecfdf5",borderRadius:10,border:"1px solid #bbf7d0"}}>
                    <FontAwesomeIcon icon={faCheck} style={{color:"#059669",fontSize:14}} />
                    <span style={{fontSize:13,fontWeight:700,color:"#059669",whiteSpace:"nowrap"}}>Terverifikasi</span>
                  </div>
                )}
              </div>
            </div>

            {/* ── Step 2+3: Data + Kondisi (when verified) ── */}
            {data && (
              <div className="kb-in" style={{flex:1,display:"flex",gap:16,minHeight:0}}>

                {/* Data peminjam */}
                <div style={{flex:1,background:"#fff",borderRadius:16,border:"1px solid #e2e8f0",padding:"20px 24px",boxShadow:"0 1px 4px rgba(0,0,0,.04)",display:"flex",flexDirection:"column",overflow:"auto"}}>
                  <div style={{fontSize:14,fontWeight:700,color:"#0f172a",marginBottom:4}}>Data Peminjaman</div>
                  <div style={{fontSize:12,color:"#94a3b8",marginBottom:16}}>Detail anggota & buku yang dikembalikan</div>

                  {/* User card */}
                  <div style={{display:"flex",alignItems:"center",gap:14,padding:"14px 16px",background:"linear-gradient(135deg,#f8fafc,#f1f5f9)",borderRadius:12,marginBottom:16,border:"1px solid #e2e8f0"}}>
                    <Avatar name={data.user_nama} photo={data.photo_profile} size={52} />
                    <div>
                      <div style={{fontSize:16,fontWeight:800,color:"#0f172a",marginBottom:4}}>{data.user_nama}</div>
                      <span className="kb-tag" style={{background:"#eff6ff",color:"#3b82f6"}}>
                        <FontAwesomeIcon icon={faHashtag} style={{fontSize:9}} />
                        {data.nomor_anggota}
                      </span>
                    </div>
                  </div>

                  {/* Info rows */}
                  <InfoRow icon={faBook}          label="Judul Buku"   value={data.book_judul} />
                  <InfoRow icon={faCalendarCheck} label="Tanggal Pinjam" value={fmt(data.tanggal_pinjam)} />
                  <InfoRow icon={faCalendarXmark} label="Jatuh Tempo"  value={fmt(data.tanggal_kembali)} accent={isLate ? "#dc2626" : undefined} />

                  {/* Late warning */}
                  {isLate && (
                    <div style={{marginTop:14,padding:"12px 14px",background:"#fef2f2",borderRadius:10,border:"1px solid #fecaca",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                      <div style={{display:"flex",alignItems:"center",gap:8}}>
                        <FontAwesomeIcon icon={faExclamationTriangle} style={{color:"#dc2626",fontSize:14}} />
                        <span style={{fontSize:13,fontWeight:700,color:"#dc2626"}}>Terlambat {Math.abs(data.hari_tersisa)} hari</span>
                      </div>
                      <span style={{fontSize:13,fontWeight:800,color:"#dc2626"}}>Rp {data.denda?.toLocaleString("id-ID") || 0}</span>
                    </div>
                  )}

                  <div style={{flex:1}} />

                  {/* Status summary */}
                  <div style={{marginTop:16,padding:"10px 14px",background: isLate ? "#fef2f2" : "#ecfdf5",borderRadius:10,border:`1px solid ${isLate ? "#fecaca" : "#bbf7d0"}`,display:"flex",alignItems:"center",gap:8}}>
                    <div className={isLate ? "" : "kb-dot-pulse"} style={{width:8,height:8,borderRadius:"50%",background: isLate ? "#dc2626" : "#059669",flexShrink:0}} />
                    <span style={{fontSize:12,fontWeight:600,color: isLate ? "#dc2626" : "#059669"}}>
                      {isLate ? `Pengembalian terlambat — denda berlaku` : `Pengembalian tepat waktu`}
                    </span>
                  </div>
                </div>

                {/* Kondisi + Konfirmasi */}
                <div style={{width:260,flexShrink:0,display:"flex",flexDirection:"column",gap:16}}>

                  {/* Kondisi card */}
                  <div style={{background:"#fff",borderRadius:16,border:"1px solid #e2e8f0",padding:"20px",boxShadow:"0 1px 4px rgba(0,0,0,.04)"}}>
                    <div style={{fontSize:14,fontWeight:700,color:"#0f172a",marginBottom:4}}>Kondisi Buku</div>
                    <div style={{fontSize:12,color:"#94a3b8",marginBottom:14}}>Pilih kondisi fisik saat dikembalikan</div>
                    <div style={{display:"flex",flexDirection:"column",gap:8}}>
                      {KONDISI.map(k => (
                        <button
                          key={k.v}
                          className="kb-cond-btn"
                          onClick={() => setKondisi(k.v)}
                          style={{
                            background: kondisi === k.v ? k.bg : "#f8fafc",
                            borderColor: kondisi === k.v ? k.bc : "#e2e8f0",
                            color: kondisi === k.v ? k.c : "#64748b",
                            display:"flex", alignItems:"center", gap:10, padding:"12px 14px",
                            textAlign:"left",
                          }}
                        >
                          <FontAwesomeIcon icon={k.icon} style={{fontSize:15,flexShrink:0}} />
                          <span>{k.l}</span>
                          {kondisi === k.v && <span style={{marginLeft:"auto",fontSize:10}}>✓</span>}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Kondisi preview */}
                  <div style={{padding:"14px 16px",background: selectedKond.bg,borderRadius:12,border:`1px solid ${selectedKond.bc}30`,display:"flex",alignItems:"center",gap:10}}>
                    <FontAwesomeIcon icon={selectedKond.icon} style={{fontSize:20,color:selectedKond.c}} />
                    <div>
                      <div style={{fontSize:11,fontWeight:700,color:selectedKond.c,textTransform:"uppercase",letterSpacing:.5}}>Kondisi Dipilih</div>
                      <div style={{fontSize:14,fontWeight:700,color:selectedKond.c}}>{selectedKond.l}</div>
                    </div>
                  </div>

                  <div style={{flex:1}} />

                  {/* Confirm actions */}
                  <div style={{display:"flex",flexDirection:"column",gap:8}}>
                    <button className="kb-btn kb-btn-green" onClick={confirm} disabled={loading} style={{width:"100%"}}>
                      {loading ? "Memproses..." : "✓ Konfirmasi Pengembalian"}
                    </button>
                    <button className="kb-btn kb-btn-ghost" onClick={reset} style={{width:"100%"}}>
                      Batal
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Empty state when no data yet */}
            {!data && (
              <div style={{flex:1,background:"#fff",borderRadius:16,border:"1.5px dashed #e2e8f0",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:12,color:"#cbd5e1"}}>
                <FontAwesomeIcon icon={faRotateLeft} style={{fontSize:40}} />
                <div style={{fontSize:14,fontWeight:600,color:"#94a3b8"}}>Masukkan kode pengembalian</div>
                <div style={{fontSize:12,color:"#cbd5e1"}}>Data peminjaman akan tampil di sini</div>
              </div>
            )}

          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}