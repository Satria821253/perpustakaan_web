export default function AlertBanner({ type = "info", title, message, action, onActionClick }) {
  const typeStyles = {
    info: { bg: "#eff6ff", border: "#bfdbfe", color: "#2563eb", dot: "#2563eb" },
    success: { bg: "#f0fdf4", border: "#bbf7d0", color: "#16a34a", dot: "#16a34a" },
    warning: { bg: "#fff1f2", border: "#fecdd3", color: "#ef4444", dot: "#ef4444" },
    danger: { bg: "#fff1f2", border: "#fecdd3", color: "#ef4444", dot: "#ef4444" }
  };

  const style = typeStyles[type] || typeStyles.info;

  return (
    <div style={{ 
      background: style.bg, 
      border: `1px solid ${style.border}`, 
      borderRadius: 8, 
      padding: "12px 14px" 
    }}>
      <div style={{ 
        display: "flex", 
        alignItems: "flex-start", 
        justifyContent: "space-between" 
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ 
            width: 6, 
            height: 6, 
            borderRadius: "50%", 
            background: style.dot, 
            flexShrink: 0, 
            marginTop: 5 
          }} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1d23" }}>
              {title}
            </div>
            {message && (
              <div style={{ fontSize: 11.5, color: "#8b92a5", marginTop: 2 }}>
                {message}
              </div>
            )}
          </div>
        </div>
        {action && onActionClick && (
          <button 
            onClick={onActionClick}
            style={{ 
              fontSize: 11, 
              color: style.color, 
              background: "white", 
              border: `1px solid ${style.border}`,
              borderRadius: 6,
              padding: "4px 10px",
              cursor: "pointer", 
              fontFamily: "inherit", 
              fontWeight: 500,
              whiteSpace: "nowrap", 
              marginLeft: 12 
            }}
          >
            {action}
          </button>
        )}
      </div>
    </div>
  );
}
