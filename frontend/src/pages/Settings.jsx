import DashboardLayout from "../layouts/DashboardLayout";
import { Section, SettingRow } from "../components/common";
import { useSettings } from "../hooks/useSettings";

const inputStyle = { padding: "8px 12px", borderRadius: 8, border: "1px solid #e8eaed", fontSize: 13, width: 120, outline: "none", fontFamily: "inherit", textAlign: "right" };

export default function Settings() {
  const { settings, loading, saving, saved, handleChange, handleSave } = useSettings();

  if (loading) {
    return <DashboardLayout title="Pengaturan"><div style={{ padding: 60, textAlign: "center", color: "#8b92a5" }}>Memuat...</div></DashboardLayout>;
  }

  return (
    <DashboardLayout title="Pengaturan">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: "#1a1d23", margin: 0 }}>Pengaturan Sistem</h2>
          <p style={{ fontSize: 13, color: "#8b92a5", margin: 0 }}>Konfigurasi aturan peminjaman dan koin</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          style={{ padding: "9px 20px", borderRadius: 8, border: "none", background: saved ? "#16a34a" : "#2563eb", color: "#fff", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6, transition: "background 0.2s", opacity: saving ? 0.7 : 1 }}
        >
          {saved ? (
            <><svg style={{ width: 15, height: 15 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg> Tersimpan</>
          ) : saving ? "Menyimpan..." : (
            <><svg style={{ width: 15, height: 15 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg> Simpan Perubahan</>
          )}
        </button>
      </div>

      <Section title="Aturan Peminjaman">
        <SettingRow label="Durasi Pinjam Default" description="Jumlah hari peminjaman standar">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input type="number" min="1" max="60" value={settings.durasi_pinjam_default || 14} onChange={e => handleChange("durasi_pinjam_default", e.target.value)} style={inputStyle} />
            <span style={{ fontSize: 12, color: "#8b92a5" }}>hari</span>
          </div>
        </SettingRow>
        <SettingRow label="Maksimal Buku Dipinjam" description="Jumlah maksimal buku yang bisa dipinjam bersamaan">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input type="number" min="1" max="10" value={settings.max_pinjam || 5} onChange={e => handleChange("max_pinjam", e.target.value)} style={inputStyle} />
            <span style={{ fontSize: 12, color: "#8b92a5" }}>buku</span>
          </div>
        </SettingRow>
        <SettingRow label="Maksimal Perpanjangan" description="Berapa kali peminjaman bisa diperpanjang">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input type="number" min="0" max="5" value={settings.max_perpanjangan || 3} onChange={e => handleChange("max_perpanjangan", e.target.value)} style={inputStyle} />
            <span style={{ fontSize: 12, color: "#8b92a5" }}>kali</span>
          </div>
        </SettingRow>
        <SettingRow label="Durasi Perpanjangan" description="Jumlah hari per perpanjangan">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input type="number" min="1" max="30" value={settings.durasi_perpanjangan || 7} onChange={e => handleChange("durasi_perpanjangan", e.target.value)} style={inputStyle} />
            <span style={{ fontSize: 12, color: "#8b92a5" }}>hari</span>
          </div>
        </SettingRow>
      </Section>

      <Section title="Denda Keterlambatan">
        <SettingRow label="Denda Per Hari" description="Biaya denda untuk setiap hari keterlambatan">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 12, color: "#8b92a5" }}>Rp</span>
            <input type="number" min="0" step="500" value={settings.denda_per_hari || 1000} onChange={e => handleChange("denda_per_hari", e.target.value)} style={inputStyle} />
          </div>
        </SettingRow>
      </Section>

      <Section title="Sistem Koin">
        <SettingRow label="Koin Pinjam Buku" description="Koin yang didapat saat meminjam buku">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input type="number" min="0" value={settings.koin_pinjam_buku || 5} onChange={e => handleChange("koin_pinjam_buku", e.target.value)} style={inputStyle} />
            <span style={{ fontSize: 12, color: "#8b92a5" }}>koin</span>
          </div>
        </SettingRow>
        <SettingRow label="Koin Kembalikan Tepat Waktu" description="Bonus koin saat mengembalikan buku tepat waktu">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input type="number" min="0" value={settings.koin_kembalikan_tepat_waktu || 10} onChange={e => handleChange("koin_kembalikan_tepat_waktu", e.target.value)} style={inputStyle} />
            <span style={{ fontSize: 12, color: "#8b92a5" }}>koin</span>
          </div>
        </SettingRow>
        <SettingRow label="Koin Review Buku" description="Koin yang didapat saat memberikan ulasan buku">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input type="number" min="0" value={settings.koin_review_buku || 3} onChange={e => handleChange("koin_review_buku", e.target.value)} style={inputStyle} />
            <span style={{ fontSize: 12, color: "#8b92a5" }}>koin</span>
          </div>
        </SettingRow>
        <SettingRow label="Nilai Tukar Koin" description="1 koin = berapa rupiah untuk pembayaran denda">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 12, color: "#8b92a5" }}>1 koin =</span>
            <input type="number" min="1" value={settings.nilai_koin || 100} onChange={e => handleChange("nilai_koin", e.target.value)} style={inputStyle} />
            <span style={{ fontSize: 12, color: "#8b92a5" }}>Rp</span>
          </div>
        </SettingRow>
      </Section>

      <Section title="Notifikasi">
        <SettingRow label="Reminder Jatuh Tempo" description="Kirim notifikasi H-berapa sebelum jatuh tempo">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input type="number" min="1" max="14" value={settings.reminder_hari || 3} onChange={e => handleChange("reminder_hari", e.target.value)} style={inputStyle} />
            <span style={{ fontSize: 12, color: "#8b92a5" }}>hari sebelum</span>
          </div>
        </SettingRow>
      </Section>
    </DashboardLayout>
  );
}
