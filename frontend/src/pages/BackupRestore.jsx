import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useBackupRestore } from '../hooks/useBackupRestore';

export default function BackupRestore() {
  const {
    loading,
    backupHistory,
    error,
    createBackup,
    fetchBackupHistory,
    downloadBackup,
    restoreBackup,
    deleteBackup,
    uploadBackup,
    getBackupStats,
    getBackupTypes,
    formatFileSize
  } = useBackupRestore();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [selectedBackup, setSelectedBackup] = useState(null);
  const [backupForm, setBackupForm] = useState({
    name: '',
    type: 'full',
    description: ''
  });

  useEffect(() => {
    fetchBackupHistory();
  }, []);

  const stats = getBackupStats();
  const backupTypes = getBackupTypes();

  const handleCreateBackup = async () => {
    try {
      await createBackup({
        ...backupForm,
        name: backupForm.name || `Backup_${new Date().toISOString().split('T')[0]}`
      });
      setShowCreateModal(false);
      setBackupForm({ name: '', type: 'full', description: '' });
    } catch (err) {
      // Error handled in hook
    }
  };

  const handleRestore = async () => {
    if (!selectedBackup) return;
    
    try {
      await restoreBackup(selectedBackup.id);
      setShowRestoreModal(false);
      setSelectedBackup(null);
    } catch (err) {
      // Error handled in hook
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      await uploadBackup(file);
      event.target.value = ''; // Reset input
    } catch (err) {
      // Error handled in hook
    }
  };

  return (
    <DashboardLayout title="Backup & Restore">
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
            Backup & Restore
          </h1>
          <p style={{ fontSize: '14px', color: '#8b92a5', margin: '4px 0 0' }}>
            Kelola backup database dan restore data sistem
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <input
            type="file"
            accept=".sql,.zip"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
            id="backup-upload"
          />
          <label
            htmlFor="backup-upload"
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
            📤 Upload Backup
          </label>
          
          <button
            onClick={() => setShowCreateModal(true)}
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
            💾 Buat Backup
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
          <div style={{ fontSize: '24px', marginBottom: '8px' }}>💾</div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#1a1d23' }}>
            {stats.totalBackups}
          </div>
          <div style={{ fontSize: '12px', color: '#8b92a5' }}>Total Backup</div>
        </div>

        <div style={{
          background: '#fff',
          border: '1px solid #e8eaed',
          borderRadius: '12px',
          padding: '20px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px', marginBottom: '8px' }}>📊</div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#10b981' }}>
            {stats.formattedSize}
          </div>
          <div style={{ fontSize: '12px', color: '#8b92a5' }}>Total Ukuran</div>
        </div>

        <div style={{
          background: '#fff',
          border: '1px solid #e8eaed',
          borderRadius: '12px',
          padding: '20px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px', marginBottom: '8px' }}>🕒</div>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#1a1d23' }}>
            {stats.lastBackup 
              ? new Date(stats.lastBackup.created_at).toLocaleDateString('id-ID')
              : 'Belum ada'
            }
          </div>
          <div style={{ fontSize: '12px', color: '#8b92a5' }}>Backup Terakhir</div>
        </div>
      </div>

      {/* Backup History */}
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
            Riwayat Backup
          </h3>
        </div>

        <div style={{ padding: '24px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#8b92a5' }}>
              <div style={{ fontSize: '32px', marginBottom: '16px' }}>⏳</div>
              <div>Memuat data backup...</div>
            </div>
          ) : error ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#ef4444' }}>
              <div style={{ fontSize: '32px', marginBottom: '16px' }}>❌</div>
              <div>{error}</div>
            </div>
          ) : backupHistory.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#8b92a5' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>💾</div>
              <div style={{ fontSize: '16px', fontWeight: '500', marginBottom: '8px' }}>
                Belum ada backup
              </div>
              <div style={{ fontSize: '14px' }}>
                Buat backup pertama untuk mengamankan data sistem
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {backupHistory.map((backup) => (
                <div
                  key={backup.id}
                  style={{
                    border: '1px solid #e8eaed',
                    borderRadius: '8px',
                    padding: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px'
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                      <div style={{ fontSize: '20px' }}>💾</div>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: '600', color: '#1a1d23' }}>
                          {backup.name}
                        </div>
                        <div style={{ fontSize: '12px', color: '#8b92a5' }}>
                          {backup.description || 'Tidak ada deskripsi'}
                        </div>
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#6b7280' }}>
                      <span>📅 {new Date(backup.created_at).toLocaleString('id-ID')}</span>
                      <span>📊 {formatFileSize(backup.size || 0)}</span>
                      <span style={{
                        background: backup.type === 'full' ? '#10b981' : '#f59e0b',
                        color: '#fff',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontSize: '10px',
                        fontWeight: '500'
                      }}>
                        {backup.type?.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => downloadBackup(backup.id)}
                      style={{
                        background: '#10b981',
                        color: '#fff',
                        border: 'none',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        cursor: 'pointer'
                      }}
                    >
                      📥 Download
                    </button>
                    
                    <button
                      onClick={() => {
                        setSelectedBackup(backup);
                        setShowRestoreModal(true);
                      }}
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
                      🔄 Restore
                    </button>
                    
                    <button
                      onClick={() => deleteBackup(backup.id)}
                      style={{
                        background: '#ef4444',
                        color: '#fff',
                        border: 'none',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        cursor: 'pointer'
                      }}
                    >
                      🗑️ Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Backup Modal */}
      {showCreateModal && (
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
              Buat Backup Baru
            </h3>
            
            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '12px', fontWeight: '500', color: '#6b7280', display: 'block', marginBottom: '4px' }}>
                Nama Backup
              </label>
              <input
                type="text"
                value={backupForm.name}
                onChange={(e) => setBackupForm({...backupForm, name: e.target.value})}
                placeholder={`Backup_${new Date().toISOString().split('T')[0]}`}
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
                Tipe Backup
              </label>
              <select
                value={backupForm.type}
                onChange={(e) => setBackupForm({...backupForm, type: e.target.value})}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #e8eaed',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              >
                {backupTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label} - {type.description}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{ fontSize: '12px', fontWeight: '500', color: '#6b7280', display: 'block', marginBottom: '4px' }}>
                Deskripsi (Opsional)
              </label>
              <textarea
                value={backupForm.description}
                onChange={(e) => setBackupForm({...backupForm, description: e.target.value})}
                placeholder="Deskripsi backup..."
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
                onClick={() => setShowCreateModal(false)}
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
                onClick={handleCreateBackup}
                disabled={loading}
                style={{
                  background: '#3b82f6',
                  color: '#fff',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  opacity: loading ? 0.7 : 1
                }}
              >
                {loading ? 'Membuat...' : 'Buat Backup'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Restore Confirmation Modal */}
      {showRestoreModal && selectedBackup && (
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
              ⚠️ Konfirmasi Restore
            </h3>
            
            <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '16px' }}>
              Anda akan melakukan restore dari backup:
            </p>
            
            <div style={{
              background: '#f9fafb',
              border: '1px solid #e8eaed',
              borderRadius: '8px',
              padding: '12px',
              marginBottom: '16px'
            }}>
              <div style={{ fontSize: '14px', fontWeight: '600', color: '#1a1d23' }}>
                {selectedBackup.name}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>
                {new Date(selectedBackup.created_at).toLocaleString('id-ID')}
              </div>
            </div>

            <div style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '8px',
              padding: '12px',
              marginBottom: '24px'
            }}>
              <p style={{ fontSize: '12px', color: '#dc2626', margin: 0 }}>
                <strong>Peringatan:</strong> Proses restore akan mengganti semua data saat ini dengan data dari backup. 
                Pastikan Anda telah membuat backup terbaru sebelum melanjutkan.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setShowRestoreModal(false);
                  setSelectedBackup(null);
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
                onClick={handleRestore}
                disabled={loading}
                style={{
                  background: '#ef4444',
                  color: '#fff',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  opacity: loading ? 0.7 : 1
                }}
              >
                {loading ? 'Restoring...' : 'Ya, Restore'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}