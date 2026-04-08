export default function StatCard({ icon, label, value, trend, trendType = "up" }) {
  const trendColors = {
    up: "#16a34a",
    warn: "#d97706",
    danger: "#ef4444",
    neutral: "#8b92a5"
  };

  const trendColor = trendColors[trendType] || trendColors.neutral;

  return (
    <div style={{
      background: "#fff", 
      border: "1px solid #e8eaed", 
      borderRadius: 10,
      padding: "16px", 
      display: "flex", 
      alignItems: "center", 
      gap: 12
    }}>
      <div style={{
        width: 42, 
        height: 42, 
        borderRadius: 11,
        background: icon.bg,
        display: "flex", 
        alignItems: "center", 
        justifyContent: "center", 
        flexShrink: 0
      }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={icon.color} strokeWidth="2" dangerouslySetInnerHTML={{ __html: icon.svg }} />
      </div>
      <div>
        <div style={{ 
          fontSize: 24, 
          fontWeight: 700, 
          color: "#1a1d23", 
          letterSpacing: -0.5, 
          lineHeight: 1 
        }}>
          {value}
        </div>
        <div style={{ 
          fontSize: 12, 
          color: "#8b92a5", 
          marginTop: 3 
        }}>
          {label}
        </div>
        {trend && (
          <div style={{ 
            fontSize: 11.5, 
            color: trendColor, 
            marginTop: 4, 
            fontWeight: 500 
          }}>
            {trend}
          </div>
        )}
      </div>
    </div>
  );
}
