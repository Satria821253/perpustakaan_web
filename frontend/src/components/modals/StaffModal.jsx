import { useState } from "react";

export default function StaffModal({ staff, onClose, onSave }) {
  const [form, setForm] = useState({
    nama: staff?.nama || "",
    email: staff?.email || "",
    password: "",
    no_telepon: staff?.no_telepon || ""
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      alert(err.message || "Gagal menyimpan");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { label: "Nama Lengkap", key: "nama", type: "text", required: true },
    { label: "Email", key: "email", type: "email", required: true },
    { label: "Password", key: "password", type: "password", required: !staff, placeholder: staff ? "Kosongkan jika tidak diubah" : "" },
    { label: "No. Telepon", key: "no_telepon", type: "text" },
  ];

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
      <div style={{ background: "#fff", borderRadius: 12, padding: 28, width: 400, boxShadow: "0 20px 60px rgba(0,0,0,0.15)" }}>
        <div style={{ fontWeight: 600, fontSize: 16, color: "#1a1d23", marginBottom: 20 }}>
          {staff ? "Edit Petugas" : "Tambah Petugas"}
        </div>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {fields.map(({ label, key, type, required, placeholder }) => (
            <div key={key}>
              <label style={{ fontSize: 12, fontWeight: 500, color: "#6b7280", display: "block", marginBottom: 5 }}>
                {label}{required && " *"}
              </label>
              <input
                type={type}
                value={form[key]}
                onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                required={required}
                placeholder={placeholder}
                style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid #e8eaed", fontSize: 13, outline: "none", fontFamily: "inherit", boxSizing: "border-box" }}
              />
            </div>
          ))}
          <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: "10px", borderRadius: 8, border: "1px solid #e8eaed", background: "#fff", color: "#6b7280", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>
              Batal
            </button>
            <button type="submit" disabled={loading} style={{ flex: 1, padding: "10px", borderRadius: 8, border: "none", background: "#2563eb", color: "#fff", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", opacity: loading ? 0.7 : 1 }}>
              {loading ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
