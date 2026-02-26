export default function QuickActionCard({ icon, title, description, badge, badgeVariant, inputPlaceholder, buttonText, buttonColor, onSubmit }) {
  return (
    <div className="card">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
        <div className={`icon-wrapper icon-${buttonColor}`}>
          {icon}
        </div>
        {badge && <Badge variant={badgeVariant} size="sm">{badge}</Badge>}
      </div>
      <div style={{ fontWeight: 600, fontSize: "14px", color: "#1a1d23", marginBottom: "4px" }}>{title}</div>
      <div style={{ fontSize: "12px", color: "#8b92a5", marginBottom: "12px" }}>{description}</div>
      <form onSubmit={onSubmit} style={{ display: "flex", gap: "8px" }}>
        <input type="text" placeholder={inputPlaceholder} className="input-field" />
        <button type="submit" className={`btn btn-${buttonColor}`}>
          {buttonText}
        </button>
      </form>
    </div>
  );
}
