export function Section({ title, children }) {
  return (
    <div style={{ background: "#fff", border: "1px solid #e8eaed", borderRadius: 12, padding: 24, marginBottom: 20 }}>
      <div style={{ fontSize: 14, fontWeight: 600, color: "#1a1d23", marginBottom: 18, paddingBottom: 12, borderBottom: "1px solid #f3f4f6" }}>
        {title}
      </div>
      {children}
    </div>
  );
}

export function SettingRow({ label, description, children }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid #f9fafb" }}>
      <div>
        <div style={{ fontSize: 13, fontWeight: 500, color: "#1a1d23" }}>{label}</div>
        {description && <div style={{ fontSize: 12, color: "#8b92a5", marginTop: 2 }}>{description}</div>}
      </div>
      <div style={{ flexShrink: 0, marginLeft: 20 }}>{children}</div>
    </div>
  );
}
