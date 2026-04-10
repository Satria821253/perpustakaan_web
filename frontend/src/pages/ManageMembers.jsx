import DashboardLayout from "../layouts/DashboardLayout";
import { Avatar, Chip, Pagination } from "../components/common";
import { useMembers, useMemberDetail, useResetReservation } from "../hooks/useMembers";

const styles = {
  wrapper: {
    display: "flex",
    gap: 16,
    height: "calc(100vh - 120px)",
  },
  left: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  title: {
    fontSize: 17,
    fontWeight: 600,
    color: "#1a1d23",
    margin: 0,
  },
  subtitle: {
    fontSize: 12,
    color: "#8b92a5",
    margin: "3px 0 0",
  },
  searchInput: {
    padding: "8px 12px",
    borderRadius: 8,
    border: "1px solid #e8eaed",
    fontSize: 13,
    width: 240,
    outline: "none",
    fontFamily: "inherit",
    background: "#fff",
    color: "#1a1d23",
  },
  tableCard: {
    background: "#fff",
    border: "1px solid #e8eaed",
    borderRadius: 12,
    overflow: "auto",
    flex: 1,
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    tableLayout: "fixed",
  },
  th: {
    padding: "10px 14px",
    textAlign: "left",
    fontSize: 11,
    fontWeight: 600,
    color: "#b0b7c3",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    background: "#f9fafb",
    borderBottom: "1px solid #f3f4f6",
    whiteSpace: "nowrap",
  },
  td: {
    padding: "10px 14px",
    fontSize: 12.5,
    color: "#1a1d23",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    verticalAlign: "middle",
  },
  memberCell: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  memberName: {
    fontSize: 13,
    fontWeight: 500,
    color: "#1a1d23",
  },
  memberEmail: {
    fontSize: 11,
    color: "#8b92a5",
    marginTop: 1,
  },
  resetBtn: {
    padding: "4px 10px",
    borderRadius: 6,
    fontSize: 11.5,
    fontWeight: 500,
    background: "#fff",
    color: "#6b7280",
    border: "1px solid #e8eaed",
    cursor: "pointer",
    fontFamily: "inherit",
    whiteSpace: "nowrap",
  },

  // Detail Panel
  right: {
    width: 280,
    background: "#fff",
    border: "1px solid #e8eaed",
    borderRadius: 12,
    padding: 18,
    overflow: "auto",
    flexShrink: 0,
    display: "flex",
    flexDirection: "column",
  },
  emptyPanel: {
    textAlign: "center",
    color: "#b0b7c3",
    fontSize: 13,
    paddingTop: 60,
  },
  detailHeader: {
    textAlign: "center",
    marginBottom: 14,
  },
  detailName: {
    fontWeight: 600,
    fontSize: 15,
    color: "#1a1d23",
    marginTop: 10,
  },
  detailEmail: {
    fontSize: 12,
    color: "#8b92a5",
    marginTop: 2,
  },
  divider: {
    borderTop: "1px solid #f3f4f6",
    margin: "14px 0",
  },
  infoRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: 12,
    marginBottom: 8,
  },
  infoLabel: {
    color: "#8b92a5",
  },
  infoVal: {
    color: "#1a1d23",
    fontWeight: 500,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 600,
    color: "#b0b7c3",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    marginBottom: 10,
  },
  statGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 8,
  },
  statCard: {
    background: "#f9fafb",
    borderRadius: 8,
    padding: "10px 12px",
  },
  statLabel: {
    fontSize: 11,
    color: "#8b92a5",
    marginTop: 2,
  },
  borrowItem: {
    padding: "8px 0",
    borderBottom: "1px solid #f9fafb",
    fontSize: 12,
  },
  borrowTitle: {
    fontWeight: 500,
    color: "#1a1d23",
    marginBottom: 2,
  },
};

const colWidths = ["30%", "13%", "13%", "10%", "9%", "12%", "13%"];
const headers = ["Anggota", "No. Anggota", "Telepon", "Status", "Dipinjam", "Denda Aktif", "Aksi"];

export default function ManageMembers() {
  const { members, loading, search, pagination, handleSearch, handlePageChange } = useMembers();
  const { selected, detailLoading, openDetail } = useMemberDetail();
  const { resetLoading, handleResetReservation } = useResetReservation();

  return (
    <DashboardLayout title="Kelola Anggota">
      <div style={styles.wrapper}>
        {/* Kiri - Tabel */}
        <div style={styles.left}>
          <div style={styles.header}>
            <div>
              <h2 style={styles.title}>Kelola Anggota</h2>
              <p style={styles.subtitle}>{pagination.totalItems} anggota ditemukan</p>
            </div>
            <input
              value={search}
              onChange={handleSearch}
              placeholder="Cari nama, email, no anggota..."
              style={styles.searchInput}
            />
          </div>

          <div style={styles.tableCard}>
            {loading ? (
              <div style={{ padding: 60, textAlign: "center", color: "#8b92a5", fontSize: 14 }}>
                Memuat...
              </div>
            ) : members.length === 0 ? (
              <div style={{ padding: 60, textAlign: "center", color: "#8b92a5", fontSize: 14 }}>
                Tidak ada anggota
              </div>
            ) : (
              <table style={styles.table}>
                <colgroup>
                  {colWidths.map((w, i) => <col key={i} style={{ width: w }} />)}
                </colgroup>
                <thead>
                  <tr>
                    {headers.map(h => (
                      <th key={h} style={styles.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {members.map((m, i) => {
                    const isSelected = selected?.member?.id === m.id;
                    return (
                      <tr
                        key={m.id}
                        onClick={() => openDetail(m.id)}
                        style={{
                          borderBottom: i < members.length - 1 ? "1px solid #f9fafb" : "none",
                          cursor: "pointer",
                          background: isSelected ? "#eff6ff" : "transparent",
                          transition: "background 0.12s",
                        }}
                        onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = "#f9fafb"; }}
                        onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = "transparent"; }}
                      >
                        <td style={styles.td}>
                          <div style={styles.memberCell}>
                            <Avatar name={m.nama} photo={m.photo_profile} />
                            <div>
                              <div style={styles.memberName}>{m.nama}</div>
                              <div style={styles.memberEmail}>{m.email}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ ...styles.td, color: "#6b7280" }}>{m.nomor_anggota}</td>
                        <td style={{ ...styles.td, color: "#6b7280" }}>{m.no_telepon || "-"}</td>
                        <td style={styles.td}>
                          <Chip color={m.status === "active" ? "green" : "red"}>
                            {m.status === "active" ? "Aktif" : "Nonaktif"}
                          </Chip>
                        </td>
                        <td style={{ ...styles.td, fontWeight: 500 }}>{m.buku_dipinjam || 0}</td>
                        <td style={styles.td}>
                          {m.denda_aktif > 0
                            ? <Chip color="red">{m.denda_aktif} denda</Chip>
                            : <span style={{ color: "#8b92a5" }}>-</span>}
                        </td>
                        <td style={styles.td}>
                          <button
                            onClick={e => { e.stopPropagation(); handleResetReservation(m.id); }}
                            disabled={resetLoading === m.id}
                            style={styles.resetBtn}
                          >
                            {resetLoading === m.id ? "..." : "Reset Kode"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            
            {/* Pagination */}
            {!loading && members.length > 0 && (
              <Pagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                totalItems={pagination.totalItems}
                itemsPerPage={pagination.itemsPerPage}
                onPageChange={handlePageChange}
              />
            )}
          </div>
        </div>

        {/* Kanan - Detail Panel */}
        <div style={styles.right}>
          {detailLoading ? (
            <div style={{ textAlign: "center", color: "#8b92a5", fontSize: 14, paddingTop: 40 }}>
              Memuat detail...
            </div>
          ) : !selected ? (
            <div style={styles.emptyPanel}>
              <svg style={{ width: 36, height: 36, margin: "0 auto 12px", display: "block", opacity: 0.3 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
              </svg>
              Klik anggota untuk melihat detail
            </div>
          ) : (
            <>
              {/* Header Detail */}
             <div style={styles.detailHeader}>
  
                {/* WRAPPER AVATAR */}
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <Avatar
                    name={selected.member.nama}
                    photo={selected.member.photo_profile}
                    size={56}
                  />
                </div>

                <div style={styles.detailName}>{selected.member.nama}</div>
                <div style={styles.detailEmail}>{selected.member.email}</div>

                <div style={{ marginTop: 8 }}>
                  <Chip color={selected.member.status === "active" ? "green" : "red"}>
                    {selected.member.status === "active" ? "Aktif" : "Nonaktif"}
                  </Chip>
                </div>

              </div>

              {/* Info */}
              <div style={styles.divider} />
              {[
                ["No. Anggota", selected.member.nomor_anggota],
                ["Telepon", selected.member.no_telepon || "-"],
                ["Koin", `${selected.member.koin || 0} koin`],
                ["Tgl Daftar", selected.member.tanggal_daftar
                  ? new Date(selected.member.tanggal_daftar).toLocaleDateString("id-ID")
                  : "-"],
              ].map(([label, val]) => (
                <div key={label} style={styles.infoRow}>
                  <span style={styles.infoLabel}>{label}</span>
                  <span style={styles.infoVal}>{val}</span>
                </div>
              ))}

              {/* Statistik */}
              <div style={styles.divider} />
              <div style={styles.sectionTitle}>Statistik</div>
              <div style={styles.statGrid}>
                {[
                  ["Dipinjam", selected.stats?.buku_dipinjam || 0, "#2563eb"],
                  ["Terlambat", selected.stats?.buku_terlambat || 0, "#ef4444"],
                  ["Denda Aktif", selected.stats?.denda_aktif || 0, "#d97706"],
                  ["Total Denda", `Rp ${(selected.stats?.total_denda || 0).toLocaleString("id")}`, "#6b7280"],
                ].map(([label, val, color]) => (
                  <div key={label} style={styles.statCard}>
                    <div style={{ fontSize: 18, fontWeight: 700, color }}>{val}</div>
                    <div style={styles.statLabel}>{label}</div>
                  </div>
                ))}
              </div>

              {/* Peminjaman Aktif */}
              {selected.active_borrowings?.length > 0 && (
                <>
                  <div style={styles.divider} />
                  <div style={styles.sectionTitle}>Peminjaman Aktif</div>
                  {selected.active_borrowings.map(b => (
                    <div key={b.id} style={styles.borrowItem}>
                      <div style={styles.borrowTitle}>{b.judul}</div>
                      <div style={{ color: b.hari_tersisa <= 0 ? "#ef4444" : "#8b92a5", fontSize: 11 }}>
                        {b.hari_tersisa <= 0
                          ? `Terlambat ${Math.abs(b.hari_tersisa)} hari`
                          : `Sisa ${b.hari_tersisa} hari`}
                      </div>
                    </div>
                  ))}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}