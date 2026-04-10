export default function Pagination({ 
  currentPage, 
  totalPages, 
  totalItems, 
  itemsPerPage, 
  onPageChange,
  showInfo = true 
}) {
  if (totalPages <= 1) return null;

  const getVisiblePages = () => {
    const delta = 2;
    const range = [];
    const rangeWithDots = [];

    for (let i = Math.max(2, currentPage - delta); 
         i <= Math.min(totalPages - 1, currentPage + delta); 
         i++) {
      range.push(i);
    }

    if (currentPage - delta > 2) {
      rangeWithDots.push(1, '...');
    } else {
      rangeWithDots.push(1);
    }

    rangeWithDots.push(...range);

    if (currentPage + delta < totalPages - 1) {
      rangeWithDots.push('...', totalPages);
    } else {
      rangeWithDots.push(totalPages);
    }

    return rangeWithDots;
  };

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 20px',
      borderTop: '1px solid #f3f4f6',
      background: '#fff'
    }}>
      {showInfo && (
        <div style={{
          fontSize: '12px',
          color: '#6b7280'
        }}>
          Menampilkan <strong>{startItem}</strong> - <strong>{endItem}</strong> dari <strong>{totalItems}</strong> item
        </div>
      )}

      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '4px'
      }}>
        {/* Previous Button */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          style={{
            padding: '6px 12px',
            border: '1px solid #e5e7eb',
            borderRadius: '6px',
            background: '#fff',
            color: currentPage === 1 ? '#9ca3af' : '#374151',
            fontSize: '12px',
            cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit'
          }}
        >
          ← Prev
        </button>

        {/* Page Numbers */}
        {getVisiblePages().map((page, index) => (
          <button
            key={index}
            onClick={() => typeof page === 'number' && onPageChange(page)}
            disabled={page === '...'}
            style={{
              padding: '6px 10px',
              border: '1px solid #e5e7eb',
              borderRadius: '6px',
              background: page === currentPage ? '#2563eb' : '#fff',
              color: page === currentPage ? '#fff' : page === '...' ? '#9ca3af' : '#374151',
              fontSize: '12px',
              cursor: page === '...' ? 'default' : 'pointer',
              fontFamily: 'inherit',
              minWidth: '32px'
            }}
          >
            {page}
          </button>
        ))}

        {/* Next Button */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          style={{
            padding: '6px 12px',
            border: '1px solid #e5e7eb',
            borderRadius: '6px',
            background: '#fff',
            color: currentPage === totalPages ? '#9ca3af' : '#374151',
            fontSize: '12px',
            cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit'
          }}
        >
          Next →
        </button>
      </div>
    </div>
  );
}