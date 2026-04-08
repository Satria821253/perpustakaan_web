export default function QuickActionButton({ label, subtitle, icon, color, bg, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "16px 10px",
        background: "#fff",
        border: "1px solid #e8eaed",
        borderRadius: 10, 
        cursor: "pointer",
        display: "flex", 
        flexDirection: "column", 
        alignItems: "center", 
        gap: 8,
        transition: "all 0.15s", 
        fontFamily: "inherit", 
        textAlign: "center"
      }}
      onMouseEnter={(e) => { 
        e.currentTarget.style.borderColor = color; 
        e.currentTarget.style.background = bg; 
        e.currentTarget.style.transform = "translateY(-1px)"; 
      }}
      onMouseLeave={(e) => { 
        e.currentTarget.style.borderColor = "#e8eaed"; 
        e.currentTarget.style.background = "#fff"; 
        e.currentTarget.style.transform = "none"; 
      }}
    >
      <div style={{ 
        width: 42, 
        height: 42, 
        borderRadius: 11, 
        background: bg, 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "center", 
        color 
      }}>
        {icon}
      </div>
      <div style={{ 
        fontSize: 12.5, 
        fontWeight: 500, 
        color: "#1a1d23" 
      }}>
        {label}
      </div>
      <div style={{ 
        fontSize: 11, 
        color: "#8b92a5", 
        marginTop: -4 
      }}>
        {subtitle}
      </div>
    </button>
  );
}
