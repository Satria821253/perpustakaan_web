export default function StatsCard({ icon, label, value, subtitle, subtitleColor, onClick }) {
  return (
    <div className="stat-card" onClick={onClick}>
      {icon && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
          <span style={{ fontSize: "12.5px", color: "#8b92a5" }}>{label}</span>
          {icon}
        </div>
      )}
      {!icon && (
        <div style={{ fontSize: "12.5px", color: "#8b92a5", marginBottom: "8px" }}>{label}</div>
      )}
      <div style={{ fontWeight: 700, fontSize: "26px", color: "#1a1d23", letterSpacing: "-0.5px", marginBottom: "6px" }}>
        {value}
      </div>
      {subtitle && (
        <div style={{ fontSize: "11.5px", color: "#8b92a5" }}>
          {subtitleColor ? (
            <span style={{ color: subtitleColor, fontWeight: 500 }}>{subtitle}</span>
          ) : (
            subtitle
          )}
        </div>
      )}
    </div>
  );
}
