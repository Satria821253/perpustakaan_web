import React, { useState, useMemo, useCallback } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useBukuTerlambat } from '../hooks/useBukuTerlambat';
import { useDebounce } from '../hooks/useDebounce';
import VirtualTable from '../components/VirtualTable';

export default function BukuTerlambat() {
  const {
    loading,
    error,
    stats,
    fetchBukuTerlambat,
    kirimPengingat,
    perpanjangBuku,
    tandaiHilang,
    getSeverityLevel,
    filterBukuTerlambat,
    exportData
  } = useBukuTerlambat();

  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const [sortBy, setSortBy] = useState('hari_terlambat');
  const [selectedItems, setSelectedItems] = useState([]);
  const [showExtendModal, setShowExtendModal] = useState(false);
  const [showLostModal, setShowLostModal] = useState(false);
  const [selectedBorrowing, setSelectedBorrowing] = useState(null);
  const [extendDuration, setExtendDuration] = useState(7);
  const [lostReason, setLostReason] = useState('');

  const filteredData = useMemo(() => {
    return filterBukuTerlambat(debouncedSearchTerm, sortBy);
  }, [filterBukuTerlambat, debouncedSearchTerm, sortBy]);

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

  const handleBulkReminder = useCallback(async () => {
    try {
      for (const id of selectedItems) {
        await kirimPengingat(id, 'email');
      }
      setSelectedItems([]);
      alert('Pengingat berhasil dikirim!');
    } catch {
      alert('Gagal mengirim pengingat');
    }
  }, [selectedItems, kirimPengingat]);

  const handleExtend = useCallback(async () => {
    if (!selectedBorrowing) return;
    
    try {
      await perpanjangBuku(selectedBorrowing.id, extendDuration);
      setShowExtendModal(false);
      setSelectedBorrowing(null);
      setExtendDuration(7);
      alert('Buku berhasil diperpanjang!');
    } catch {
      alert('Gagal memperpanjang buku');
    }
  }, [selectedBorrowing, extendDuration, perpanjangBuku]);

  const handleMarkLost = useCallback(async () => {
    if (!selectedBorrowing || !lostReason.trim()) return;
    
    try {
      await tandaiHilang(selectedBorrowing.id, lostReason);
      setShowLostModal(false);
      setSelectedBorrowing(null);
      setLostReason('');
      alert('Buku berhasil ditandai sebagai hilang!');
    } catch {
      alert('Gagal menandai buku sebagai hilang');
    }
  }, [selectedBorrowing, lostReason, tandaiHilang]);

  // Handler untuk row actions
  const handleRowExtend = useCallback((item) => {
    setSelectedBorrowing(item);
    setShowExtendModal(true);
  }, []);

  const handleRowMarkLost = useCallback((item) => {
    setSelectedBorrowing(item);
    setShowLostModal(true);
  }, []);

  const handleRowSendReminder = useCallback((id) => {
    kirimPengingat(id);
  }, [kirimPengingat]);

  if (loading) {
    return (
      <DashboardLayout title="Buku Terlambat">
        <div style={{ textAlign: 'center', padding: '60px', color: '#8b92a5' }}>
          <div style={{ fontSize: '32px', marginBottom: '16px' }}>⏰</div>
          <div>Memuat data buku terlambat...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout title="Buku Terlambat">
        <div style={{ textAlign: 'center', padding: '60px', color: '#ef4444' }}>
          <div style={{ fontSize: '32px', marginBottom: '16px' }}>❌</div>
          <div>{error}</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Buku Terlambat">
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
            Buku Terlambat
          </h1>
          <p style={{ fontSize: '14px', color: '#8b92a5', margin: '4px 0 0' }}>
            Kelola buku yang terlambat dikembalikan dan denda
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button
            onClick={() => exportData('excel')}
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
            📊 Export Excel
          </button>
          
          <button
            onClick={fetchBukuTerlambat}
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
            🔄 Refresh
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
          <div style={{ fontSize: '24px', marginBottom: '8px' }}>⏰</div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#ef4444' }}>
            {stats.totalTerlambat || 0}
          </div>
          <div style={{ fontSize: '12px', color: '#8b92a5' }}>Total Terlambat</div>
        </div>

        <div style={{
          background: '#fff',
          border: '1px solid #e8eaed',
          borderRadius: '12px',
          padding: '20px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px', marginBottom: '8px' }}>💰</div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#f59e0b' }}>
            Rp {(stats.totalDenda || 0).toLocaleString('id')}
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
          <div style={{ fontSize: '24px', marginBottom: '8px' }}>📅</div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#8b5cf6' }}>
            {stats.hariTerlambatRataRata || 0}
          </div>
          <div style={{ fontSize: '12px', color: '#8b92a5' }}>Rata-rata Hari</div>
        </div>
      </div>

      {/* Filters & Actions */}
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
          flexWrap: 'wrap',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flex: 1 }}>
            <div>
              <input
                type="text"
                placeholder="Cari nama anggota, judul buku, atau nomor anggota..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  padding: '8px 12px',
                  border: '1px solid #e8eaed',
                  borderRadius: '8px',
                  fontSize: '14px',
                  minWidth: '300px'
                }}
              />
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
                <option value="hari_terlambat">Urutkan: Hari Terlambat</option>
                <option value="denda">Urutkan: Denda</option>
                <option value="nama">Urutkan: Nama</option>
                <option value="tanggal">Urutkan: Tanggal</option>
              </select>
            </div>
          </div>

          {selectedItems.length > 0 && (
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={handleBulkReminder}
                style={{
                  background: '#f59e0b',
                  color: '#fff',
                  border: 'none',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                📧 Kirim Pengingat ({selectedItems.length})
              </button>
            </div>
          )}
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
              Daftar Buku Terlambat ({filteredData.length})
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
                Tidak ada buku terlambat
              </div>
              <div style={{ fontSize: '14px' }}>
                Semua buku telah dikembalikan tepat waktu
              </div>
            </div>
          ) : (
            <VirtualTable
              data={filteredData}
              selectedItems={selectedItems}
              onSelectItem={handleSelectItem}
              onSendReminder={handleRowSendReminder}
              onExtend={handleRowExtend}
              onMarkLost={handleRowMarkLost}
              getSeverityLevel={getSeverityLevel}
              containerHeight={Math.min(600, filteredData.length * 60 + 100)}
            />
          )}
        </div>
      </div>

      {/* Extend Modal */}
      {showExtendModal && selectedBorrowing && (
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
            maxWidth: '400px'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>
              Perpanjang Peminjaman
            </h3>
            
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '8px' }}>
                {selectedBorrowing.judul}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>
                Peminjam: {selectedBorrowing.anggota_nama}
              </div>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{ fontSize: '12px', fontWeight: '500', color: '#6b7280', display: 'block', marginBottom: '4px' }}>
                Durasi Perpanjangan (hari)
              </label>
              <input
                type="number"
                value={extendDuration}
                onChange={(e) => setExtendDuration(parseInt(e.target.value))}
                min="1"
                max="30"
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #e8eaed',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setShowExtendModal(false);
                  setSelectedBorrowing(null);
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
                onClick={handleExtend}
                style={{
                  background: '#10b981',
                  color: '#fff',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                Perpanjang
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lost Modal */}
      {showLostModal && selectedBorrowing && (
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
            maxWidth: '400px'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', color: '#ef4444' }}>
              Tandai Buku Hilang
            </h3>
            
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '8px' }}>
                {selectedBorrowing.judul}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>
                Peminjam: {selectedBorrowing.anggota_nama}
              </div>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{ fontSize: '12px', fontWeight: '500', color: '#6b7280', display: 'block', marginBottom: '4px' }}>
                Keterangan *
              </label>
              <textarea
                value={lostReason}
                onChange={(e) => setLostReason(e.target.value)}
                placeholder="Jelaskan alasan buku dianggap hilang..."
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
                  setShowLostModal(false);
                  setSelectedBorrowing(null);
                  setLostReason('');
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
                onClick={handleMarkLost}
                disabled={!lostReason.trim()}
                style={{
                  background: '#ef4444',
                  color: '#fff',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  opacity: !lostReason.trim() ? 0.5 : 1
                }}
              >
                Tandai Hilang
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}