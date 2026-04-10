import React, { useState, useMemo, useCallback } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useDebounce } from '../hooks/useDebounce';
import { useDendaAktif } from '../hooks/useDendaAktif';

export default function DendaAktif() {
  const {
    loading,
    error,
    stats,
    bayarDenda,
    getPaymentMethods,
    getFineStatus,
    filterDendaAktif
  } = useDendaAktif();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('denda');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedItems, setSelectedItems] = useState([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedDenda, setSelectedDenda] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('tunai');
  const [paymentNote, setPaymentNote] = useState('');

  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const paymentMethods = getPaymentMethods();

  const filteredData = useMemo(() => {
    return filterDendaAktif(debouncedSearchTerm, statusFilter, sortBy);
  }, [filterDendaAktif, debouncedSearchTerm, statusFilter, sortBy]);

  const handleSelectAll = useCallback((checked) => {
    if (checked) {
      setSelectedItems(filteredData.map(item => item.id));
    } else {
      setSelectedItems([]);
    }
  }, [filteredData]);

  const handleSelectItem = useCallback((id, checked) => {
    if (checked) {
      setSelectedItems(prev => [...prev, id]);
    } else {
      setSelectedItems(prev => prev.filter(item => item !== id));
    }
  }, []);

  const handlePayment = useCallback(async () => {
    if (!selectedDenda || !paymentAmount) return;
    
    try {
      await bayarDenda(selectedDenda.id, {
        amount: parseFloat(paymentAmount),
        method: paymentMethod,
        note: paymentNote
      });
      
      setShowPaymentModal(false);
      setSelectedDenda(null);
      setPaymentAmount('');
      setPaymentNote('');
      alert('Pembayaran berhasil diproses!');
    } catch (err) {
      alert('Gagal memproses pembayaran: ' + (err.response?.data?.message || err.message));
    }
  }, [selectedDenda, paymentAmount, paymentMethod, paymentNote, bayarDenda]);

  const getSeverityColor = (item) => {
    const status = getFineStatus(item);
    return status.color;
  };

  if (loading) {
    return (
      <DashboardLayout title="Denda Aktif">
        <div style={{ textAlign: 'center', padding: '60px', color: '#8b92a5' }}>
          <div style={{ fontSize: '32px', marginBottom: '16px' }}>💰</div>
          <div>Memuat data denda...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout title="Denda Aktif">
        <div style={{ textAlign: 'center', padding: '60px', color: '#ef4444' }}>
          <div style={{ fontSize: '32px', marginBottom: '16px' }}>❌</div>
          <div>{error}</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Denda Aktif">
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
            Denda Aktif
          </h1>
          <p style={{ fontSize: '14px', color: '#8b92a5', margin: '4px 0 0' }}>
            Kelola pembayaran denda dan kasus buku
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button
            onClick={() => window.print()}
            style={{
              background: '#10b981',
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
            🖨️ Print Laporan
          </button>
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
          <div style={{ fontSize: '24px', marginBottom: '8px' }}>💰</div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#ef4444' }}>
            Rp {stats.totalNominal?.toLocaleString('id') || 0}
          </div>
          <div style={{ fontSize: '12px', color: '#8b92a5' }}>Total Denda</div>
        </div>

        <div style={{
          background: '#fff',
          border: '1px solid #e8eaed',
          borderRadius: '12px',
          padding: '20px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px', marginBottom: '8px' }}>📋</div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#f59e0b' }}>
            {stats.totalDenda || 0}
          </div>
          <div style={{ fontSize: '12px', color: '#8b92a5' }}>Total Kasus</div>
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
            {stats.dendaTerbayar || 0}
          </div>
          <div style={{ fontSize: '12px', color: '#8b92a5' }}>Sudah Bayar</div>
        </div>

        <div style={{
          background: '#fff',
          border: '1px solid #e8eaed',
          borderRadius: '12px',
          padding: '20px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px', marginBottom: '8px' }}>⏰</div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#ef4444' }}>
            {stats.dendaBelumBayar || 0}
          </div>
          <div style={{ fontSize: '12px', color: '#8b92a5' }}>Belum Bayar</div>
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
          <div style={{ flex: 1, minWidth: '300px' }}>
            <input
              type="text"
              placeholder="Cari nama anggota, nomor anggota, atau judul buku..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #e8eaed',
                borderRadius: '8px',
                fontSize: '14px'
              }}
            />
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                padding: '8px 12px',
                border: '1px solid #e8eaed',
                borderRadius: '8px',
                fontSize: '14px',
                marginRight: '8px'
              }}
            >
              <option value="all">Semua Status</option>
              <option value="active">Aktif</option>
              <option value="late">Terlambat</option>
              <option value="overdue">Sangat Terlambat</option>
              <option value="paid">Lunas</option>
            </select>
          </div>

          <div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                padding: '8px 12px',
                border: '1px solid #e8eaed',
                borderRadius: '8px',
                fontSize: '14px'
              }}
            >
              <option value="denda">Urutkan: Nominal Denda</option>
              <option value="nama">Urutkan: Nama</option>
              <option value="tanggal">Urutkan: Tanggal</option>
              <option value="status">Urutkan: Status</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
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
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1a1d23', margin: 0 }}>
              Daftar Denda Aktif ({filteredData.length})
            </h3>
            
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
              <input
                type="checkbox"
                checked={selectedItems.length === filteredData.length && filteredData.length > 0}
                onChange={(e) => handleSelectAll(e.target.checked)}
              />
              Pilih Semua
            </label>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          {filteredData.length === 0 ? (
            <div style={{ 
              textAlign: 'center', 
              padding: '40px 20px',
              color: '#8b92a5'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎉</div>
              <div style={{ fontSize: '16px', fontWeight: '500', marginBottom: '8px' }}>
                Tidak ada denda aktif
              </div>
              <div style={{ fontSize: '14px' }}>
                Semua denda telah dibayar lunas
              </div>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f9fafb' }}>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
                    <input type="checkbox" />
                  </th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
                    Anggota
                  </th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
                    Buku
                  </th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
                    Kategori
                  </th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
                    Jatuh Tempo
                  </th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
                    Total Denda
                  </th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <td style={{ padding: '12px' }}>
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(item.id)}
                        onChange={(e) => handleSelectItem(item.id, e.target.checked)}
                      />
                    </td>
                    
                    <td style={{ padding: '12px' }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: '500', color: '#1a1d23' }}>
                          {item.anggota_nama}
                        </div>
                        <div style={{ fontSize: '12px', color: '#8b92a5' }}>
                          {item.nomor_anggota}
                        </div>
                      </div>
                    </td>
                    
                    <td style={{ padding: '12px' }}>
                      <div style={{ fontSize: '14px', color: '#1a1d23' }}>
                        {item.judul}
                      </div>
                    </td>
                    
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        background: getSeverityColor(item),
                        color: '#fff',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontWeight: '500'
                      }}>
                        {getFineStatus(item).label}
                      </span>
                    </td>
                    
                    <td style={{ padding: '12px' }}>
                      <div style={{ fontSize: '14px', color: '#1a1d23' }}>
                        {new Date(item.tanggal_kembali).toLocaleDateString('id-ID')}
                      </div>
                    </td>
                    
                    <td style={{ padding: '12px' }}>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#ef4444' }}>
                        Rp {item.denda?.toLocaleString('id') || 0}
                      </div>
                    </td>
                    
                    <td style={{ padding: '12px' }}>
                      <button
                        onClick={() => {
                          setSelectedDenda(item);
                          setPaymentAmount(item.denda?.toString() || '0');
                          setShowPaymentModal(true);
                        }}
                        style={{
                          background: '#10b981',
                          color: '#fff',
                          border: 'none',
                          padding: '6px 12px',
                          borderRadius: '4px',
                          fontSize: '12px',
                          cursor: 'pointer'
                        }}
                      >
                        💳 Bayar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && selectedDenda && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#fff',
            borderRadius: '12px',
            padding: '24px',
            width: '90%',
            maxWidth: '500px'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>
              Proses Pembayaran Denda
            </h3>
            
            <div style={{ marginBottom: '16px', padding: '16px', background: '#f9fafb', borderRadius: '8px' }}>
              <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                {selectedDenda.anggota_nama} ({selectedDenda.nomor_anggota})
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px' }}>
                Buku: {selectedDenda.judul_buku}
              </div>
              <div style={{ fontSize: '16px', fontWeight: '600', color: '#ef4444' }}>
                Total Denda: Rp {selectedDenda.denda?.toLocaleString('id') || 0}
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '12px', fontWeight: '500', color: '#6b7280', display: 'block', marginBottom: '4px' }}>
                Jumlah Pembayaran
              </label>
              <input
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #e8eaed',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '12px', fontWeight: '500', color: '#6b7280', display: 'block', marginBottom: '4px' }}>
                Metode Pembayaran
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #e8eaed',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              >
                {paymentMethods.map(method => (
                  <option key={method.value} value={method.value}>
                    {method.icon} {method.label}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{ fontSize: '12px', fontWeight: '500', color: '#6b7280', display: 'block', marginBottom: '4px' }}>
                Catatan (Opsional)
              </label>
              <textarea
                value={paymentNote}
                onChange={(e) => setPaymentNote(e.target.value)}
                placeholder="Tambahkan catatan pembayaran..."
                rows={3}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #e8eaed',
                  borderRadius: '8px',
                  fontSize: '14px',
                  resize: 'vertical'
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setShowPaymentModal(false);
                  setSelectedDenda(null);
                  setPaymentAmount('');
                  setPaymentNote('');
                }}
                style={{
                  background: '#f3f4f6',
                  color: '#6b7280',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                Batal
              </button>
              <button
                onClick={handlePayment}
                disabled={!paymentAmount || parseFloat(paymentAmount) <= 0}
                style={{
                  background: '#10b981',
                  color: '#fff',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  opacity: (!paymentAmount || parseFloat(paymentAmount) <= 0) ? 0.5 : 1
                }}
              >
                💳 Proses Pembayaran
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}