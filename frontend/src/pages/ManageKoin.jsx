import DashboardLayout from '../layouts/DashboardLayout';
import { useManageKoin } from '../hooks/useManageKoin';
import { useState } from 'react';

export default function ManageKoin() {
  const {
    config,
    users,
    stats,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    selectedUser,
    setSelectedUser,
    updateCoinValue,
    addCoins,
    deductCoins,
    refreshData
  } = useManageKoin();

  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');

  const handleUpdateConfig = async () => {
    const success = await updateCoinValue(config.nilai_koin_rupiah);
    if (success) {
      alert(`Nilai koin diupdate: 1 koin = Rp ${config.nilai_koin_rupiah.toLocaleString('id-ID')}`);
    }
  };

  const handleAddCoins = async () => {
    if (!selectedUser || !amount || parseInt(amount) <= 0) return;
    try {
      await addCoins(selectedUser.id, amount, reason);
      alert(`Berhasil tambah ${amount} koin ke ${selectedUser.nama}`);
      setAmount('');
      setReason('');
    } catch (err) {
      console.error('Add coins error:', err);
    }
  };

  const handleDeductCoins = async () => {
    if (!selectedUser || !amount || parseInt(amount) <= 0) return;
    if (parseInt(amount) > selectedUser.koin) {
      alert('Jumlah koin melebihi saldo!');
      return;
    }
    try {
      await deductCoins(selectedUser.id, amount, reason);
      alert(`Berhasil kurangi ${amount} koin dari ${selectedUser.nama}`);
      setAmount('');
      setReason('');
    } catch (err) {
      console.error('Deduct coins error:', err);
    }
  };

  if (loading && users.length === 0) {
    return (
      <DashboardLayout title="Pengaturan Koin">
        <div style={{ textAlign: 'center', padding: '60px', color: '#8b92a5' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🪙</div>
          <div>Memuat data koin...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Pengaturan Koin">
      <div style={{ display: 'flex', gap: '24px' }}>
        {/* Sidebar Config */}
        <div style={{ flex: '1', maxWidth: '400px' }}>
          <div style={{ 
            background: '#fff', 
            border: '1px solid #e8eaed', 
            borderRadius: '12px', 
            padding: '24px', 
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)' 
          }}>
            <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '16px', color: '#1a1d23' }}>
              Konfigurasi Koin
            </h2>
            
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                1 Koin = 
              </label>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '12px',
                background: '#f9fafb', 
                padding: '12px 16px', 
                borderRadius: '8px', 
                border: '2px solid #e5e7eb'
              }}>
                <span style={{ fontSize: '24px', fontWeight: '700', color: '#10b981' }}>
                  Rp {config.nilai_koin_rupiah?.toLocaleString('id-ID')}
                </span>
                <button
                  onClick={handleUpdateConfig}
                  style={{
                    background: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '6px',
                    fontSize: '14px',
                    cursor: 'pointer',
                    fontWeight: '500'
                  }}
                  disabled={loading}
                >
                  Update
                </button>
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#1a1d23' }}>
                Statistik Sistem
              </h3>
              <div style={{ display: 'grid', gap: '12px' }}>
                <div style={{ fontSize: '14px' }}>
                  <span style={{ fontWeight: '500', color: '#6b7280' }}>Total User:</span> 
                  <span style={{ fontWeight: '700', color: '#1a1d23', marginLeft: '8px' }}>
                    {stats.totalUsers?.toLocaleString()}
                  </span>
                </div>
                <div style={{ fontSize: '14px' }}>
                  <span style={{ fontWeight: '500', color: '#6b7280' }}>Total Koin:</span> 
                  <span style={{ fontWeight: '700', color: '#f59e0b', marginLeft: '8px' }}>
                    {stats.totalKoin?.toLocaleString()}
                  </span>
                </div>
                <div style={{ fontSize: '14px' }}>
                  <span style={{ fontWeight: '500', color: '#6b7280' }}>Rata-rata:</span> 
                  <span style={{ fontWeight: '700', color: '#1a1d23', marginLeft: '8px' }}>
                    {stats.avgKoin?.toLocaleString()} koin/user
                  </span>
                </div>
                <div style={{ fontSize: '14px' }}>
                  <span style={{ fontWeight: '500', color: '#6b7280' }}>Top Holder:</span> 
                  <span style={{ fontWeight: '700', color: '#10b981', marginLeft: '8px' }}>
                    {stats.topKoinHolder?.toLocaleString()} koin
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div style={{ flex: '3' }}>
          <div style={{ 
            background: '#fff', 
            border: '1px solid #e8eaed', 
            borderRadius: '12px', 
            padding: '24px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1a1d23', margin: 0 }}>
                Kelola Koin User
              </h1>
              <div style={{ display: 'flex', gap: '12px' }}>
                <input
                  type="text"
                  placeholder="Cari nama, email, atau nomor anggota..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    padding: '8px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    minWidth: '300px'
                  }}
                />
                <button
                  onClick={refreshData}
                  style={{
                    background: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: '8px',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                  disabled={loading}
                >
                  🔄 Refresh
                </button>
              </div>
            </div>

            {error && (
              <div style={{ 
                background: '#fee2e2', 
                color: '#dc2626', 
                padding: '12px 16px', 
                borderRadius: '8px', 
                marginBottom: '20px',
                borderLeft: '4px solid #dc2626'
              }}>
                {error}
              </div>
            )}

            {/* User List */}
            <div style={{ maxHeight: '500px', overflow: 'auto', border: '1px solid #e8eaed', borderRadius: '8px' }}>
              {users.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: '#9ca3af' }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>🪙</div>
                  <div>Tidak ada data user atau sedang mencari...</div>
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f9fafb' }}>
                      <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', color: '#374151', fontSize: '14px' }}>Nama</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', color: '#374151', fontSize: '14px' }}>ID/Email</th>
                      <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: '600', color: '#374151', fontSize: '14px' }}>Koin</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', color: '#374151', fontSize: '14px' }}>Role</th>
                      <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: '600', color: '#374151', fontSize: '14px' }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} style={{ borderBottom: '1px solid #f3f4f6', cursor: 'pointer' }} onClick={() => setSelectedUser(user)}>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ fontWeight: '500' }}>{user.nama}</div>
                          {user.nomor_anggota && <div style={{ fontSize: '12px', color: '#6b7280' }}>{user.nomor_anggota}</div>}
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280' }}>
                          ID: {user.id}
                          <br />
                          {user.email}
                        </td>
                        <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: '700', color: '#10b981' }}>
                          {user.koin?.toLocaleString()}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{
                            background: user.role === 'admin' ? '#3b82f6' : user.role === 'petugas' ? '#f59e0b' : '#10b981',
                            color: 'white',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '11px',
                            fontWeight: '500'
                          }}>
                            {user.role}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                          <button
                            onClick={(e) => { e.stopPropagation(); setSelectedUser(user); }}
                            style={{
                              background: '#dbeafe',
                              color: '#1e40af',
                              border: 'none',
                              padding: '6px 12px',
                              borderRadius: '6px',
                              fontSize: '12px',
                              cursor: 'pointer',
                              fontWeight: '500'
                            }}
                          >
                            Kelola
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Action Panel */}
            {selectedUser && (
              <div style={{ 
                background: '#f8fafc', 
                border: '2px solid #e2e8f0', 
                borderRadius: '12px', 
                padding: '24px', 
                marginTop: '24px' 
              }}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>
                  Kelola Koin: {selectedUser.nama} 
                  <span style={{ fontWeight: '700', color: '#10b981', marginLeft: '8px' }}>
                    {selectedUser.koin?.toLocaleString()} koin
                  </span>
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  {/* Tambah Koin */}
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px' }}>
                      Tambah Koin
                    </label>
                    <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
                      <input
                        type="number"
                        placeholder="Jumlah koin"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        style={{
                          flex: 1,
                          padding: '10px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '8px'
                        }}
                      />
                      <button
                        onClick={handleAddCoins}
                        disabled={!amount || parseInt(amount) <= 0}
                        style={{
                          background: '#10b981',
                          color: 'white',
                          border: 'none',
                          padding: '10px 20px',
                          borderRadius: '8px',
                          fontWeight: '500',
                          cursor: parseInt(amount) <= 0 ? 'not-allowed' : 'pointer',
                          opacity: parseInt(amount) <= 0 ? 0.5 : 1
                        }}
                      >
                        + Tambah
                      </button>
                    </div>
                  </div>

                  {/* Catatan */}
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px' }}>
                      Alasan (Opsional)
                    </label>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Contoh: Bonus event, kompensasi..."
                      rows={3}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        border: '1px solid #d1d5db',
                        borderRadius: '8px',
                        fontSize: '14px',
                        resize: 'vertical'
                      }}
                    />
                  </div>
                </div>

                {parseInt(amount) > 0 && (
                  <div style={{ 
                    marginTop: '16px', 
                    padding: '12px 16px', 
                    background: '#ecfdf5', 
                    border: '1px solid #bbf7d0', 
                    borderRadius: '8px',
                    fontSize: '14px'
                  }}>
                    <strong>Preview:</strong> {selectedUser.nama} akan mendapat +{amount} koin 
                    ({parseInt(amount) * config.nilai_koin_rupiah.toLocaleString('id-ID')} Rupiah equivalent)
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
