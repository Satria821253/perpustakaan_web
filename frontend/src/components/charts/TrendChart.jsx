import { useState, useRef, useEffect } from 'react';

export default function TrendChart({ data = [], color = '#2563eb', height = 240, label = 'total' }) {
  const containerRef = useRef(null);
  const [width, setWidth] = useState(0);
  const [tooltip, setTooltip] = useState(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver(entries => {
      setWidth(entries[0].contentRect.width);
    });
    ro.observe(containerRef.current);
    setWidth(containerRef.current.offsetWidth);
    return () => ro.disconnect();
  }, []);

  if (!data.length) {
    return (
      <div ref={containerRef} style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b92a5', fontSize: '13px' }}>
        Belum ada data tren
      </div>
    );
  }

  const W = width || 600;
  const H = height;
  const PAD = { top: 20, right: 16, bottom: 40, left: 40 };
  const cW = W - PAD.left - PAD.right;
  const cH = H - PAD.top - PAD.bottom;

  const maxVal = Math.max(...data.map(d => Number(d.total)), 1);
  const xStep = cW / Math.max(data.length - 1, 1);

  const pts = data.map((d, i) => ({
    x: PAD.left + (data.length === 1 ? cW / 2 : i * xStep),
    y: PAD.top + cH - (Number(d.total) / maxVal) * cH,
    label: d.label,
    total: Number(d.total),
  }));

  const linePath = pts.map((p, i) => {
    if (i === 0) return `M${p.x},${p.y}`;
    const prev = pts[i - 1];
    const cx = (prev.x + p.x) / 2;
    return `C${cx},${prev.y} ${cx},${p.y} ${p.x},${p.y}`;
  }).join(' ');

  const areaPath = `${linePath} L${pts[pts.length - 1].x},${PAD.top + cH} L${pts[0].x},${PAD.top + cH}Z`;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map(r => ({
    y: PAD.top + cH - r * cH,
    val: Math.round(r * maxVal),
  }));

  const gradId = `tg${color.replace(/[^a-z0-9]/gi, '')}`;

  return (
    <div ref={containerRef} style={{ width: '100%', position: 'relative' }} onMouseLeave={() => setTooltip(null)}>
      {width > 0 && (
        <svg width={W} height={H} style={{ display: 'block', width: '100%', height }}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.18" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Y grid + labels */}
          {yTicks.map((t, i) => (
            <g key={i}>
              <line x1={PAD.left} y1={t.y} x2={PAD.left + cW} y2={t.y}
                stroke={i === 0 ? '#e8eaed' : '#f3f4f6'} strokeWidth="1" />
              <text x={PAD.left - 6} y={t.y + 4} textAnchor="end" fontSize="11" fill="#b0b7c3">
                {t.val}
              </text>
            </g>
          ))}

          {/* Area */}
          <path d={areaPath} fill={`url(#${gradId})`} />

          {/* Line */}
          <path d={linePath} fill="none" stroke={color} strokeWidth="2.5"
            strokeLinecap="round" strokeLinejoin="round" />

          {/* Dots, hit areas, x-labels */}
          {pts.map((p, i) => {
            const hw = data.length === 1 ? cW : xStep;
            const hx = data.length === 1 ? PAD.left : p.x - xStep / 2;
            return (
              <g key={i}>
                <circle cx={p.x} cy={p.y} r={tooltip?.label === p.label ? 6 : 4}
                  fill="#fff" stroke={color} strokeWidth="2.5" style={{ transition: 'r 0.1s' }} />
                <rect x={hx} y={PAD.top} width={hw} height={cH}
                  fill="transparent" style={{ cursor: 'crosshair' }}
                  onMouseEnter={() => setTooltip(p)} />
                <text x={p.x} y={PAD.top + cH + 22} textAnchor="middle" fontSize="11" fill="#8b92a5">
                  {p.label}
                </text>
              </g>
            );
          })}

          {/* Tooltip */}
          {tooltip && (() => {
            const tx = Math.min(Math.max(tooltip.x, PAD.left + 44), W - PAD.right - 44);
            const ty = Math.max(tooltip.y - 36, PAD.top + 2);
            return (
              <g style={{ pointerEvents: 'none' }}>
                <line x1={tooltip.x} y1={PAD.top} x2={tooltip.x} y2={PAD.top + cH}
                  stroke={color} strokeWidth="1" strokeDasharray="4 3" opacity="0.4" />
                <rect x={tx - 44} y={ty - 14} width="88" height="24" rx="6"
                  fill="#1a1d23" opacity="0.92" />
                <text x={tx} y={ty + 3} textAnchor="middle" fontSize="12" fill="#fff" fontWeight="600">
                  {tooltip.total} {label}
                </text>
              </g>
            );
          })()}
        </svg>
      )}
    </div>
  );
}
