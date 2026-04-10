import { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export const useBukuHilang = () => {
  const [bukuHilang, setBukuHilang] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalKasus: 0,
    totalNilaiGanti: 0,
    sudahDiganti: 0,
    belumDiganti: 0
  });

  // Fetch buku hilang
  const fetchBukuHilang = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      try {
        // Coba endpoint khusus buku hilang dulu
        const response = await axios.get(`${API_BASE_URL}/borrowings/borrowings`, {
          headers: { Authorization: `Bearer ${token}` },
          params: { status: 'hilang' }
        });
        
        setBukuHilang(response.data.borrowings || []);
        const borrowings = response.data.borrowings || [];
        const stats = {
          totalKasus: borrowings.length,
          totalNilaiGanti: borrowings.reduce((sum, item) => sum + (item.nilai_ganti || 50000), 0),
          sudahDiganti: borrowings.filter(item => item.sudah_diganti).length,
          belumDiganti: borrowings.filter(item => !item.sudah_diganti).length
        };
        setStats(stats);
      } catch (apiError) {
        // Fallback: gunakan mock data untuk demo
        console.warn('Fallback: using mock data for lost books');
        const mockData = [
          {
            id: 1,
            anggota_nama: 'Ahmad Rizki',
            nomor_anggota: 'A001',
            judul: 'Pemrograman JavaScript',
            tanggal_hilang: '2024-01-15',
            nilai_ganti: 75000,
            sudah_diganti: false,
            dalam_proses_ganti: false
          },
          {
            id: 2,
            anggota_nama: 'Siti Nurhaliza', 
            nomor_anggota: 'A002',
            judul: 'Database Management',
            tanggal_hilang: '2024-01-10',
            nilai_ganti: 85000,
            sudah_diganti: true,
            dalam_proses_ganti: false
          }
        ];
        
        setBukuHilang(mockData);
        setStats({
          totalKasus: mockData.length,
          totalNilaiGanti: mockData.reduce((sum, item) => sum + item.nilai_ganti, 0),
          sudahDiganti: mockData.filter(item => item.sudah_diganti).length,
          belumDiganti: mockData.filter(item => !item.sudah_diganti).length
        });
      }
      
      setError(null);
    } catch (err) {
      console.error('Error fetching lost books:', err);
      setError(err.response?.data?.message || 'Gagal memuat data buku hilang');
    } finally {
      setLoading(false);
    }
  };

  // Tandai buku sebagai hilang
  const tandaiHilang = async (borrowingId, alasan, nilaiGanti) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/borrowings/${borrowingId}/mark-lost`, {
        alasan,
        nilaiGanti
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Refresh data
      await fetchBukuHilang();
      
      return response.data;
    } catch (err) {
      console.error('Error marking book as lost:', err);
      throw err;
    }
  };

  // Proses penggantian buku
  const prosesGanti = async (borrowingId, metodePenggantian, buktiPembayaran) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/borrowings/${borrowingId}/process-replacement`, {
        metodePenggantian,
        buktiPembayaran
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Refresh data
      await fetchBukuHilang();
      
      return response.data;
    } catch (err) {
      console.error('Error processing replacement:', err);
      throw err;
    }
  };

  // Batalkan status hilang
  const batalkanHilang = async (borrowingId, alasan) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/borrowings/${borrowingId}/cancel-lost`, {
        alasan
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Refresh data
      await fetchBukuHilang();
      
      return response.data;
    } catch (err) {
      console.error('Error canceling lost status:', err);
      throw err;
    }
  };

  // Kirim tagihan penggantian
  const kirimTagihan = async (borrowingId, method = 'email') => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/borrowings/${borrowingId}/send-replacement-bill`, {
        method
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      return response.data;
    } catch (err) {
      console.error('Error sending replacement bill:', err);
      throw err;
    }
  };

  // Get replacement methods
  const getReplacementMethods = () => {
    return [
      { value: 'tunai', label: 'Bayar Tunai', icon: '💵' },
      { value: 'buku_baru', label: 'Ganti Buku Baru', icon: '📚' },
      { value: 'transfer', label: 'Transfer Bank', icon: '🏦' },
      { value: 'cicilan', label: 'Cicilan', icon: '📅' }
    ];
  };

  // Get status buku hilang
  const getStatusHilang = (item) => {
    if (item.sudah_diganti) {
      return { status: 'replaced', label: 'Sudah Diganti', color: '#10b981' };
    }
    
    if (item.dalam_proses_ganti) {
      return { status: 'processing', label: 'Dalam Proses', color: '#f59e0b' };
    }
    
    const today = new Date();
    const lostDate = new Date(item.tanggal_hilang);
    const diffDays = Math.ceil((today - lostDate) / (1000 * 60 * 60 * 24));
    
    if (diffDays > 30) {
      return { status: 'overdue', label: 'Terlalu Lama', color: '#dc2626' };
    } else if (diffDays > 14) {
      return { status: 'urgent', label: 'Mendesak', color: '#ef4444' };
    } else {
      return { status: 'new', label: 'Baru Hilang', color: '#f59e0b' };
    }
  };

  // Filter dan sort
  const filterBukuHilang = (searchTerm, statusFilter, sortBy = 'tanggal') => {
    let filtered = bukuHilang;
    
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
        const status = getStatusHilang(item);
        return status.status === statusFilter;
      });
    }
    
    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'nilai_ganti':
          return b.nilai_ganti - a.nilai_ganti;
        case 'nama':
          return a.anggota_nama?.localeCompare(b.anggota_nama);
        case 'tanggal':
          return new Date(b.tanggal_hilang) - new Date(a.tanggal_hilang);
        case 'status':
          { const statusA = getStatusHilang(a);
          const statusB = getStatusHilang(b);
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
        params: { format, type: 'lost_books' },
        responseType: 'blob'
      });
      
      // Download file
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `buku_hilang_${new Date().toISOString().split('T')[0]}.${format}`);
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

  // Generate laporan
  const generateLaporan = async (periode) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/payments/report`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { periode, type: 'lost_books' },
        responseType: 'blob'
      });
      
      // Download file
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `laporan_buku_hilang_${periode}_${new Date().toISOString().split('T')[0]}.pdf`);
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
    fetchBukuHilang();
  }, []);

  return {
    bukuHilang,
    loading,
    error,
    stats,
    fetchBukuHilang,
    tandaiHilang,
    prosesGanti,
    batalkanHilang,
    kirimTagihan,
    getReplacementMethods,
    getStatusHilang,
    filterBukuHilang,
    exportData,
    generateLaporan
  };
};