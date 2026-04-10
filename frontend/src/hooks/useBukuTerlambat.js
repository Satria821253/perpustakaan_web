import { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export const useBukuTerlambat = () => {
  const [bukuTerlambat, setBukuTerlambat] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalTerlambat: 0,
    totalDenda: 0,
    hariTerlambatRataRata: 0
  });

  // Fetch buku terlambat
  const fetchBukuTerlambat = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      try {
        // Coba endpoint khusus terlambat dulu
        const response = await axios.get(`${API_BASE_URL}/borrowings/borrowings`, {
          headers: { Authorization: `Bearer ${token}` },
          params: { status: 'terlambat' }
        });
        
        setBukuTerlambat(response.data.borrowings || []);
        const borrowings = response.data.borrowings || [];
        const stats = {
          totalTerlambat: borrowings.length,
          totalDenda: borrowings.reduce((sum, item) => sum + (item.denda || 0), 0),
          terlambat1_7: borrowings.filter(item => {
            const days = Math.ceil((new Date() - new Date(item.tanggal_kembali)) / (1000 * 60 * 60 * 24));
            return days >= 1 && days <= 7;
          }).length,
          terlambat8_30: borrowings.filter(item => {
            const days = Math.ceil((new Date() - new Date(item.tanggal_kembali)) / (1000 * 60 * 60 * 24));
            return days >= 8 && days <= 30;
          }).length,
          terlambatLebih30: borrowings.filter(item => {
            const days = Math.ceil((new Date() - new Date(item.tanggal_kembali)) / (1000 * 60 * 60 * 24));
            return days > 30;
          }).length
        };
        setStats(stats);
      } catch (apiError) {
        // Fallback: ambil semua borrowings dan filter yang terlambat
        console.warn('Fallback: filtering overdue from all borrowings');
        const response = await axios.get(`${API_BASE_URL}/borrowings/borrowings`, {
          headers: { Authorization: `Bearer ${token}` },
          params: { status: 'dipinjam', limit: 1000 }
        });
        
        const borrowings = response.data.borrowings || [];
        const overdueBooks = borrowings.filter(item => {
          const today = new Date();
          const returnDate = new Date(item.tanggal_kembali);
          return today > returnDate;
        });
        
        setBukuTerlambat(overdueBooks);
        const stats = {
          totalTerlambat: overdueBooks.length,
          totalDenda: overdueBooks.reduce((sum, item) => {
            const days = Math.ceil((new Date() - new Date(item.tanggal_kembali)) / (1000 * 60 * 60 * 24));
            return sum + (days * 1000);
          }, 0),
          terlambat1_7: overdueBooks.filter(item => {
            const days = Math.ceil((new Date() - new Date(item.tanggal_kembali)) / (1000 * 60 * 60 * 24));
            return days >= 1 && days <= 7;
          }).length,
          terlambat8_30: overdueBooks.filter(item => {
            const days = Math.ceil((new Date() - new Date(item.tanggal_kembali)) / (1000 * 60 * 60 * 24));
            return days >= 8 && days <= 30;
          }).length,
          terlambatLebih30: overdueBooks.filter(item => {
            const days = Math.ceil((new Date() - new Date(item.tanggal_kembali)) / (1000 * 60 * 60 * 24));
            return days > 30;
          }).length
        };
        setStats(stats);
      }
      
      setError(null);
    } catch (err) {
      console.error('Error fetching overdue books:', err);
      setError(err.response?.data?.message || 'Gagal memuat data buku terlambat');
    } finally {
      setLoading(false);
    }
  };

  // Kirim pengingat
  const kirimPengingat = async (borrowingId, type = 'email') => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/borrowings/${borrowingId}/reminder`, {
        type
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      return response.data;
    } catch (err) {
      console.error('Error sending reminder:', err);
      throw err;
    }
  };

  // Perpanjang buku
  const perpanjangBuku = async (borrowingId, durasi = 7) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/borrowings/${borrowingId}/extend`, {
        durasi
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Refresh data
      await fetchBukuTerlambat();
      
      return response.data;
    } catch (err) {
      console.error('Error extending book:', err);
      throw err;
    }
  };

  // Tandai sebagai hilang
  const tandaiHilang = async (borrowingId, keterangan) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/borrowings/${borrowingId}/mark-lost`, {
        keterangan
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Refresh data
      await fetchBukuTerlambat();
      
      return response.data;
    } catch (err) {
      console.error('Error marking book as lost:', err);
      throw err;
    }
  };

  // Hitung denda
  const hitungDenda = (tanggalKembali) => {
    const today = new Date();
    const returnDate = new Date(tanggalKembali);
    const diffTime = today - returnDate;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 0) return 0;
    
    // Denda 1000 per hari
    return diffDays * 1000;
  };

  // Get severity level
  const getSeverityLevel = (hariTerlambat) => {
    if (hariTerlambat <= 3) return { level: 'low', color: '#f59e0b', label: 'Ringan' };
    if (hariTerlambat <= 7) return { level: 'medium', color: '#ef4444', label: 'Sedang' };
    if (hariTerlambat <= 14) return { level: 'high', color: '#dc2626', label: 'Tinggi' };
    return { level: 'critical', color: '#991b1b', label: 'Kritis' };
  };

  // Filter dan sort
  const filterBukuTerlambat = (searchTerm, sortBy = 'hari_terlambat') => {
    let filtered = bukuTerlambat;
    
    if (searchTerm) {
      filtered = filtered.filter(item => 
        item.anggota_nama?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.judul?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.nomor_anggota?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'hari_terlambat':
          return b.hari_terlambat - a.hari_terlambat;
        case 'denda':
          return b.denda - a.denda;
        case 'nama':
          return a.anggota_nama?.localeCompare(b.anggota_nama);
        case 'tanggal':
          return new Date(b.tanggal_kembali) - new Date(a.tanggal_kembali);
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
      const response = await axios.get(`${API_BASE_URL}/borrowings/overdue/export`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { format },
        responseType: 'blob'
      });
      
      // Download file
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `buku_terlambat_${new Date().toISOString().split('T')[0]}.${format}`);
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

  useEffect(() => {
    fetchBukuTerlambat();
  }, []);

  return {
    bukuTerlambat,
    loading,
    error,
    stats,
    fetchBukuTerlambat,
    kirimPengingat,
    perpanjangBuku,
    tandaiHilang,
    hitungDenda,
    getSeverityLevel,
    filterBukuTerlambat,
    exportData
  };
};