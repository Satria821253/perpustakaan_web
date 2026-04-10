import { useState } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export const useBackupRestore = () => {
  const [loading, setLoading] = useState(false);
  const [backupHistory, setBackupHistory] = useState([]);
  const [error, setError] = useState(null);

  // Create backup
  const createBackup = async (backupData) => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/backup/create`, backupData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Refresh backup history
      await fetchBackupHistory();
      
      return response.data;
    } catch (err) {
      console.error('Error creating backup:', err);
      setError(err.response?.data?.message || 'Gagal membuat backup');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Fetch backup history
  const fetchBackupHistory = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/backup/history`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setBackupHistory(response.data.backups || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching backup history:', err);
      setError(err.response?.data?.message || 'Gagal memuat riwayat backup');
    } finally {
      setLoading(false);
    }
  };

  // Download backup
  const downloadBackup = async (backupId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/backup/download/${backupId}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `backup_${backupId}_${new Date().toISOString().split('T')[0]}.sql`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      return true;
    } catch (err) {
      console.error('Error downloading backup:', err);
      setError(err.response?.data?.message || 'Gagal mengunduh backup');
      throw err;
    }
  };

  // Restore from backup
  const restoreBackup = async (backupId) => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/backup/restore/${backupId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      return response.data;
    } catch (err) {
      console.error('Error restoring backup:', err);
      setError(err.response?.data?.message || 'Gagal melakukan restore');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Delete backup
  const deleteBackup = async (backupId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE_URL}/backup/${backupId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Refresh backup history
      await fetchBackupHistory();
      
      return true;
    } catch (err) {
      console.error('Error deleting backup:', err);
      setError(err.response?.data?.message || 'Gagal menghapus backup');
      throw err;
    }
  };

  // Upload backup file
  const uploadBackup = async (file) => {
    try {
      setLoading(true);
      setError(null);
      
      const formData = new FormData();
      formData.append('backup', file);
      
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/backup/upload`, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      // Refresh backup history
      await fetchBackupHistory();
      
      return response.data;
    } catch (err) {
      console.error('Error uploading backup:', err);
      setError(err.response?.data?.message || 'Gagal mengupload backup');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Get backup statistics
  const getBackupStats = () => {
    const totalBackups = backupHistory.length;
    const totalSize = backupHistory.reduce((sum, backup) => sum + (backup.size || 0), 0);
    const lastBackup = backupHistory.length > 0 ? backupHistory[0] : null;
    
    return {
      totalBackups,
      totalSize,
      lastBackup,
      formattedSize: formatFileSize(totalSize)
    };
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Get backup types
  const getBackupTypes = () => {
    return [
      { value: 'full', label: 'Full Backup', description: 'Backup seluruh database' },
      { value: 'data_only', label: 'Data Only', description: 'Backup data tanpa struktur' },
      { value: 'structure_only', label: 'Structure Only', description: 'Backup struktur tanpa data' },
      { value: 'incremental', label: 'Incremental', description: 'Backup perubahan sejak backup terakhir' }
    ];
  };

  return {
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
  };
};