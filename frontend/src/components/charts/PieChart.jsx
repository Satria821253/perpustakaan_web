import { useState, useMemo } from 'react';

export default function PieChart({ data = [], title, colors = [] }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  
  const defaultColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16', '#f97316'];
  const chartColors = colors.length ? colors : defaultColors;
  
  const processedData = useMemo(() => {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    let currentAngle = 0;
    
    return data.map((item, index) => {
      const percentage = total > 0 ? (item.value / total) * 100 : 0;
      const angle = (percentage / 100) * 360;
      const startAngle = currentAngle;
      currentAngle += angle;
      
      return {
        ...item,
        percentage,
        angle,
        startAngle,
        color: chartColors[index % chartColors.length]
      };
    });
  }, [data, chartColors]);

  const createPieSlice = (item, radius = 50, centerX = 60, centerY = 60) => {
    const { startAngle, angle, color } = item;
    
    if (angle === 0) return null;
    
    const startAngleRad = (startAngle - 90) * Math.PI / 180;
    const endAngleRad = (startAngle + angle - 90) * Math.PI / 180;
    
    const x1 = centerX + radius * Math.cos(startAngleRad);
    const y1 = centerY + radius * Math.sin(startAngleRad);
    const x2 = centerX + radius * Math.cos(endAngleRad);
    const y2 = centerY + radius * Math.sin(endAngleRad);
    
    const largeArcFlag = angle > 180 ? 1 : 0;
    
    return `M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
  };

  if (!data.length) {
    return (
      <div style={{ textAlign: "center", padding: "40px 20px", color: "#8b92a5" }}>
        <div style={{ fontSize: "32px", marginBottom: "12px" }}>📊</div>
        <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23", marginBottom: "4px" }}>Belum Ada Data</div>
        <div style={{ fontSize: "12px" }}>Data akan muncul di sini</div>
      </div>
    );
  }

  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Pie Chart */}
      <div style={{ display: "flex", justifyContent: "center", position: "relative" }}>
        <svg width="120" height="120">
          {processedData.map((item, index) => {
            const path = createPieSlice(item);
            if (!path) return null;
            
            return (
              <path
                key={index}
                d={path}
                fill={item.color}
                opacity={hoveredIndex === index ? 0.8 : 0.9}
                stroke="#fff"
                strokeWidth="2"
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
            x="60"
            y="55"
            textAnchor="middle"
            fontSize="16"
            fontWeight="700"
            fill="#1a1d23"
          >
            {total}
          </text>
          <text
            x="60"
            y="70"
            textAnchor="middle"
            fontSize="10"
            fill="#8b92a5"
          >
            Total
          </text>
        </svg>
      </div>

      {/* Legend */}
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        {processedData.map((item, index) => (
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
              width: "10px", 
              height: "10px", 
              borderRadius: "50%", 
              background: item.color,
              boxShadow: hoveredIndex === index ? `0 0 0 2px ${item.color}30` : "none",
              transition: "box-shadow 0.2s ease"
            }}></div>
            
            <div style={{ flex: 1, fontSize: "12px", fontWeight: 500, color: "#1a1d23" }}>
              {item.label}
            </div>
            
            <div style={{ fontSize: "11px", color: "#8b92a5", fontWeight: 500 }}>
              {item.value} ({item.percentage.toFixed(1)}%)
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}