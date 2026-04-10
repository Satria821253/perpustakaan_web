import { useState } from 'react';

export default function RankingChart({ data = [], title, icon, color, valueKey, suffix = '', maxItems = 5 }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  // Debug log untuk melihat data
  console.log(`🔍 RankingChart ${title} data:`, data.slice(0, 2));

  const getInitials = (title) => title.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const getRankColor = (i) => {
    if (i === 0) return '#d97706'; // Gold
    if (i === 1) return '#6b7280'; // Silver  
    if (i === 2) return '#b45309'; // Bronze
    return '#b0b7c3'; // Default
  };

  const maxValue = Math.max(...data.map(item => Number(item[valueKey])), 1);

  if (!data.length) {
    return (
      <div style={{ textAlign: "center", padding: "40px 20px", color: "#8b92a5" }}>
        <div style={{ fontSize: "32px", marginBottom: "12px" }}>{icon}</div>
        <div style={{ fontSize: "14px", fontWeight: 600, color: "#1a1d23", marginBottom: "4px" }}>Belum Ada Data</div>
        <div style={{ fontSize: "12px" }}>Data {title.toLowerCase()} akan muncul di sini</div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      {data.slice(0, maxItems).map((book, i) => {
        const percentage = (Number(book[valueKey]) / maxValue) * 100;
        const isHovered = hoveredIndex === i;
        
        return (
          <div 
            key={i} 
            style={{ 
              display: "flex", 
              alignItems: "center", 
              gap: "12px", 
              padding: "12px", 
              borderRadius: "10px", 
              background: isHovered ? "#f8fafc" : "#f9fafb", 
              border: `1px solid ${isHovered ? "#e2e8f0" : "#f3f4f6"}`,
              cursor: "pointer",
              transition: "all 0.2s ease",
              transform: isHovered ? "translateY(-1px)" : "translateY(0)",
              boxShadow: isHovered ? "0 4px 12px rgba(0,0,0,0.05)" : "none"
            }}
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            {/* Rank Badge */}
            <div style={{ 
              fontSize: "13px", 
              fontWeight: 700, 
              color: getRankColor(i), 
              minWidth: "24px",
              textAlign: "center"
            }}>
              #{i + 1}
            </div>

            {/* Book Cover */}
            <div style={{ 
              width: "36px", 
              height: "48px", 
              borderRadius: "6px", 
              background: book.cover_image ? `#f3f4f6` : `linear-gradient(135deg, ${color}, ${color}cc)`, 
              display: "flex", 
              alignItems: "center", 
              justifyContent: "center", 
              fontSize: "12px", 
              fontWeight: 700, 
              color: book.cover_image ? "transparent" : "white",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
              position: "relative",
              overflow: "hidden"
            }}>
              {/* Debug log untuk setiap buku */}
              {book.judul && book.judul.includes('One Piece') && console.log('🖼️ One Piece cover:', {
                judul: book.judul,
                cover_image: book.cover_image,
                fullUrl: book.cover_image ? `http://localhost:5000${book.cover_image}` : null
              })}
              
              {book.cover_image ? (
                <img 
                  src={book.cover_image.startsWith('http') ? book.cover_image : `http://localhost:5000${book.cover_image}`}
                  alt={book.judul}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderRadius: "6px"
                  }}
                  onLoad={() => console.log('✅ Image loaded:', book.judul)}
                  onError={(e) => {
                    console.log('❌ Image error for:', book.judul, book.cover_image);
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              
              <div style={{
                position: book.cover_image ? "absolute" : "static",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                display: book.cover_image ? "none" : "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "12px",
                fontWeight: 700,
                color: "white"
              }}>
                {getInitials(book.judul)}
              </div>
            </div>

            {/* Book Info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ 
                fontSize: "13.5px", 
                fontWeight: 600, 
                color: "#1a1d23", 
                marginBottom: "2px",
                whiteSpace: "nowrap", 
                overflow: "hidden", 
                textOverflow: "ellipsis" 
              }}>
                {book.judul}
              </div>
              <div style={{ 
                fontSize: "11.5px", 
                color: "#8b92a5", 
                marginBottom: "6px",
                whiteSpace: "nowrap", 
                overflow: "hidden", 
                textOverflow: "ellipsis" 
              }}>
                {book.pengarang}
              </div>
              
              {/* Progress Bar */}
              <div style={{ 
                height: "4px", 
                background: "#f1f5f9", 
                borderRadius: "2px", 
                overflow: "hidden",
                position: "relative"
              }}>
                <div style={{ 
                  height: "100%", 
                  width: `${percentage}%`, 
                  background: color, 
                  borderRadius: "2px",
                  transition: "width 0.3s ease"
                }}></div>
              </div>
            </div>

            {/* Value */}
            <div style={{ 
              display: "flex", 
              flexDirection: "column", 
              alignItems: "flex-end",
              minWidth: "60px"
            }}>
              <div style={{ 
                fontSize: "15px", 
                fontWeight: 700, 
                color: color,
                display: "flex",
                alignItems: "center",
                gap: "4px"
              }}>
                {Number(book[valueKey]).toLocaleString('id')}
              </div>
              <div style={{ 
                fontSize: "10px", 
                color: "#b0b7c3", 
                marginTop: "1px" 
              }}>
                {suffix}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}