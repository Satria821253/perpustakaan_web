import DashboardLayout from "../layouts/DashboardLayout";
import { Avatar, Chip } from "../components/common";
import { useMembers, useMemberDetail, useResetReservation } from "../hooks/useMembers";

export default function ManageMembers() {
  const { members, loading, search, handleSearch } = useMembers();
  const { selected, detailLoading, openDetail } = useMemberDetail();
  const { resetLoading, handleResetReservation } = useResetReservation();

  return (
    <DashboardLayout title="Kelola Anggota">
      <div style={{ display: "flex", gap: 20, height: "calc(100vh - 120px)" }}>
        {/* List */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 600, color: "#1a1d23", margin: 0 }}>Kelola Anggota</h2>
              <p style={{ fontSize: 13, color: "#8b92a5", margin: 0 }}>{members.length} anggota ditemukan</p>
            </div>
            <input
              value={search}
              onChange={handleSearch}
              placeholder="Cari nama, email, nomor anggota..."
              style={{ padding: "9px 14px", borderRadius: 8, border: "1px solid #e8eaed", fontSize: 13, width: 260, outline: "none", fontFamily: "inherit" }}
            />
          </div>

          <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: 12, overflow: "auto", flex: 1 }}>
            {loading ? (
              <div style={{ padding: 60, textAlign: "center", color: "#8b92a5", fontSize: 14 }}>Memuat...</div>
            ) : members.length === 0 ? (
              <div style={{ padding: 60, textAlign: "center", color: "#8b92a5", fontSize: 14 }}>Tidak ada anggota</div>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    {["Anggota", "No. Anggota", "Telepon", "Status", "Buku Dipinjam", "Denda Aktif", "Aksi"].map(h => (
                      <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "#b0b7c3", textTransform: "uppercase", letterSpacing: "0.5px", background: "#f9fafb", borderBottom: "1px solid #f3f4f6", whiteSpace: "nowrap" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {members.map((m, i) => (
                    <tr key={m.id} onClick={() => openDetail(m.id)}
                      style={{ borderBottom: i < members.length - 1 ? "1px solid #f9fafb" : "none", cursor: "pointer", background: selected?.member?.id === m.id ? "#f0f7ff" : "transparent", transition: "background 0.12s" }}
                      onMouseEnter={e => { if (selected?.member?.id !== m.id) e.currentTarget.style.background = "#f9fafb"; }}
                      onMouseLeave={e => { if (selected?.member?.id !== m.id) e.currentTarget.style.background = "transparent"; }}>
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <Avatar name={m.nama} photo={m.photo_profile} />
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 500, color: "#1a1d23" }}>{m.nama}</div>
                            <div style={{ fontSize: 11, color: "#8b92a5" }}>{m.email}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: "12px 16px", fontSize: 12, color: "#6b7280" }}>{m.nomor_anggota}</td>
                      <td style={{ padding: "12px 16px", fontSize: 12, color: "#6b7280" }}>{m.no_telepon || "-"}</td>
                      <td style={{ padding: "12px 16px" }}><Chip color={m.status === "active" ? "green" : "red"}>{m.status === "active" ? "Aktif" : "Nonaktif"}</Chip></td>
                      <td style={{ padding: "12px 16px", fontSize: 13, color: "#1a1d23", fontWeight: 500 }}>{m.buku_dipinjam || 0}</td>
                      <td style={{ padding: "12px 16px" }}>
                        {m.denda_aktif > 0 ? <Chip color="red">{m.denda_aktif} denda</Chip> : <span style={{ fontSize: 12, color: "#8b92a5" }}>-</span>}
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <button
                          onClick={e => { e.stopPropagation(); handleResetReservation(m.id); }}
                          disabled={resetLoading === m.id}
                          style={{ padding: "5px 10px", borderRadius: 6, fontSize: 11.5, fontWeight: 500, background: "#fff", color: "#6b7280", border: "1px solid #e8eaed", cursor: "pointer", fontFamily: "inherit" }}
                        >
                          {resetLoading === m.id ? "..." : "Reset Kode"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Detail Panel */}
        <div style={{ width: 300, background: "#fff", border: "1px solid #e8eaed", borderRadius: 12, padding: 20, overflow: "auto", flexShrink: 0 }}>
          {detailLoading ? (
            <div style={{ textAlign: "center", color: "#8b92a5", fontSize: 14, paddingTop: 40 }}>Memuat detail...</div>
          ) : !selected ? (
            <div style={{ textAlign: "center", color: "#b0b7c3", fontSize: 13, paddingTop: 40 }}>
              <svg style={{ width: 40, height: 40, margin: "0 auto 12px", display: "block", opacity: 0.3 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
              Klik anggota untuk melihat detail
            </div>
          ) : (
            <>
              <div style={{ textAlign: "center", marginBottom: 16 }}>
                <Avatar name={selected.member.nama} photo={selected.member.photo_profile} size={60} />
                <div style={{ marginTop: 10, fontWeight: 600, fontSize: 15, color: "#1a1d23" }}>{selected.member.nama}</div>
                <div style={{ fontSize: 12, color: "#8b92a5" }}>{selected.member.email}</div>
                <div style={{ marginTop: 6 }}><Chip color={selected.member.status === "active" ? "green" : "red"}>{selected.member.status === "active" ? "Aktif" : "Nonaktif"}</Chip></div>
              </div>

              <div style={{ borderTop: "1px solid #f3f4f6", paddingTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
                {[
                  ["No. Anggota", selected.member.nomor_anggota],
                  ["Telepon", selected.member.no_telepon || "-"],
                  ["Koin", `${selected.member.koin || 0} koin`],
                  ["Tgl Daftar", selected.member.tanggal_daftar ? new Date(selected.member.tanggal_daftar).toLocaleDateString("id-ID") : "-"],
                ].map(([label, val]) => (
                  <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                    <span style={{ color: "#8b92a5" }}>{label}</span>
                    <span style={{ color: "#1a1d23", fontWeight: 500 }}>{val}</span>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: "1px solid #f3f4f6", marginTop: 14, paddingTop: 14 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: "#b0b7c3", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 10 }}>Statistik</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {[
                    ["Dipinjam", selected.stats?.buku_dipinjam || 0, "#2563eb"],
                    ["Terlambat", selected.stats?.buku_terlambat || 0, "#ef4444"],
                    ["Denda Aktif", selected.stats?.denda_aktif || 0, "#d97706"],
                    ["Total Denda", `Rp ${(selected.stats?.total_denda || 0).toLocaleString("id")}`, "#6b7280"],
                  ].map(([label, val, color]) => (
                    <div key={label} style={{ background: "#f9fafb", borderRadius: 8, padding: "10px 12px" }}>
                      <div style={{ fontSize: 16, fontWeight: 700, color }}>{val}</div>
                      <div style={{ fontSize: 11, color: "#8b92a5", marginTop: 2 }}>{label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {selected.active_borrowings?.length > 0 && (
                <div style={{ borderTop: "1px solid #f3f4f6", marginTop: 14, paddingTop: 14 }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: "#b0b7c3", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 10 }}>Peminjaman Aktif</div>
                  {selected.active_borrowings.map(b => (
                    <div key={b.id} style={{ padding: "8px 0", borderBottom: "1px solid #f9fafb", fontSize: 12 }}>
                      <div style={{ fontWeight: 500, color: "#1a1d23", marginBottom: 2 }}>{b.judul}</div>
                      <div style={{ color: b.hari_tersisa <= 0 ? "#ef4444" : "#8b92a5" }}>
                        {b.hari_tersisa <= 0 ? `Terlambat ${Math.abs(b.hari_tersisa)} hari` : `Sisa ${b.hari_tersisa} hari`}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
