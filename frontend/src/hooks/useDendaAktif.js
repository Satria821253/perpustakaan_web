import { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export const useDendaAktif = () => {
  const [dendaAktif, setDendaAktif] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalDenda: 0,
    totalNominal: 0,
    dendaTerbayar: 0,
    dendaBelumBayar: 0
  });

  // Fetch denda aktif
  const fetchDendaAktif = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      try {
        const response = await axios.get(`${API_BASE_URL}/payments/unpaid-fines`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        setDendaAktif(response.data.fines || []);
        setStats(response.data.stats || {});
      } catch{
        // Fallback: gunakan data dari borrowings dengan denda > 0
        console.warn('Fallback: using borrowings endpoint for fines');
        const response = await axios.get(`${API_BASE_URL}/borrowings/borrowings`, {
          headers: { Authorization: `Bearer ${token}` },
          params: { limit: 1000 }
        });
        
        const borrowings = response.data.borrowings || [];
        const finesData = borrowings.filter(item => {
          const today = new Date();
          const returnDate = new Date(item.tanggal_kembali);
          const isOverdue = today > returnDate;
          return isOverdue && !item.denda_dibayar;
        });
        
        setDendaAktif(finesData);
        setStats({
          totalDenda: finesData.length,
          totalNominal: finesData.reduce((sum, item) => {
            const days = Math.ceil((new Date() - new Date(item.tanggal_kembali)) / (1000 * 60 * 60 * 24));
            return sum + (days * 1000); // 1000 per hari
          }, 0),
          dendaTerbayar: borrowings.filter(item => item.denda_dibayar).length,
          dendaBelumBayar: finesData.length
        });
      }
      
      setError(null);
    } catch (err) {
      console.error('Error fetching active fines:', err);
      setError(err.response?.data?.message || 'Gagal memuat data denda aktif');
    } finally {
      setLoading(false);
    }
  };

  // Bayar denda
  const bayarDenda = async (borrowingId, paymentData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/payments/pay-fine-offline`, {
        borrowing_id: borrowingId,
        ...paymentData
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Refresh data
      await fetchDendaAktif();
      
      return response.data;
    } catch (err) {
      console.error('Error paying fine:', err);
      throw err;
    }
  };

  // Hapus denda (khusus admin)
  const hapusDenda = async (borrowingId, alasan) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/fines/${borrowingId}/waive`, {
        alasan
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Refresh data
      await fetchDendaAktif();
      
      return response.data;
    } catch (err) {
      console.error('Error waiving fine:', err);
      throw err;
    }
  };

  // Kirim tagihan
  const kirimTagihan = async (borrowingId, method = 'email') => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/fines/${borrowingId}/send-bill`, {
        method
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      return response.data;
    } catch (err) {
      console.error('Error sending bill:', err);
      throw err;
    }
  };

  // Update denda manual
  const updateDenda = async (borrowingId, newAmount, alasan) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(`${API_BASE_URL}/fines/${borrowingId}`, {
        amount: newAmount,
        alasan
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Refresh data
      await fetchDendaAktif();
      
      return response.data;
    } catch (err) {
      console.error('Error updating fine:', err);
      throw err;
    }
  };

  // Get payment methods
  const getPaymentMethods = () => {
    return [
      { value: 'tunai', label: 'Tunai', icon: '💵' },
      { value: 'koin', label: 'Koin Digital', icon: '🪙' },
      { value: 'dana', label: 'DANA', icon: '📱' },
      { value: 'gopay', label: 'GoPay', icon: '📱' },
      { value: 'ovo', label: 'OVO', icon: '📱' },
      { value: 'shopeepay', label: 'ShopeePay', icon: '📱' },
      { value: 'qris', label: 'QRIS', icon: '📱' }
    ];
  };

  // Get fine status
  const getFineStatus = (item) => {
    if (item.denda_dibayar) {
      return { status: 'paid', label: 'Lunas', color: '#10b981' };
    }
    
    const today = new Date();
    const dueDate = new Date(item.tanggal_kembali);
    const diffDays = Math.ceil((today - dueDate) / (1000 * 60 * 60 * 24));
    
    if (diffDays > 30) {
      return { status: 'overdue', label: 'Sangat Terlambat', color: '#dc2626' };
    } else if (diffDays > 14) {
      return { status: 'late', label: 'Terlambat', color: '#ef4444' };
    } else {
      return { status: 'active', label: 'Aktif', color: '#f59e0b' };
    }
  };

  // Filter dan sort
  const filterDendaAktif = (searchTerm, statusFilter, sortBy = 'denda') => {
    let filtered = dendaAktif;
    
    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(item => 
        item.anggota_nama?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.judul?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.nomor_anggota?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Status filter
    if (statusFilter && statusFilter !== 'all') {
      filtered = filtered.filter(item => {
        const status = getFineStatus(item);
        return status.status === statusFilter;
      });
    }
    
    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'denda':
          return b.denda - a.denda;
        case 'nama':
          return a.anggota_nama?.localeCompare(b.anggota_nama);
        case 'tanggal':
          return new Date(b.tanggal_kembali) - new Date(a.tanggal_kembali);
        case 'status':
          { const statusA = getFineStatus(a);
          const statusB = getFineStatus(b);
          return statusA.status.localeCompare(statusB.status); }
        default:
          return 0;
      }
    });
    
    return filtered;
  };

  // Export data
  const exportData = async (format = 'excel') => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/payments/report`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { format },
        responseType: 'blob'
      });
      
      // Download file
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `denda_aktif_${new Date().toISOString().split('T')[0]}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      return true;
    } catch (err) {
      console.error('Error exporting data:', err);
      throw err;
    }
  };

  // Generate laporan denda
  const generateLaporan = async (periode) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/payments/report`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { periode },
        responseType: 'blob'
      });
      
      // Download file
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `laporan_denda_${periode}_${new Date().toISOString().split('T')[0]}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      return true;
    } catch (err) {
      console.error('Error generating report:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchDendaAktif();
  }, []);

  return {
    dendaAktif,
    loading,
    error,
    stats,
    fetchDendaAktif,
    bayarDenda,
    hapusDenda,
    kirimTagihan,
    updateDenda,
    getPaymentMethods,
    getFineStatus,
    filterDendaAktif,
    exportData,
    generateLaporan
  };
};