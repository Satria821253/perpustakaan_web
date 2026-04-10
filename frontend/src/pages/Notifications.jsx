import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useNotifications } from '../hooks/useNotifications';
import NotificationCard from '../components/notifications/NotificationCard';

export default function Notifications() {
  const {
    notifications,
    loading,
    error,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    getNotificationTypes,
    filterNotifications
  } = useNotifications();

  const [selectedType, setSelectedType] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  const filteredNotifications = filterNotifications(selectedType, selectedStatus);

  if (loading) {
    return (
      <DashboardLayout title="Notifikasi">
        <div style={{ textAlign: 'center', padding: '60px', color: '#8b92a5' }}>
          <div style={{ fontSize: '32px', marginBottom: '16px' }}>🔔</div>
          <div>Memuat notifikasi...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout title="Notifikasi">
        <div style={{ textAlign: 'center', padding: '60px', color: '#ef4444' }}>
          <div style={{ fontSize: '32px', marginBottom: '16px' }}>❌</div>
          <div>{error}</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Notifikasi">
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1a1d23', margin: 0 }}>
            Notifikasi
          </h1>
          <p style={{ fontSize: '14px', color: '#8b92a5', margin: '4px 0 0' }}>
            Kelola semua notifikasi sistem dan pengingat
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              style={{
                background: '#3b82f6',
                color: '#fff',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              ✓ Tandai Semua Dibaca
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '16px', 
        marginBottom: '24px' 
      }}>
        <div style={{
          background: '#fff',
          border: '1px solid #e8eaed',
          borderRadius: '12px',
          padding: '20px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px', marginBottom: '8px' }}>📬</div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#1a1d23' }}>
            {notifications.length}
          </div>
          <div style={{ fontSize: '12px', color: '#8b92a5' }}>Total Notifikasi</div>
        </div>

        <div style={{
          background: '#fff',
          border: '1px solid #e8eaed',
          borderRadius: '12px',
          padding: '20px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px', marginBottom: '8px' }}>🔔</div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#3b82f6' }}>
            {unreadCount}
          </div>
          <div style={{ fontSize: '12px', color: '#8b92a5' }}>Belum Dibaca</div>
        </div>

        <div style={{
          background: '#fff',
          border: '1px solid #e8eaed',
          borderRadius: '12px',
          padding: '20px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px', marginBottom: '8px' }}>✅</div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#10b981' }}>
            {notifications.length - unreadCount}
          </div>
          <div style={{ fontSize: '12px', color: '#8b92a5' }}>Sudah Dibaca</div>
        </div>
      </div>

      {/* Filters */}
      <div style={{
        background: '#fff',
        border: '1px solid #e8eaed',
        borderRadius: '12px',
        padding: '20px',
        marginBottom: '24px'
      }}>
        <div style={{ 
          display: 'flex', 
          gap: '16px', 
          alignItems: 'center',
          flexWrap: 'wrap'
        }}>
          <div>
            <label style={{ 
              fontSize: '12px', 
              fontWeight: '500', 
              color: '#6b7280',
              display: 'block',
              marginBottom: '4px'
            }}>
              Tipe Notifikasi
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              style={{
                padding: '8px 12px',
                border: '1px solid #e8eaed',
                borderRadius: '8px',
                fontSize: '14px',
                background: '#fff',
                minWidth: '150px'
              }}
            >
              {getNotificationTypes().map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ 
              fontSize: '12px', 
              fontWeight: '500', 
              color: '#6b7280',
              display: 'block',
              marginBottom: '4px'
            }}>
              Status
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              style={{
                padding: '8px 12px',
                border: '1px solid #e8eaed',
                borderRadius: '8px',
                fontSize: '14px',
                background: '#fff',
                minWidth: '120px'
              }}
            >
              <option value="all">Semua</option>
              <option value="unread">Belum Dibaca</option>
              <option value="read">Sudah Dibaca</option>
            </select>
          </div>

          <div style={{ marginLeft: 'auto' }}>
            <div style={{ 
              fontSize: '12px', 
              color: '#6b7280',
              marginBottom: '4px'
            }}>
              Menampilkan {filteredNotifications.length} dari {notifications.length} notifikasi
            </div>
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div style={{
        background: '#fff',
        border: '1px solid #e8eaed',
        borderRadius: '12px',
        overflow: 'hidden'
      }}>
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid #f3f4f6',
          background: '#fafbfc'
        }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1a1d23', margin: 0 }}>
            Daftar Notifikasi
          </h3>
        </div>

        <div style={{ padding: '24px' }}>
          {filteredNotifications.length === 0 ? (
            <div style={{ 
              textAlign: 'center', 
              padding: '40px 20px',
              color: '#8b92a5'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
              <div style={{ fontSize: '16px', fontWeight: '500', marginBottom: '8px' }}>
                Tidak ada notifikasi
              </div>
              <div style={{ fontSize: '14px' }}>
                {selectedType !== 'all' || selectedStatus !== 'all' 
                  ? 'Coba ubah filter untuk melihat notifikasi lainnya'
                  : 'Notifikasi akan muncul di sini ketika ada aktivitas baru'
                }
              </div>
            </div>
          ) : (
            <div>
              {filteredNotifications.map((notification) => (
                <NotificationCard
                  key={notification.id}
                  notification={notification}
                  onMarkAsRead={markAsRead}
                  onDelete={deleteNotification}
                  onClick={(notif) => {
                    if (!notif.is_read) {
                      markAsRead(notif.id);
                    }
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}