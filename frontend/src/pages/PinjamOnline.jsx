import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck, faBook, faBookOpen, faHashtag,
  faCalendarDays, faClock, faQrcode,
  faCircleCheck, faArrowRight
} from "@fortawesome/free-solid-svg-icons";

/* ─── inject once ─── */
if (!document.getElementById("po-sty")) {
  const s = document.createElement("style");
  s.id = "po-sty";
  s.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
    .po-root * { box-sizing: border-box; }
    .po-root { font-family: 'Plus Jakarta Sans', sans-serif; }

    .po-input {
      width:100%; padding:11px 14px;
      border:1.5px solid #e2e8f0; border-radius:10px;
      font-size:15px; font-family:'DM Mono',monospace; font-weight:500;
      letter-spacing:1.5px; color:#0f172a; background:#f8fafc;
      outline:none; transition:all .18s;
    }
    .po-input:focus { border-color:#6366f1; background:#fff; box-shadow:0 0 0 3px rgba(99,102,241,.12); }
    .po-input:disabled { opacity:.5; cursor:not-allowed; }
    .po-input::placeholder { color:#cbd5e1; font-family:'DM Mono',monospace; }

    .po-btn { border:none; cursor:pointer; font-family:'Plus Jakarta Sans',sans-serif; font-weight:700; transition:all .18s; }
    .po-btn:disabled { cursor:not-allowed; opacity:.5; }

    .po-btn-indigo {
      background:linear-gradient(135deg,#6366f1,#818cf8);
      color:#fff; border-radius:10px; padding:11px 22px; font-size:14px;
      box-shadow:0 4px 14px rgba(99,102,241,.3); display:flex; align-items:center; gap:8px;
    }
    .po-btn-indigo:hover:not(:disabled) { transform:translateY(-1px); box-shadow:0 6px 18px rgba(99,102,241,.38); }

    .po-btn-green {
      width:100%; background:linear-gradient(135deg,#059669,#10b981);
      color:#fff; border-radius:10px; padding:13px; font-size:14px;
      box-shadow:0 4px 14px rgba(5,150,105,.25);
    }
    .po-btn-green:hover:not(:disabled) { transform:translateY(-1px); box-shadow:0 6px 18px rgba(5,150,105,.35); }

    .po-btn-ghost { background:#f1f5f9; color:#64748b; border-radius:10px; padding:13px; font-size:14px; width:100%; }
    .po-btn-ghost:hover { background:#e2e8f0; }

    @keyframes po-in { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
    .po-in { animation:po-in .3s ease forwards; }

    @keyframes po-success { 0%{opacity:0;transform:scale(.7)} 70%{transform:scale(1.05)} 100%{opacity:1;transform:scale(1)} }
    .po-success-icon { animation:po-success .5s cubic-bezier(.34,1.56,.64,1) forwards; }

    @keyframes po-ping { 0%{transform:scale(1);opacity:.8} 100%{transform:scale(1.5);opacity:0} }
    .po-ping::after {
      content:''; position:absolute; inset:0; border-radius:50%;
      background:rgba(99,102,241,.35); animation:po-ping 1.6s ease-out infinite;
    }

    .po-tag {
      display:inline-flex; align-items:center; gap:5px;
      padding:3px 10px; border-radius:6px; font-size:11.5px; font-weight:600;
    }
    .po-info-row { display:flex; align-items:center; gap:10; padding:10px 0; border-bottom:1px solid #f1f5f9; }
  `;
  document.head.appendChild(s);
}

/* helpers */
const COLORS = ["#6366f1","#10b981","#f59e0b","#ec4899","#06b6d4","#ef4444","#8b5cf6","#14b8a6"];
const ac = (n) => COLORS[n.charCodeAt(0) % COLORS.length];
const ini = (n) => n.split(" ").slice(0,2).map(w=>w[0]).join("").toUpperCase();
const fmt = (d) => new Date(d).toLocaleString("id-ID", { dateStyle:"medium", timeStyle:"short" });

function Avatar({ name, photo, size=44 }) {
  if (photo) return <img src={`http://localhost:5000${photo}`} alt={name} style={{width:size,height:size,borderRadius:"50%",objectFit:"cover",border:"2px solid #e2e8f0"}} />;
  return (
    <div style={{width:size,height:size,borderRadius:"50%",background:`linear-gradient(135deg,${ac(name)},${ac(name)}cc)`,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:800,fontSize:size*.36,flexShrink:0,boxShadow:`0 2px 10px ${ac(name)}44`}}>
      {ini(name)}
    </div>
  );
}

function InfoRow({ icon, label, value, accent }) {
  return (
    <div className="po-info-row">
      <div style={{width:32,height:32,borderRadius:8,background:"#f1f5f9",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
        <FontAwesomeIcon icon={icon} style={{fontSize:13,color:"#94a3b8"}} />
      </div>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:11,fontWeight:600,color:"#94a3b8",textTransform:"uppercase",letterSpacing:.5,marginBottom:1}}>{label}</div>
        <div style={{fontSize:13,fontWeight:600,color:accent||"#0f172a",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{value}</div>
      </div>
    </div>
  );
}

/* ─── LEFT PANEL ─── */
function LeftPanel() {
  const steps = [
    { n:"1", t:"Input Kode", d:"Masukkan kode reservasi" },
    { n:"2", t:"Verifikasi",  d:"Validasi kode & ketersediaan" },
    { n:"3", t:"Tinjau Data", d:"Cek detail peminjaman" },
    { n:"4", t:"Konfirmasi",  d:"Proses peminjaman" },
  ];
  return (
    <div style={{width:280,flexShrink:0,background:"linear-gradient(160deg,#f8fafc 0%,#f1f5f9 100%)",borderRadius:16,padding:28,display:"flex",flexDirection:"column",color:"#475569",position:"relative",overflow:"hidden",border:"1px solid #e2e8f0"}}>
      <div style={{position:"absolute",top:-50,right:-50,width:180,height:180,borderRadius:"50%",background:"rgba(99,102,241,.03)"}} />
      <div style={{position:"absolute",bottom:-60,left:-30,width:200,height:200,borderRadius:"50%",background:"rgba(99,102,241,.02)"}} />

      <div style={{position:"relative",zIndex:1}}>
        <div style={{width:44,height:44,borderRadius:12,background:"#6366f1",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:16}}>
          <FontAwesomeIcon icon={faBookOpen} style={{fontSize:20,color:"#fff"}} />
        </div>
        <div style={{fontSize:20,fontWeight:800,marginBottom:6,lineHeight:1.2,color:"#0f172a"}}>Peminjaman<br/>Online</div>
        <div style={{fontSize:12.5,color:"#64748b",marginBottom:28,lineHeight:1.5}}>Konfirmasi peminjaman buku anggota yang melakukan reservasi via aplikasi</div>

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
export default function PinjamOnline() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [reservation, setReservation] = useState(null);
  const [success, setSuccess] = useState(false);
  const [borrowResult, setBorrowResult] = useState(null);

  const verify = async () => {
    try {
      setVerifyLoading(true);
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/borrowings/verify-reservation", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.error || "Kode tidak valid"); }
      const d = await res.json();
      setReservation(d.reservation);
    } catch (e) { alert(`Error: ${e.message}`); }
    finally { setVerifyLoading(false); }
  };

  const confirm = async () => {
    try {
      setConfirmLoading(true);
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/borrowings/confirm-reservation", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.error || "Gagal konfirmasi"); }
      const d = await res.json();
      setBorrowResult(d);
      setSuccess(true);
    } catch (e) { alert(`Gagal: ${e.message}`); }
    finally { setConfirmLoading(false); }
  };

  const reset = () => { setCode(""); setReservation(null); setSuccess(false); setBorrowResult(null); };

  /* ── Success screen ── */
  if (success) return (
    <DashboardLayout title="Peminjaman Online">
      <div className="po-root" style={{padding:"24px",height:"calc(100vh - 64px)",display:"flex",flexDirection:"column"}}>
        <div style={{display:"flex",gap:20,flex:1,minHeight:0}}>
          <LeftPanel />
          <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center"}}>
            <div style={{textAlign:"center",maxWidth:400}}>
              <div className="po-success-icon" style={{width:80,height:80,borderRadius:"50%",background:"linear-gradient(135deg,#059669,#10b981)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 24px",boxShadow:"0 8px 28px rgba(5,150,105,.35)",position:"relative"}}>
                <FontAwesomeIcon icon={faCircleCheck} style={{fontSize:36,color:"#fff"}} />
              </div>
              <div style={{fontSize:22,fontWeight:800,color:"#0f172a",marginBottom:8}}>Peminjaman Berhasil!</div>
              <div style={{padding:"16px 20px",background:"#f8fafc",borderRadius:12,border:"1px solid #e2e8f0",marginBottom:8,textAlign:"left"}}>
                <div style={{fontSize:13,fontWeight:700,color:"#0f172a",marginBottom:6}}>{borrowResult?.book_judul}</div>
                <div style={{fontSize:12,color:"#64748b"}}>
                  Dipinjamkan kepada <strong style={{color:"#0f172a"}}>{reservation?.user_nama}</strong>
                </div>
              </div>
              <div style={{fontSize:11,fontFamily:"'DM Mono',monospace",color:"#cbd5e1",marginBottom:24,letterSpacing:1}}>{code}</div>
              <div style={{display:"flex",gap:10,justifyContent:"center"}}>
                <button onClick={reset} className="po-btn po-btn-indigo" style={{padding:"10px 24px"}}>
                  <FontAwesomeIcon icon={faArrowRight} /> Proses Lagi
                </button>
                <button onClick={() => navigate("/dashboard/petugas")} className="po-btn po-btn-ghost" style={{width:"auto",padding:"10px 20px"}}>
                  Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout title="Peminjaman Online">
      <div className="po-root" style={{padding:"24px",height:"calc(100vh - 64px)",display:"flex",flexDirection:"column"}}>
        <div style={{display:"flex",gap:20,flex:1,minHeight:0}}>

          {/* LEFT */}
          <LeftPanel />

          {/* RIGHT */}
          <div style={{flex:1,display:"flex",flexDirection:"column",gap:16,minWidth:0}}>

            {/* Input */}
            <div style={{background:"#fff",borderRadius:16,border:"1px solid #e2e8f0",padding:"20px 24px",boxShadow:"0 1px 4px rgba(0,0,0,.04)"}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
                <div>
                  <div style={{fontSize:14,fontWeight:700,color:"#0f172a"}}>Input Kode Reservasi</div>
                  <div style={{fontSize:12,color:"#94a3b8",marginTop:1}}>Ketik atau scan kode dari aplikasi mobile anggota</div>
                </div>
                {reservation && (
                  <button className="po-btn" onClick={reset} style={{padding:"6px 14px",borderRadius:8,background:"#f1f5f9",border:"none",color:"#64748b",fontSize:12,fontWeight:600,cursor:"pointer"}}>
                    ↺ Reset
                  </button>
                )}
              </div>
              <div style={{display:"flex",gap:10}}>
                <input
                  className="po-input"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="BRW-20260314-123"
                  disabled={!!reservation}
                  onKeyPress={(e) => e.key === "Enter" && code && verify()}
                  style={{flex:1}}
                />
                {!reservation ? (
                  <button
                    className="po-btn po-btn-indigo"
                    onClick={verify}
                    disabled={!code || verifyLoading}
                    style={{whiteSpace:"nowrap",minWidth:110}}
                  >
                    {verifyLoading
                      ? <><span style={{display:"inline-block",animation:"spin 1s linear infinite"}}>⏳</span> Checking...</>
                      : <><FontAwesomeIcon icon={faQrcode} /> Verifikasi</>}
                  </button>
                ) : (
                  <div style={{display:"flex",alignItems:"center",gap:6,padding:"0 14px",background:"#ecfdf5",borderRadius:10,border:"1px solid #bbf7d0"}}>
                    <FontAwesomeIcon icon={faCheck} style={{color:"#059669",fontSize:14}} />
                    <span style={{fontSize:13,fontWeight:700,color:"#059669",whiteSpace:"nowrap"}}>Valid</span>
                  </div>
                )}
              </div>
            </div>

            {/* Detail + Confirm */}
            {reservation && (
              <div className="po-in" style={{flex:1,display:"flex",gap:16,minHeight:0}}>

                {/* Detail peminjam */}
                <div style={{flex:1,background:"#fff",borderRadius:16,border:"1px solid #e2e8f0",padding:"20px 24px",boxShadow:"0 1px 4px rgba(0,0,0,.04)",display:"flex",flexDirection:"column",overflow:"auto"}}>
                  <div style={{fontSize:14,fontWeight:700,color:"#0f172a",marginBottom:4}}>Data Reservasi</div>
                  <div style={{fontSize:12,color:"#94a3b8",marginBottom:16}}>Detail anggota dan buku yang akan dipinjam</div>

                  {/* User card */}
                  <div style={{display:"flex",alignItems:"center",gap:14,padding:"14px 16px",background:"linear-gradient(135deg,#f8fafc,#f0f9ff)",borderRadius:12,marginBottom:16,border:"1px solid #e0f2fe"}}>
                    <Avatar name={reservation.user_nama} photo={reservation.photo_profile} size={52} />
                    <div>
                      <div style={{fontSize:16,fontWeight:800,color:"#0f172a",marginBottom:4}}>{reservation.user_nama}</div>
                      <span className="po-tag" style={{background:"#eff6ff",color:"#3b82f6"}}>
                        <FontAwesomeIcon icon={faHashtag} style={{fontSize:9}} />
                        {reservation.nomor_anggota}
                      </span>
                    </div>
                  </div>

                  <InfoRow icon={faBook}         label="Judul Buku"      value={reservation.book_judul} />
                  <InfoRow icon={faHashtag}      label="Kode Reservasi"  value={reservation.code} />
                  <InfoRow icon={faClock}        label="Expired"         value={fmt(reservation.expires_at)} accent="#dc2626" />

                  <div style={{flex:1}} />

                  {/* Active indicator */}
                  <div style={{marginTop:16,padding:"10px 14px",background:"#f0f9ff",borderRadius:10,border:"1px solid #bae6fd",display:"flex",alignItems:"center",gap:8}}>
                    <div style={{width:8,height:8,borderRadius:"50%",background:"#0ea5e9",flexShrink:0}} />
                    <span style={{fontSize:12,fontWeight:600,color:"#0369a1"}}>Reservasi aktif — siap dikonfirmasi</span>
                  </div>
                </div>

                {/* Confirm panel */}
                <div style={{width:260,flexShrink:0,display:"flex",flexDirection:"column",gap:16}}>

                  {/* Summary card */}
                  <div style={{background:"#fff",borderRadius:16,border:"1px solid #e2e8f0",padding:20,boxShadow:"0 1px 4px rgba(0,0,0,.04)"}}>
                    <div style={{fontSize:14,fontWeight:700,color:"#0f172a",marginBottom:14}}>Ringkasan</div>

                    <div style={{display:"flex",flexDirection:"column",gap:10}}>
                      {[
                        { label:"Anggota", value: reservation.user_nama },
                        { label:"Buku",    value: reservation.book_judul },
                        { label:"Kode",    value: reservation.code, mono: true },
                      ].map((r,i) => (
                        <div key={i} style={{display:"flex",flexDirection:"column",gap:2}}>
                          <span style={{fontSize:11,fontWeight:600,color:"#94a3b8",textTransform:"uppercase",letterSpacing:.5}}>{r.label}</span>
                          <span style={{fontSize:13,fontWeight:600,color:"#0f172a",fontFamily: r.mono ? "'DM Mono',monospace" : undefined,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{r.value}</span>
                          {i < 2 && <div style={{height:1,background:"#f1f5f9",marginTop:6}} />}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Info durasi */}
                  <div style={{padding:"12px 16px",background:"#eff6ff",borderRadius:12,border:"1px solid #bfdbfe",display:"flex",alignItems:"center",gap:10}}>
                    <FontAwesomeIcon icon={faCalendarDays} style={{fontSize:18,color:"#3b82f6"}} />
                    <div>
                      <div style={{fontSize:11,fontWeight:700,color:"#3b82f6",textTransform:"uppercase",letterSpacing:.5}}>Durasi Pinjam</div>
                      <div style={{fontSize:14,fontWeight:700,color:"#1e40af"}}>14 Hari</div>
                    </div>
                  </div>

                  <div style={{flex:1}} />

                  {/* Actions */}
                  <div style={{display:"flex",flexDirection:"column",gap:8}}>
                    <button className="po-btn po-btn-green" onClick={confirm} disabled={confirmLoading}>
                      {confirmLoading ? "Memproses..." : "✓ Konfirmasi Peminjaman"}
                    </button>
                    <button className="po-btn po-btn-ghost" onClick={reset}>
                      Batal
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Empty state */}
            {!reservation && (
              <div style={{flex:1,background:"#fff",borderRadius:16,border:"1.5px dashed #e2e8f0",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:12,color:"#cbd5e1"}}>
                <FontAwesomeIcon icon={faQrcode} style={{fontSize:44}} />
                <div style={{fontSize:14,fontWeight:600,color:"#94a3b8"}}>Masukkan kode reservasi</div>
                <div style={{fontSize:12,color:"#cbd5e1"}}>Data peminjaman akan tampil di sini</div>
              </div>
            )}

          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}