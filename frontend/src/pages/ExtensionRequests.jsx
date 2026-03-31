import { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Badge from '../components/Badge';

export default function ExtensionRequests() {
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('pending'); // pending, approved, rejected
  const [processing, setProcessing] = useState(null);

  // Fetch all requests for accurate counts
  const [allRequests, setAllRequests] = useState([]);
  
  useEffect(() => {
    fetchAllRequests();
    
    // Auto refresh every 10 seconds
    const interval = setInterval(() => {
      fetchAllRequests();
    }, 10000);
    
    return () => clearInterval(interval);
  }, []);
  
  const fetchAllRequests = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/borrowings/extension-requests`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error('Failed to fetch requests');

      const data = await response.json();
      setAllRequests(data.requests || []);
    } catch (error) {
      console.error('Error fetching all requests:', error);
    }
  };
  
  useEffect(() => {
    fetchRequests();
  }, [filter]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      // Fetch all requests to get accurate counts
      const response = await fetch(`http://localhost:5000/api/borrowings/extension-requests`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error('Failed to fetch requests');

      const data = await response.json();
      const allRequests = data.requests || [];
      
      // Filter based on current filter
      const filteredRequests = allRequests.filter(r => r.status === filter);
      setRequests(filteredRequests);
      
    } catch (error) {
      console.error('Error fetching requests:', error);
      alert('Gagal mengambil data request perpanjangan');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId) => {
    if (!confirm('Setujui request perpanjangan ini?')) return;

    try {
      setProcessing(requestId);
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/borrowings/extension-approve/${requestId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ action: 'approve' })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to approve');
      }

      const result = await response.json();
      alert(`Request perpanjangan disetujui! Durasi tambahan: ${result.durasi_tambahan || '7 hari'}`);
      
      // Refresh data
      await fetchRequests();
    } catch (error) {
      console.error('Error approving request:', error);
      alert(error.message);
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (requestId) => {
    const reason = prompt('Alasan penolakan:');
    if (!reason) return;

    try {
      setProcessing(requestId);
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/borrowings/extension-approve/${requestId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          action: 'reject',
          rejection_reason: reason
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to reject');
      }

      alert('Request perpanjangan ditolak');
      
      // Refresh data
      await fetchRequests();
    } catch (error) {
      console.error('Error rejecting request:', error);
      alert(error.message);
    } finally {
      setProcessing(null);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  };

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getAvatarColor = (name) => {
    const colors = ['#3b82f6', '#10b981', '#8b5cf6', '#ec4899', '#f59e0b', '#06b6d4'];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  const renderAvatar = (name, photo, size = 36) => {
    if (photo) {
      return (
        <div style={{
          width: size,
          height: size,
          borderRadius: '50%',
          overflow: 'hidden',
          flexShrink: 0,
          border: '2px solid #e8eaed'
        }}>
          <img 
            src={photo.startsWith('http') ? photo : `http://localhost:5000${photo}`}
            alt={name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={(e) => {
              e.target.style.display = 'none';
              const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
              e.target.parentElement.innerHTML = `<div style="width:100%;height:100%;background:${getAvatarColor(name)};display:flex;align-items:center;justify-content:center;color:white;font-weight:700;font-size:${size * 0.38}px">${initials}</div>`;
            }}
          />
        </div>
      );
    }
    
    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    return (
      <div style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: getAvatarColor(name),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontWeight: 700,
        fontSize: size * 0.38,
        flexShrink: 0
      }}>
        {initials}
      </div>
    );
  };

  const calculateNewDate = (tanggalKembali, durasiHari) => {
    const date = new Date(tanggalKembali);
    date.setDate(date.getDate() + durasiHari);
    return formatDate(date);
  };

  // Count by status from all requests
  const pendingCount = allRequests.filter(r => r.status === 'pending').length;
  const approvedCount = allRequests.filter(r => r.status === 'approved').length;
  const rejectedCount = allRequests.filter(r => r.status === 'rejected').length;

  return (
    <DashboardLayout title="Request Perpanjangan">
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 600, color: '#1a1d23', marginBottom: '8px' }}>
          Request Perpanjangan
        </h2>
        <p style={{ fontSize: '14px', color: '#8b92a5' }}>
          Kelola permintaan perpanjangan dari anggota
        </p>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <Card>
          <div style={{ padding: '16px' }}>
            <div style={{ fontSize: '13px', color: '#8b92a5', marginBottom: '8px' }}>Menunggu</div>
            <div style={{ fontSize: '32px', fontWeight: 700, color: '#f59e0b' }}>{pendingCount}</div>
          </div>
        </Card>
        <Card>
          <div style={{ padding: '16px' }}>
            <div style={{ fontSize: '13px', color: '#8b92a5', marginBottom: '8px' }}>Disetujui</div>
            <div style={{ fontSize: '32px', fontWeight: 700, color: '#10b981' }}>{approvedCount}</div>
          </div>
        </Card>
        <Card>
          <div style={{ padding: '16px' }}>
            <div style={{ fontSize: '13px', color: '#8b92a5', marginBottom: '8px' }}>Ditolak</div>
            <div style={{ fontSize: '32px', fontWeight: 700, color: '#ef4444' }}>{rejectedCount}</div>
          </div>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <button
          onClick={() => setFilter('pending')}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            border: 'none',
            background: filter === 'pending' ? '#f59e0b' : '#f3f4f6',
            color: filter === 'pending' ? 'white' : '#6b7280',
            fontSize: '14px',
            fontWeight: 500,
            cursor: 'pointer',
            fontFamily: 'inherit'
          }}
        >
          Menunggu ({pendingCount})
        </button>
        <button
          onClick={() => setFilter('approved')}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            border: 'none',
            background: filter === 'approved' ? '#10b981' : '#f3f4f6',
            color: filter === 'approved' ? 'white' : '#6b7280',
            fontSize: '14px',
            fontWeight: 500,
            cursor: 'pointer',
            fontFamily: 'inherit'
          }}
        >
          Disetujui ({approvedCount})
        </button>
        <button
          onClick={() => setFilter('rejected')}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            border: 'none',
            background: filter === 'rejected' ? '#ef4444' : '#f3f4f6',
            color: filter === 'rejected' ? 'white' : '#6b7280',
            fontSize: '14px',
            fontWeight: 500,
            cursor: 'pointer',
            fontFamily: 'inherit'
          }}
        >
          Ditolak ({rejectedCount})
        </button>
      </div>

      {/* Requests Table */}
      <Card>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#8b92a5' }}>
            Memuat data...
          </div>
        ) : requests.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#8b92a5' }}>
            Tidak ada request {filter === 'pending' ? 'menunggu' : filter === 'approved' ? 'disetujui' : 'ditolak'}
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #f3f4f6' }}>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: '#8b92a5', textTransform: 'uppercase' }}>Anggota</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: '#8b92a5', textTransform: 'uppercase' }}>Judul Buku</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: '#8b92a5', textTransform: 'uppercase' }}>Tgl Pinjam</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: '#8b92a5', textTransform: 'uppercase' }}>Jatuh Tempo</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '12px', fontWeight: 600, color: '#8b92a5', textTransform: 'uppercase' }}>Perpanjangan</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: '#8b92a5', textTransform: 'uppercase' }}>Request</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '12px', fontWeight: 600, color: '#8b92a5', textTransform: 'uppercase' }}>Status</th>
                {filter === 'pending' && (
                  <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '12px', fontWeight: 600, color: '#8b92a5', textTransform: 'uppercase' }}>Aksi</th>
                )}
              </tr>
            </thead>
            <tbody>
              {requests.map((request, index) => {
                const hasDenda = request.denda > 0 && !request.denda_dibayar;
                const isMaxExtension = request.jumlah_perpanjangan >= 3;
                const canApprove = !hasDenda && !isMaxExtension;
                const durasiHari = request.durasi_hari || 7;
                const perpanjanganTerpakai = durasiHari / 7;

                return (
                  <tr 
                    key={request.id}
                    style={{ 
                      borderBottom: index < requests.length - 1 ? '1px solid #f9fafb' : 'none',
                      background: 'transparent',
                      transition: 'background 0.15s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#f9fafb'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {renderAvatar(request.user_nama, request.photo_profile, 36)}
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: 500, color: '#1a1d23' }}>
                            {request.user_nama}
                          </div>
                          <div style={{ fontSize: '12px', color: '#8b92a5' }}>
                            {request.nomor_anggota}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ fontSize: '14px', fontWeight: 500, color: '#1a1d23', marginBottom: '4px' }}>
                        {request.book_judul}
                      </div>
                      {request.reason && (
                        <div style={{ fontSize: '12px', color: '#8b92a5', fontStyle: 'italic' }}>
                          "{request.reason}"
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '13px', color: '#6b7280' }}>
                      {formatDate(request.tanggal_pinjam)}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ fontSize: '13px', fontWeight: 500, color: '#1a1d23' }}>
                        {formatDate(request.tanggal_kembali)}
                      </div>
                      <div style={{ fontSize: '12px', color: '#10b981', marginTop: '2px' }}>
                        → {calculateNewDate(request.tanggal_kembali, durasiHari)}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '4px 10px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: 600,
                        background: request.jumlah_perpanjangan >= 3 ? '#fee2e2' : '#f0fdf4',
                        color: request.jumlah_perpanjangan >= 3 ? '#dc2626' : '#16a34a'
                      }}>
                        {request.jumlah_perpanjangan}/3
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ fontSize: '13px', color: '#1a1d23' }}>
                        {formatDate(request.created_at)}
                      </div>
                      <div style={{ fontSize: '12px', color: '#8b92a5' }}>
                        {formatTime(request.created_at)}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                      {hasDenda ? (
                        <Badge variant="danger" size="sm">
                          ⚠️ Denda Rp {request.denda.toLocaleString('id')}
                        </Badge>
                      ) : isMaxExtension ? (
                        <Badge variant="danger" size="sm">
                          ❌ Batas Max
                        </Badge>
                      ) : request.status === 'approved' ? (
                        <Badge variant="success" size="sm">
                          ✅ Disetujui
                        </Badge>
                      ) : request.status === 'rejected' ? (
                        <Badge variant="danger" size="sm">
                          ❌ Ditolak
                        </Badge>
                      ) : (
                        <Badge variant="warning" size="sm">
                          ⏳ Menunggu
                        </Badge>
                      )}
                    </td>
                    {filter === 'pending' && (
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                          <button
                            onClick={() => handleApprove(request.id)}
                            disabled={!canApprove || processing === request.id}
                            style={{
                              padding: '6px 14px',
                              borderRadius: '6px',
                              border: 'none',
                              background: canApprove ? '#10b981' : '#d1d5db',
                              color: 'white',
                              fontSize: '13px',
                              fontWeight: 500,
                              cursor: canApprove ? 'pointer' : 'not-allowed',
                              fontFamily: 'inherit',
                              opacity: processing === request.id ? 0.5 : 1
                            }}
                          >
                            {processing === request.id ? 'Proses...' : 'Setuju'}
                          </button>
                          <button
                            onClick={() => handleReject(request.id)}
                            disabled={processing === request.id}
                            style={{
                              padding: '6px 14px',
                              borderRadius: '6px',
                              border: '1px solid #e5e7eb',
                              background: 'white',
                              color: '#6b7280',
                              fontSize: '13px',
                              fontWeight: 500,
                              cursor: 'pointer',
                              fontFamily: 'inherit',
                              opacity: processing === request.id ? 0.5 : 1
                            }}
                          >
                            Tolak
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>
    </DashboardLayout>
  );
}
