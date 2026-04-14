import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export const useManageKoin = () => {
  const [config, setConfig] = useState({ nilai_koin_rupiah: 1000 });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalKoin: 0,
    avgKoin: 0,
    topKoinHolder: 0
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [isAddingCoins, setIsAddingCoins] = useState(false);
  const [isDeductingCoins, setIsDeductingCoins] = useState(false);

  const getToken = () => localStorage.getItem('token');

  // FIX: Fetch coin config
  const fetchConfig = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/koin/coin-config`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      setConfig(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat konfigurasi');
    }
  }, []);

  // FIX: Added coinValue param so UI can control the input value separately
  const updateCoinValue = async (newValue) => {
    try {
      setLoading(true);
      const response = await axios.post(`${API_BASE_URL}/koin/coin-config`, {
        nilai_koin_rupiah: parseInt(newValue)
      }, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      setConfig(response.data);
      setError(null);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal update nilai koin');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // FIX: useCallback so fetchUsers can be safely used in dependency arrays
  const fetchUsers = useCallback(async (search = '') => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);

      const response = await axios.get(`${API_BASE_URL}/koin/coin-list?${params.toString()}`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });

      setUsers(response.data.users || []);
      setStats(response.data.stats || {});
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat daftar user');
    } finally {
      setLoading(false);
    }
  }, []);

  // Add coins to user
  const addCoins = async (userId, amount, reason) => {
    const optimisticKoin = parseInt(amount);
    if (!optimisticKoin || optimisticKoin <= 0) return;

    try {
      setIsAddingCoins(true);

      // Optimistic update
      setUsers(prev => prev.map(u =>
        u.id === userId ? { ...u, koin: u.koin + optimisticKoin } : u
      ));
      setSelectedUser(prev =>
        prev?.id === userId ? { ...prev, koin: prev.koin + optimisticKoin } : prev
      );

      const response = await axios.post(
        `${API_BASE_URL}/koin/admin/add-coins/${userId}`,
        { amount: optimisticKoin, reason: reason || 'Penambahan manual admin' },
        { headers: { Authorization: `Bearer ${getToken()}` } }
      );

      // FIX: Update with exact backend value
      setUsers(prev => prev.map(u =>
        u.id === userId ? { ...u, koin: response.data.new_balance } : u
      ));
      setSelectedUser(prev =>
        prev?.id === userId ? { ...prev, koin: response.data.new_balance } : prev
      );

      setError(null);
      return response.data;
    } catch (err) {
      // Revert optimistic on error
      await fetchUsers(searchTerm);
      setSelectedUser(prev => {
        const reverted = users.find(u => u.id === userId);
        return prev?.id === userId ? { ...prev, koin: reverted?.koin ?? prev.koin } : prev;
      });
      setError(err.response?.data?.message || 'Gagal tambah koin');
      throw err;
    } finally {
      setIsAddingCoins(false);
    }
  };

  // Deduct coins from user
  const deductCoins = async (userId, amount, reason) => {
    const optimisticKoin = parseInt(amount);
    if (!optimisticKoin || optimisticKoin <= 0) return;

    try {
      setIsDeductingCoins(true);

      // Optimistic update
      setUsers(prev => prev.map(u =>
        u.id === userId ? { ...u, koin: u.koin - optimisticKoin } : u
      ));
      setSelectedUser(prev =>
        prev?.id === userId ? { ...prev, koin: prev.koin - optimisticKoin } : prev
      );

      const response = await axios.post(
        `${API_BASE_URL}/koin/admin/deduct-coins/${userId}`,
        { amount: optimisticKoin, reason: reason || 'Pengurangan manual admin' },
        { headers: { Authorization: `Bearer ${getToken()}` } }
      );

      // FIX: Update with exact backend value
      setUsers(prev => prev.map(u =>
        u.id === userId ? { ...u, koin: response.data.new_balance } : u
      ));
      setSelectedUser(prev =>
        prev?.id === userId ? { ...prev, koin: response.data.new_balance } : prev
      );

      setError(null);
      return response.data;
    } catch (err) {
      await fetchUsers(searchTerm);
      setError(err.response?.data?.message || 'Gagal kurangi koin');
      throw err;
    } finally {
      setIsDeductingCoins(false);
    }
  };

  // FIX: client-side filter hanya dipakai jika backend tidak filter sendiri
  const filteredUsers = users.filter(user =>
    user.nama?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.nomor_anggota?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // FIX: refreshData pakai useCallback untuk aman di dependency array
  const refreshData = useCallback(() => {
    fetchConfig();
    fetchUsers(searchTerm);
  }, [fetchConfig, fetchUsers, searchTerm]);

  // FIX: dependency array yang benar — tidak infinite loop
  useEffect(() => {
    fetchConfig();
    fetchUsers('');
  }, [fetchConfig, fetchUsers]);

  return {
    config,
    setConfig,
    users: filteredUsers,
    stats,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    selectedUser,
    setSelectedUser,
    isAddingCoins,
    isDeductingCoins,
    fetchConfig,
    updateCoinValue,
    fetchUsers,
    addCoins,
    deductCoins,
    refreshData
  };
};