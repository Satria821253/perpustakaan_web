import { useState, useMemo } from 'react';

export default function DistributionChart({ data = [], title, icon, colors = [] }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  
  const defaultColors = ['#f59e0b', '#10b981', '#3b82f6', '#ec4899', '#8b5cf6', '#d97706', '#16a34a', '#64748b'];
  const chartColors = colors.length ? colors : defaultColors;
  
  const processedData = useMemo(() => {
    const total = data.reduce((sum, item) => sum + item.count, 0);
    return data.map((item, index) => ({
      ...item,
      percentage: total > 0 ? (item.count / total) * 100 : 0,
      color: chartColors[index % chartColors.length]
    }));
  }, [data, chartColors]);

  const createDonutPath = (percentage, startAngle = 0, radius = 80, centerX = 100, centerY = 100) => {
    const angle = (percentage / 100) * 360;
    const endAngle = startAngle + angle;
    
    const x1 = centerX + radius * Math.cos((startAngle - 90) * Math.PI / 180);
    const y1 = centerY + radius * Math.sin((startAngle - 90) * Math.PI / 180);
    const x2 = centerX + radius * Math.cos((endAngle - 90) * Math.PI / 180);
    const y2 = centerY + radius * Math.sin((endAngle - 90) * Math.PI / 180);
    
    const largeArcFlag = angle > 180 ? 1 : 0;
    
    return `M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
  };

  if (!data.length) {
    return (
      <div style={{ textAlign: "center", padding: "60px 20px", color: "#8b92a5" }}>
        <div style={{ fontSize: "48px", marginBottom: "16px" }}>{icon}</div>
        <div style={{ fontSize: "16px", fontWeight: 600, color: "#1a1d23", marginBottom: "8px" }}>Belum Ada Data</div>
        <div style={{ fontSize: "13px" }}>Data {title.toLowerCase()} akan muncul di sini</div>
      </div>
    );
  }

  let currentAngle = 0;
  const total = data.reduce((s, d) => s + d.count, 0);
  const topItems = processedData.slice(0, 4); // Show only top 4 in legend

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "20px" }}>
      {/* Large Donut Chart */}
      <div style={{ position: "relative" }}>
        <svg width="200" height="200" style={{ transform: "rotate(-90deg)" }}>
          {/* Background circle */}
          <circle
            cx="100"
            cy="100"
            r="80"
            fill="none"
            stroke="#f1f5f9"
            strokeWidth="16"
          />
          
          {/* Data segments */}
          {processedData.map((item, index) => {
            const segmentAngle = (item.count / total) * 360;
            const path = createDonutPath(item.percentage, currentAngle);
            currentAngle += segmentAngle;
            
            return (
              <path
                key={index}
                d={path}
                fill={item.color}
                opacity={hoveredIndex === index ? 0.9 : 0.7}
                style={{ 
                  cursor: "pointer",
                  transition: "opacity 0.2s ease",
                  filter: hoveredIndex === index ? "brightness(1.1)" : "none"
                }}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              />
            );
          })}
          
          {/* Center text */}
          <text
            x="100"
            y="90"
            textAnchor="middle"
            fontSize="28"
            fontWeight="700"
            fill="#1a1d23"
            style={{ transform: "rotate(90deg)", transformOrigin: "100px 100px" }}
          >
            {total}
          </text>
          <text
            x="100"
            y="115"
            textAnchor="middle"
            fontSize="14"
            fill="#8b92a5"
            style={{ transform: "rotate(90deg)", transformOrigin: "100px 100px" }}
          >
            Total Buku
          </text>
        </svg>
      </div>

      {/* Compact Legend - Top 4 only */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", width: "100%" }}>
        {topItems.map((item, index) => (
          <div 
            key={index}
            style={{ 
              display: "flex", 
              alignItems: "center", 
              gap: "8px",
              padding: "6px 8px",
              borderRadius: "6px",
              background: hoveredIndex === index ? "#f8fafc" : "transparent",
              cursor: "pointer",
              transition: "background 0.2s ease"
            }}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <div style={{ 
              width: "12px", 
              height: "12px", 
              borderRadius: "50%", 
              background: item.color,
              flexShrink: 0
            }}></div>
            
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ 
                fontSize: "12px", 
                fontWeight: 500, 
                color: "#1a1d23",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis"
              }}>
                {item.name || item.genre}
              </div>
            </div>
            
            <div style={{ 
              fontSize: "11px", 
              color: "#8b92a5",
              fontWeight: 500,
              flexShrink: 0
            }}>
              {item.percentage.toFixed(0)}%
            </div>
          </div>
        ))}
        
        {/* Others summary if more than 4 items */}
        {processedData.length > 4 && (
          <div style={{ 
            display: "flex", 
            alignItems: "center", 
            gap: "8px",
            padding: "6px 8px",
            borderRadius: "6px",
            gridColumn: "1 / -1",
            justifyContent: "center"
          }}>
            <div style={{ 
              fontSize: "11px", 
              color: "#8b92a5",
              fontStyle: "italic"
            }}>
              +{processedData.length - 4} kategori lainnya
            </div>
          </div>
        )}
      </div>
    </div>
  );
}