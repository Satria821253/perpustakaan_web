import React from 'react';

const NotificationCard = ({ 
  notification, 
  onMarkAsRead, 
  onDelete, 
  onClick 
}) => {
  const getTypeIcon = (type) => {
    switch (type) {
      case 'reminder': return '⏰';
      case 'denda': return '💰';
      case 'info': return 'ℹ️';
      case 'point': return '⭐';
      case 'system': return '⚙️';
      default: return '📢';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'reminder': return '#f59e0b';
      case 'denda': return '#ef4444';
      case 'info': return '#3b82f6';
      case 'point': return '#10b981';
      case 'system': return '#6b7280';
      default: return '#8b5cf6';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Baru saja';
    } else if (diffInHours < 24) {
      return `${diffInHours} jam yang lalu`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      if (diffInDays === 1) {
        return 'Kemarin';
      } else if (diffInDays < 7) {
        return `${diffInDays} hari yang lalu`;
      } else {
        return date.toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        });
      }
    }
  };

  return (
    <div 
      className={`notification-card ${!notification.is_read ? 'unread' : ''}`}
      onClick={() => onClick && onClick(notification)}
      style={{
        background: '#fff',
        border: `1px solid ${!notification.is_read ? '#e5e7eb' : '#f3f4f6'}`,
        borderLeft: `4px solid ${getTypeColor(notification.type)}`,
        borderRadius: '12px',
        padding: '16px',
        marginBottom: '12px',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        position: 'relative',
        boxShadow: !notification.is_read ? '0 2px 8px rgba(0,0,0,0.1)' : '0 1px 3px rgba(0,0,0,0.05)'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-1px)';
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = !notification.is_read ? '0 2px 8px rgba(0,0,0,0.1)' : '0 1px 3px rgba(0,0,0,0.05)';
      }}
    >
      {/* Unread indicator */}
      {!notification.is_read && (
        <div style={{
          position: 'absolute',
          top: '12px',
          right: '12px',
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          background: '#3b82f6'
        }} />
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '8px' }}>
        <div style={{
          fontSize: '20px',
          minWidth: '24px',
          textAlign: 'center'
        }}>
          {getTypeIcon(notification.type)}
        </div>
        
        <div style={{ flex: 1 }}>
          <div style={{
            fontSize: '14px',
            fontWeight: !notification.is_read ? '600' : '500',
            color: '#1a1d23',
            marginBottom: '4px',
            lineHeight: '1.4'
          }}>
            {notification.title}
          </div>
          
          <div style={{
            fontSize: '13px',
            color: '#6b7280',
            lineHeight: '1.4'
          }}>
            {notification.message}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: '12px'
      }}>
        <div style={{
          fontSize: '12px',
          color: '#9ca3af',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span>{formatDate(notification.created_at)}</span>
          <span style={{
            background: getTypeColor(notification.type),
            color: '#fff',
            padding: '2px 6px',
            borderRadius: '4px',
            fontSize: '10px',
            fontWeight: '500',
            textTransform: 'uppercase'
          }}>
            {notification.type}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          {!notification.is_read && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onMarkAsRead(notification.id);
              }}
              style={{
                background: 'none',
                border: 'none',
                color: '#3b82f6',
                fontSize: '12px',
                cursor: 'pointer',
                padding: '4px 8px',
                borderRadius: '4px',
                fontWeight: '500'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = '#eff6ff';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'none';
              }}
            >
              Tandai Dibaca
            </button>
          )}
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(notification.id);
            }}
            style={{
              background: 'none',
              border: 'none',
              color: '#ef4444',
              fontSize: '12px',
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: '4px',
              fontWeight: '500'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#fef2f2';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'none';
            }}
          >
            Hapus
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationCard;