export default function SkeletonLoader({ width = '100%', height = '20px', borderRadius = '4px', className = '' }) {
  return (
    <div 
      className={`skeleton-loader ${className}`}
      style={{
        width,
        height,
        borderRadius,
        background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
        backgroundSize: '200% 100%',
        animation: 'skeleton-loading 1.5s infinite'
      }}
    >
      <style>{`
        @keyframes skeleton-loading {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}

export function ChartSkeleton({ height = 200 }) {
  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <SkeletonLoader width="120px" height="16px" />
        <SkeletonLoader width="80px" height="12px" />
      </div>
      <SkeletonLoader width="100%" height={`${height}px`} borderRadius="8px" />
    </div>
  );
}

export function StatsSkeleton() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
      {[1, 2, 3, 4].map(i => (
        <div key={i} style={{ background: '#fff', border: '1px solid #e8eaed', borderRadius: '12px', padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <SkeletonLoader width="40px" height="40px" borderRadius="10px" />
          <div style={{ flex: 1 }}>
            <SkeletonLoader width="60px" height="20px" borderRadius="4px" />
            <div style={{ marginTop: '8px' }}>
              <SkeletonLoader width="80px" height="12px" borderRadius="4px" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}