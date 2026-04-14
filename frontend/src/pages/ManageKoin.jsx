import DashboardLayout from '../layouts/DashboardLayout';
import { useManageKoin } from '../hooks/useManageKoin';
import { useState } from 'react';

export default function ManageKoin() {
  const {
    config,
    setConfig,
    users,
    stats,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    selectedUser,
    setSelectedUser,
    isAddingCoins,
    isDeductingCoins,
    updateCoinValue,
    addCoins,
    deductCoins,
    refreshData
  } = useManageKoin();

  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [confirm, setConfirm] = useState(null); // { type: 'add' | 'deduct' }
  const [updateSuccess, setUpdateSuccess] = useState(null); // untuk notifikasi update config

  // FIX: input nilai koin sekarang dikontrol lewat setConfig
  const handleUpdateConfig = async () => {
    const success = await updateCoinValue(config.nilai_koin_rupiah);
    if (success) {
      // Tampilkan notifikasi sukses yang lebih jelas
      const rupiah = Number(config.nilai_koin_rupiah).toLocaleString('id-ID');
      setUpdateSuccess(`1 koin = Rp ${rupiah}`);
      
      // Auto hide setelah 3 detik
      setTimeout(() => setUpdateSuccess(null), 3000);
      
      alert(` Berhasil diupdate!\n\n1 koin = Rp ${rupiah}\n\nSemua transaksi koin akan menggunakan nilai baru ini.`);
    }
  };

  const handleConfirm = (type) => {
    if (!selectedUser || !amount || parseInt(amount) <= 0) return;
    if (type === 'deduct' && parseInt(amount) > selectedUser.koin) {
      alert('Jumlah koin melebihi saldo!');
      return;
    }
    setConfirm({ type });
  };

  const handleExecute = async () => {
    if (!confirm) return;
    try {
      if (confirm.type === 'add') {
        await addCoins(selectedUser.id, amount, reason);
        alert(`Berhasil tambah ${amount} koin ke ${selectedUser.nama}`);
      } else {
        await deductCoins(selectedUser.id, amount, reason);
        alert(`Berhasil kurangi ${amount} koin dari ${selectedUser.nama}`);
      }
      setAmount('');
      setReason('');
    } catch (err) {
      console.error('Coin action error:', err);
    } finally {
      setConfirm(null);
    }
  };

  // FIX: kalkulasi preview yang benar (number × number, baru diformat)
  const amountNum = parseInt(amount) || 0;
  const equivalentRupiah = amountNum * (config.nilai_koin_rupiah || 0);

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
          <div style={{ background: '#fff', border: '1px solid #e8eaed', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '16px', color: '#1a1d23' }}>
              Konfigurasi Koin
            </h2>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                1 Koin =
              </label>
              {/* FIX: input bisa diubah nilainya */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '16px', fontWeight: '600', color: '#6b7280' }}>Rp</span>
                <input
                  type="number"
                  value={config.nilai_koin_rupiah || ''}
                  min={1}
                  onChange={(e) => setConfig(prev => ({ ...prev, nilai_koin_rupiah: e.target.value }))}
                  style={{
                    padding: '8px 12px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '18px',
                    fontWeight: '700',
                    color: '#10b981',
                    width: '150px'
                  }}
                />
                <button
                  onClick={handleUpdateConfig}
                  disabled={loading}
                  style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', fontSize: '14px', cursor: 'pointer', fontWeight: '500' }}
                >
                  Simpan
                </button>
              </div>
            </div>

            {/* Notifikasi sukses update */}
            {updateSuccess && (
              <div style={{
                background: 'linear-gradient(135deg, #10b981, #059669)',
                color: 'white',
                padding: '12px 16px',
                borderRadius: '10px',
                marginBottom: '16px',
                fontSize: '14px',
                fontWeight: '600',
                textAlign: 'center',
                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
              }}>
                 Berhasil diupdate! {updateSuccess}
              </div>
            )}

            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', color: '#1a1d23' }}>
                Statistik Sistem
              </h3>
              <div style={{ display: 'grid', gap: '10px' }}>
                {[
                  { label: 'Total User', value: stats.totalUsers?.toLocaleString() },
                  { label: 'Total Koin', value: stats.totalKoin?.toLocaleString(), color: '#f59e0b' },
                  { label: 'Rata-rata', value: `${stats.avgKoin?.toLocaleString()} koin/user` },
                  { label: 'Top Holder', value: `${stats.topKoinHolder?.toLocaleString()} koin`, color: '#10b981' },
                ].map(({ label, value, color }) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', padding: '6px 0', borderBottom: '1px solid #f3f4f6' }}>
                    <span style={{ color: '#6b7280' }}>{label}</span>
                    <span style={{ fontWeight: '700', color: color || '#1a1d23' }}>{value ?? '—'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div style={{ flex: '3' }}>
          <div style={{ background: '#fff', border: '1px solid #e8eaed', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>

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
                  style={{ padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', minWidth: '300px' }}
                />
                <button
                  onClick={refreshData}
                  disabled={loading}
                  style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}
                >
                   Refresh
                </button>
              </div>
            </div>

            {error && (
              <div style={{ background: '#fee2e2', color: '#dc2626', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', borderLeft: '4px solid #dc2626' }}>
                {error}
              </div>
            )}

            {/* User Table */}
            <div style={{ maxHeight: '500px', overflow: 'auto', border: '1px solid #e8eaed', borderRadius: '8px' }}>
              {users.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: '#9ca3af' }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>🪙</div>
                  <div>Tidak ada data user.</div>
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f9fafb' }}>
                      {['Nama', 'ID / Email', 'Koin', 'Role', 'Aksi'].map((h, i) => (
                        <th key={h} style={{ padding: '12px 16px', textAlign: i === 2 ? 'right' : i === 4 ? 'center' : 'left', fontWeight: '600', color: '#374151', fontSize: '14px' }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr
                        key={user.id}
                        onClick={() => setSelectedUser(user)}
                        style={{
                          borderBottom: '1px solid #f3f4f6',
                          cursor: 'pointer',
                          background: selectedUser?.id === user.id ? '#eff6ff' : undefined
                        }}
                      >
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ fontWeight: '500' }}>{user.nama}</div>
                          {user.nomor_anggota && <div style={{ fontSize: '12px', color: '#6b7280' }}>{user.nomor_anggota}</div>}
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: '12px', color: '#6b7280' }}>
                          ID: {user.id}<br />{user.email}
                        </td>
                        <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: '700', color: '#10b981' }}>
                          {user.koin?.toLocaleString()}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{
                            background: user.role === 'admin' ? '#dbeafe' : user.role === 'petugas' ? '#fef3c7' : '#d1fae5',
                            color: user.role === 'admin' ? '#1e40af' : user.role === 'petugas' ? '#92400e' : '#065f46',
                            padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: '600'
                          }}>
                            {user.role}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                          <button
                            onClick={(e) => { e.stopPropagation(); setSelectedUser(user); }}
                            style={{ background: '#dbeafe', color: '#1e40af', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', fontWeight: '500' }}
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
              <div style={{ background: '#f8fafc', border: '2px solid #e2e8f0', borderRadius: '12px', padding: '24px', marginTop: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>
                    Kelola: <span style={{ color: '#1a1d23' }}>{selectedUser.nama}</span>
                    <span style={{ fontWeight: '700', color: '#10b981', marginLeft: '8px' }}>
                      {selectedUser.koin?.toLocaleString()} koin
                    </span>
                  </h3>
                  <button
                    onClick={() => { setSelectedUser(null); setAmount(''); setReason(''); setConfirm(null); }}
                    style={{ background: '#f3f4f6', border: 'none', padding: '4px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', color: '#6b7280' }}
                  >
                    ✕ Tutup
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  {/* Amount input */}
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px' }}>
                      Jumlah Koin
                    </label>
                    <input
                      type="number"
                      placeholder="0"
                      min={1}
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      style={{ padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', width: '100%', marginBottom: '10px' }}
                    />
                    {/* FIX: dua tombol — tambah dan kurangi */}
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button
                        onClick={() => handleConfirm('add')}
                        disabled={!amountNum || isAddingCoins}
                        style={{ flex: 1, background: '#10b981', color: 'white', border: 'none', padding: '10px', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', opacity: !amountNum ? 0.4 : 1 }}
                      >
                        {isAddingCoins ? 'Menyimpan...' : '+ Tambah'}
                      </button>
                      <button
                        onClick={() => handleConfirm('deduct')}
                        disabled={!amountNum || isDeductingCoins || amountNum > selectedUser.koin}
                        style={{ flex: 1, background: '#ef4444', color: 'white', border: 'none', padding: '10px', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', opacity: (!amountNum || amountNum > selectedUser.koin) ? 0.4 : 1 }}
                      >
                        {isDeductingCoins ? 'Menyimpan...' : '− Kurangi'}
                      </button>
                    </div>
                  </div>

                  {/* Reason */}
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px' }}>
                      Alasan (Opsional)
                    </label>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Contoh: Bonus event, kompensasi..."
                      rows={4}
                      style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', resize: 'vertical' }}
                    />
                  </div>
                </div>

                {/* FIX: preview kalkulasi yang benar */}
                {amountNum > 0 && (
                  <div style={{ marginTop: '16px', padding: '12px 16px', background: '#ecfdf5', border: '1px solid #bbf7d0', borderRadius: '8px', fontSize: '14px' }}>
                    <strong>Preview:</strong> {selectedUser.nama} +{amountNum.toLocaleString('id-ID')} koin
                    {' '}(setara Rp {equivalentRupiah.toLocaleString('id-ID')}) →
                    saldo baru: <strong>{(selectedUser.koin + amountNum).toLocaleString('id-ID')} koin</strong>
                    <div style={{ fontSize: '12px', color: '#059669', marginTop: '4px' }}>
                       Nilai saat ini: 1 koin = Rp {(config.nilai_koin_rupiah || 0).toLocaleString('id-ID')}
                    </div>
                  </div>
                )}

                {/* FIX: Dialog konfirmasi sebelum eksekusi */}
                {confirm && (
                  <div style={{ marginTop: '16px', background: confirm.type === 'add' ? '#ecfdf5' : '#fef2f2', border: `1px solid ${confirm.type === 'add' ? '#bbf7d0' : '#fecaca'}`, borderRadius: '10px', padding: '16px' }}>
                    <p style={{ fontSize: '14px', marginBottom: '12px', fontWeight: '500' }}>
                      {confirm.type === 'add'
                        ? `Konfirmasi tambah ${amountNum.toLocaleString()} koin ke ${selectedUser.nama}?`
                        : `Konfirmasi kurangi ${amountNum.toLocaleString()} koin dari ${selectedUser.nama}? Saldo akan menjadi ${(selectedUser.koin - amountNum).toLocaleString()} koin.`}
                    </p>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button onClick={handleExecute} style={{ background: confirm.type === 'add' ? '#10b981' : '#ef4444', color: 'white', border: 'none', padding: '8px 20px', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}>
                        Ya, lanjutkan
                      </button>
                      <button onClick={() => setConfirm(null)} style={{ background: '#f3f4f6', color: '#374151', border: 'none', padding: '8px 20px', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}>
                        Batal
                      </button>
                    </div>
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