import { useState, useRef, useEffect, useMemo } from 'react';

export default function LineChart({ data = [], color = '#2563eb', height = 200, label = 'total', showArea = true }) {
  const containerRef = useRef(null);
  const [width, setWidth] = useState(0);
  const [tooltip, setTooltip] = useState(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;
    
    const initialWidth = containerRef.current.offsetWidth;
    if (initialWidth > 0) {
      setWidth(initialWidth);
      setIsReady(true);
    }
    
    const ro = new ResizeObserver(entries => {
      const newWidth = entries[0].contentRect.width;
      if (newWidth > 0) {
        setWidth(newWidth);
        setIsReady(true);
      }
    });
    ro.observe(containerRef.current);
    
    return () => ro.disconnect();
  }, []);

  const chartData = useMemo(() => {
    if (!data.length || !isReady || width === 0) return null;

    const W = width;
    const H = height;
    const PAD = { top: 20, right: 20, bottom: 50, left: 50 };
    const cW = W - PAD.left - PAD.right;
    const cH = H - PAD.top - PAD.bottom;

    const maxVal = Math.max(...data.map(d => Number(d.value || d.total)), 1);
    const minVal = Math.min(...data.map(d => Number(d.value || d.total)), 0);
    const range = maxVal - minVal || 1;
    
    const xStep = cW / Math.max(data.length - 1, 1);

    const pts = data.map((d, i) => {
      const value = Number(d.value || d.total);
      return {
        x: PAD.left + (data.length === 1 ? cW / 2 : i * xStep),
        y: PAD.top + cH - ((value - minVal) / range) * cH,
        label: d.label || d.month,
        value: value,
        originalIndex: i
      };
    });

    // Create smooth curve using cubic bezier
    const linePath = pts.map((p, i) => {
      if (i === 0) return `M${p.x},${p.y}`;
      
      const prev = pts[i - 1];
      const next = pts[i + 1];
      
      // Control points for smooth curve
      const cp1x = prev.x + (p.x - prev.x) * 0.3;
      const cp1y = prev.y;
      const cp2x = p.x - (next ? (next.x - p.x) * 0.3 : (p.x - prev.x) * 0.3);
      const cp2y = p.y;
      
      return `C${cp1x},${cp1y} ${cp2x},${cp2y} ${p.x},${p.y}`;
    }).join(' ');

    const areaPath = showArea ? `${linePath} L${pts[pts.length - 1].x},${PAD.top + cH} L${pts[0].x},${PAD.top + cH}Z` : '';

    // Y-axis ticks
    const yTicks = [0, 0.25, 0.5, 0.75, 1].map(r => ({
      y: PAD.top + cH - r * cH,
      val: Math.round(minVal + r * range),
    }));

    return { W, H, PAD, cW, cH, pts, linePath, areaPath, yTicks, maxVal, minVal };
  }, [data, width, height, isReady, showArea]);

  if (!data.length) {
    return (
      <div ref={containerRef} style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b92a5', fontSize: '13px', flexDirection: 'column', gap: '8px' }}>
        <div style={{ fontSize: '28px', opacity: 0.5 }}>📈</div>
        <div>Belum ada data</div>
        <div style={{ fontSize: '11px', opacity: 0.7 }}>Data akan muncul setelah ada aktivitas</div>
      </div>
    );
  }

  if (!chartData) {
    return (
      <div ref={containerRef} style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b92a5', fontSize: '13px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '16px', height: '16px', border: '2px solid #e8eaed', borderTop: '2px solid #2563eb', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
          Memuat chart...
        </div>
      </div>
    );
  }

  const { W, H, PAD, cW, cH, pts, linePath, areaPath, yTicks } = chartData;
  const gradId = `lg${color.replace(/[^a-z0-9]/gi, '')}`;

  return (
    <div ref={containerRef} style={{ width: '100%', position: 'relative' }} onMouseLeave={() => setTooltip(null)}>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
      <svg width={W} height={H} style={{ display: 'block', width: '100%', height }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.2" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge> 
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/> 
            </feMerge>
          </filter>
        </defs>

        {/* Grid lines */}
        {yTicks.map((t, i) => (
          <g key={i}>
            <line 
              x1={PAD.left} y1={t.y} 
              x2={PAD.left + cW} y2={t.y}
              stroke={i === 0 ? '#e2e8f0' : '#f1f5f9'} 
              strokeWidth="1" 
              strokeDasharray={i === 0 ? "none" : "2,2"}
            />
            <text x={PAD.left - 8} y={t.y + 4} textAnchor="end" fontSize="10" fill="#94a3b8">
              {t.val}
            </text>
          </g>
        ))}

        {/* Area fill */}
        {showArea && areaPath && (
          <path d={areaPath} fill={`url(#${gradId})`} />
        )}

        {/* Main line */}
        <path 
          d={linePath} 
          fill="none" 
          stroke={color} 
          strokeWidth="3"
          strokeLinecap="round" 
          strokeLinejoin="round"
          filter="url(#glow)"
        />

        {/* Data points and interactions */}
        {pts.map((p, i) => {
          const isHovered = tooltip?.originalIndex === p.originalIndex;
          const hitAreaWidth = cW / Math.max(pts.length, 1);
          const hitAreaX = p.x - hitAreaWidth / 2;
          
          return (
            <g key={i}>
              {/* Hit area */}
              <rect 
                x={hitAreaX} 
                y={PAD.top} 
                width={hitAreaWidth} 
                height={cH}
                fill="transparent" 
                style={{ cursor: 'crosshair' }}
                onMouseEnter={() => setTooltip(p)}
              />
              
              {/* Data point */}
              <circle 
                cx={p.x} 
                cy={p.y} 
                r={isHovered ? 6 : 4}
                fill="#fff" 
                stroke={color} 
                strokeWidth="3"
                style={{ 
                  transition: 'r 0.2s ease',
                  filter: isHovered ? 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))' : 'none'
                }} 
              />
              
              {/* X-axis labels */}
              <text 
                x={p.x} 
                y={PAD.top + cH + 20} 
                textAnchor="middle" 
                fontSize="10" 
                fill="#64748b"
                fontWeight="500"
              >
                {p.label}
              </text>
            </g>
          );
        })}

        {/* Tooltip */}
        {tooltip && (() => {
          const tx = Math.min(Math.max(tooltip.x, PAD.left + 50), W - PAD.right - 50);
          const ty = Math.max(tooltip.y - 40, PAD.top + 5);
          
          return (
            <g style={{ pointerEvents: 'none' }}>
              {/* Vertical line */}
              <line 
                x1={tooltip.x} y1={PAD.top} 
                x2={tooltip.x} y2={PAD.top + cH}
                stroke={color} 
                strokeWidth="1" 
                strokeDasharray="4 4" 
                opacity="0.5" 
              />
              
              {/* Tooltip box */}
              <rect 
                x={tx - 45} y={ty - 16} 
                width="90" height="28" 
                rx="8"
                fill="#1e293b" 
                opacity="0.95"
                filter="drop-shadow(0 4px 6px rgba(0,0,0,0.1))"
              />
              
              {/* Tooltip text */}
              <text 
                x={tx} y={ty - 4} 
                textAnchor="middle" 
                fontSize="11" 
                fill="#fff" 
                fontWeight="600"
              >
                {tooltip.value.toLocaleString('id')} {label}
              </text>
              <text 
                x={tx} y={ty + 8} 
                textAnchor="middle" 
                fontSize="9" 
                fill="#cbd5e1"
              >
                {tooltip.label}
              </text>
            </g>
          );
        })()}
      </svg>
    </div>
  );
}