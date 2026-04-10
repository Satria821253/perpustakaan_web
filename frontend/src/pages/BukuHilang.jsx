import React, { useState, useMemo, useCallback } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useDebounce } from '../hooks/useDebounce';
import { useBukuHilang } from '../hooks/useBukuHilang';

export default function BukuHilang() {
  const {
    loading,
    error,
    stats,
    prosesGanti,
    batalkanHilang,
    kirimTagihan,
    getReplacementMethods,
    getStatusHilang,
    filterBukuHilang
  } = useBukuHilang();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('tanggal');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedItems, setSelectedItems] = useState([]);
  const [showReplacementModal, setShowReplacementModal] = useState(false);
  const [selectedBuku, setSelectedBuku] = useState(null);
  const [replacementMethod, setReplacementMethod] = useState('tunai');
  const [replacementNote, setReplacementNote] = useState('');

  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const replacementMethods = getReplacementMethods();

  const filteredData = useMemo(() => {
    return filterBukuHilang(debouncedSearchTerm, statusFilter, sortBy);
  }, [filterBukuHilang, debouncedSearchTerm, statusFilter, sortBy]);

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

  const handleReplacement = useCallback(async () => {
    if (!selectedBuku) return;
    
    try {
      await prosesGanti(selectedBuku.id, replacementMethod, replacementNote);
      
      setShowReplacementModal(false);
      setSelectedBuku(null);
      setReplacementNote('');
      alert('Penggantian berhasil diproses!');
    } catch (err) {
      alert('Gagal memproses penggantian: ' + (err.response?.data?.message || err.message));
    }
  }, [selectedBuku, replacementMethod, replacementNote, prosesGanti]);

  const handleCancelLost = useCallback(async (item) => {
    const alasan = prompt('Masukkan alasan pembatalan status hilang:');
    if (!alasan) return;
    
    try {
      await batalkanHilang(item.id, alasan);
      alert('Status hilang berhasil dibatalkan!');
    } catch (err) {
      alert('Gagal membatalkan status: ' + (err.response?.data?.message || err.message));
    }
  }, [batalkanHilang]);

  const handleSendBill = useCallback(async (item) => {
    try {
      await kirimTagihan(item.id);
      alert('Tagihan penggantian berhasil dikirim!');
    } catch (err) {
      alert('Gagal mengirim tagihan: ' + (err.response?.data?.message || err.message));
    }
  }, [kirimTagihan]);

  if (loading) {
    return (
      <DashboardLayout title="Buku Hilang">
        <div style={{ textAlign: 'center', padding: '60px', color: '#8b92a5' }}>
          <div style={{ fontSize: '32px', marginBottom: '16px' }}>📚</div>
          <div>Memuat data buku hilang...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout title="Buku Hilang">
        <div style={{ textAlign: 'center', padding: '60px', color: '#ef4444' }}>
          <div style={{ fontSize: '32px', marginBottom: '16px' }}>❌</div>
          <div>{error}</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Buku Hilang">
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
            Buku Hilang
          </h1>
          <p style={{ fontSize: '14px', color: '#8b92a5', margin: '4px 0 0' }}>
            Kelola kasus buku hilang dan proses penggantian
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
          <div style={{ fontSize: '24px', marginBottom: '8px' }}>📋</div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#ef4444' }}>
            {stats.totalKasus || 0}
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
          <div style={{ fontSize: '24px', marginBottom: '8px' }}>💰</div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#dc2626' }}>
            Rp {stats.totalNilaiGanti?.toLocaleString('id') || 0}
          </div>
          <div style={{ fontSize: '12px', color: '#8b92a5' }}>Total Nilai Ganti</div>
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
            {stats.sudahDiganti || 0}
          </div>
          <div style={{ fontSize: '12px', color: '#8b92a5' }}>Sudah Diganti</div>
        </div>

        <div style={{
          background: '#fff',
          border: '1px solid #e8eaed',
          borderRadius: '12px',
          padding: '20px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px', marginBottom: '8px' }}>⏳</div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#f59e0b' }}>
            {stats.belumDiganti || 0}
          </div>
          <div style={{ fontSize: '12px', color: '#8b92a5' }}>Belum Diganti</div>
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
              <option value="new">Baru Hilang</option>
              <option value="urgent">Mendesak</option>
              <option value="overdue">Terlalu Lama</option>
              <option value="processing">Dalam Proses</option>
              <option value="replaced">Sudah Diganti</option>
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
              <option value="tanggal">Urutkan: Tanggal Hilang</option>
              <option value="nilai_ganti">Urutkan: Nilai Ganti</option>
              <option value="nama">Urutkan: Nama</option>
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
              Daftar Buku Hilang ({filteredData.length})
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
                Tidak ada buku hilang
              </div>
              <div style={{ fontSize: '14px' }}>
                Semua buku dalam kondisi baik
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
                    Status
                  </th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
                    Tanggal Hilang
                  </th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
                    Nilai Ganti
                  </th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280' }}>
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((item) => {
                  const status = getStatusHilang(item);
                  return (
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
                          background: status.color,
                          color: '#fff',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: '500'
                        }}>
                          {status.label}
                        </span>
                      </td>
                      
                      <td style={{ padding: '12px' }}>
                        <div style={{ fontSize: '14px', color: '#1a1d23' }}>
                          {new Date(item.tanggal_hilang).toLocaleDateString('id-ID')}
                        </div>
                      </td>
                      
                      <td style={{ padding: '12px' }}>
                        <div style={{ fontSize: '14px', fontWeight: '600', color: '#dc2626' }}>
                          Rp {item.nilai_ganti?.toLocaleString('id') || 0}
                        </div>
                      </td>
                      
                      <td style={{ padding: '12px' }}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          {!item.sudah_diganti && (
                            <button
                              onClick={() => {
                                setSelectedBuku(item);
                                setShowReplacementModal(true);
                              }}
                              style={{
                                background: '#10b981',
                                color: '#fff',
                                border: 'none',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '12px',
                                cursor: 'pointer'
                              }}
                            >
                              💳 Proses
                            </button>
                          )}
                          
                          <button
                            onClick={() => handleSendBill(item)}
                            style={{
                              background: '#2563eb',
                              color: '#fff',
                              border: 'none',
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontSize: '12px',
                              cursor: 'pointer'
                            }}
                          >
                            📧 Tagihan
                          </button>
                          
                          <button
                            onClick={() => handleCancelLost(item)}
                            style={{
                              background: '#6b7280',
                              color: '#fff',
                              border: 'none',
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontSize: '12px',
                              cursor: 'pointer'
                            }}
                          >
                            ❌ Batal
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Replacement Modal */}
      {showReplacementModal && selectedBuku && (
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
              Proses Penggantian Buku
            </h3>
            
            <div style={{ marginBottom: '16px', padding: '16px', background: '#f9fafb', borderRadius: '8px' }}>
              <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                {selectedBuku.anggota_nama} ({selectedBuku.nomor_anggota})
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px' }}>
                Buku: {selectedBuku.judul}
              </div>
              <div style={{ fontSize: '16px', fontWeight: '600', color: '#dc2626' }}>
                Nilai Ganti: Rp {selectedBuku.nilai_ganti?.toLocaleString('id') || 0}
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '12px', fontWeight: '500', color: '#6b7280', display: 'block', marginBottom: '4px' }}>
                Metode Penggantian
              </label>
              <select
                value={replacementMethod}
                onChange={(e) => setReplacementMethod(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #e8eaed',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              >
                {replacementMethods.map(method => (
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
                value={replacementNote}
                onChange={(e) => setReplacementNote(e.target.value)}
                placeholder="Tambahkan catatan penggantian..."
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
                  setShowReplacementModal(false);
                  setSelectedBuku(null);
                  setReplacementNote('');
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
                onClick={handleReplacement}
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
                💳 Proses Penggantian
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}