import { useState, useRef, useEffect, useMemo } from 'react';

export default function BarChart({ data = [], color = '#2563eb', height = 200, label = 'total', onOthersClick = null }) {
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

    const processedData = data.map(d => ({
      total: Number(d.total || d.value || d.count || 0),
      label: d.label || d.month || d.name || 'N/A'
    }));

    const maxVal = Math.max(...processedData.map(d => d.total), 1);
    const barWidth = cW / processedData.length * 0.7;
    const barSpacing = cW / processedData.length * 0.3;

    const bars = processedData.map((d, i) => {
      const barHeight = (d.total / maxVal) * cH;
      const x = PAD.left + (i * (barWidth + barSpacing)) + barSpacing / 2;
      const y = PAD.top + cH - barHeight;
      
      return {
        x,
        y,
        width: barWidth,
        height: barHeight,
        label: d.label,
        total: d.total,
        centerX: x + barWidth / 2
      };
    });

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map(r => ({
      y: PAD.top + cH - r * cH,
      val: Math.round(r * maxVal),
    }));

    return { W, H, PAD, cW, cH, bars, yTicks, maxVal };
  }, [data, width, height, isReady]);

  if (!data.length) {
    return (
      <div ref={containerRef} style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b92a5', fontSize: '13px', flexDirection: 'column', gap: '8px' }}>
        <div style={{ fontSize: '32px', opacity: 0.6 }}>📊</div>
        <div style={{ fontWeight: 600, color: '#64748b' }}>Belum ada data</div>
        <div style={{ fontSize: '11px', opacity: 0.8, textAlign: 'center', maxWidth: '200px' }}>Data akan muncul setelah ada aktivitas dalam periode yang dipilih</div>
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

  const { W, H, PAD, cW, cH, bars, yTicks } = chartData;
  const gradId = `bg${color.replace(/[^a-z0-9]/gi, '')}`;

  return (
    <div ref={containerRef} style={{ width: '100%', position: 'relative' }} onMouseLeave={() => setTooltip(null)}>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
      
      {/* Tooltip positioned outside SVG */}
      {tooltip && (
        <div
          style={{
            position: 'absolute',
            left: Math.min(Math.max(tooltip.x - 60, 10), width - 130),
            top: tooltip.y,
            background: '#1e293b',
            color: '#fff',
            padding: tooltip.isOthers ? '12px 16px' : '8px 12px',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: '600',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 1000,
            pointerEvents: 'none',
            minWidth: tooltip.isOthers ? '200px' : '120px',
            maxWidth: '250px'
          }}
        >
          {tooltip.isOthers ? (
            <div>
              <div style={{ marginBottom: '8px', borderBottom: '1px solid #475569', paddingBottom: '6px' }}>
                {tooltip.total.toLocaleString('id')} {label}
              </div>
              <div style={{ fontSize: '11px', color: '#cbd5e1', lineHeight: '1.4' }}>
                Klik untuk melihat detail lengkap semua item yang digabung
              </div>
            </div>
          ) : (
            `${tooltip.total.toLocaleString('id')} ${label}`
          )}
        </div>
      )}
      
      <svg width={W} height={H} style={{ display: 'block', width: '100%', height }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.8" />
            <stop offset="100%" stopColor={color} stopOpacity="0.6" />
          </linearGradient>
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

        {/* Bars */}
        {bars.map((bar, i) => {
          const isHovered = tooltip?.label === bar.label;
          
          return (
            <g key={i}>
              {/* Bar */}
              <rect
                x={bar.x}
                y={bar.y}
                width={bar.width}
                height={bar.height}
                fill={`url(#${gradId})`}
                stroke={color}
                strokeWidth="1"
                rx="4"
                style={{ 
                  cursor: 'pointer',
                  filter: isHovered ? 'brightness(1.1)' : 'none',
                  transition: 'filter 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  const rect = containerRef.current.getBoundingClientRect();
                  const tooltipData = {
                    ...bar,
                    x: e.clientX - rect.left,
                    y: Math.max(50, e.clientY - rect.top - 40), // Prevent header collision
                    isOthers: bar.label.includes('Lainnya')
                  };
                  setTooltip(tooltipData);
                }}
                onMouseLeave={() => setTooltip(null)}
                onClick={() => {
                  if (bar.label.includes('Lainnya') && onOthersClick) {
                    onOthersClick(bar);
                  }
                }}
              />
              
              {/* X-axis labels */}
              <text 
                x={bar.centerX} 
                y={PAD.top + cH + 20} 
                textAnchor="middle" 
                fontSize="10" 
                fill="#64748b"
                fontWeight="500"
              >
                {bar.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}