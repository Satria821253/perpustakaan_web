import { useState, useEffect } from 'react';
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

  // Fetch coin config
  const fetchConfig = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/points/coin-config`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setConfig(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat konfigurasi');
    } finally {
      setLoading(false);
    }
  };

  // Update coin value
  const updateCoinValue = async (newValue) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/points/coin-config`, {
        nilai_koin_rupiah: parseInt(newValue)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setConfig(response.data);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal update nilai koin');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Fetch users with coins
  const fetchUsers = async (search = '') => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      
      const response = await axios.get(`${API_BASE_URL}/users/coin-list?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setUsers(response.data.users || []);
      setStats(response.data.stats || {});
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat daftar user');
    } finally {
      setLoading(false);
    }
  };

  // Add coins to user
  const addCoins = async (userId, amount, reason) => {
    try {
      setIsAddingCoins(true);
      
      // Optimistic update
      const optimisticKoin = parseInt(amount);
      const userIndex = users.findIndex(u => u.id === userId);
      if (userIndex !== -1) {
        const newUsers = [...users];
        newUsers[userIndex] = {...newUsers[userIndex], koin: newUsers[userIndex].koin + optimisticKoin};
        setUsers(newUsers);
      }
      if (selectedUser?.id === userId) {
        setSelectedUser({...selectedUser, koin: selectedUser.koin + optimisticKoin});
      }

      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/points/admin/add-coins/${userId}`, {
        amount: optimisticKoin,
        reason: reason || 'Penambahan manual admin'
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Update with exact backend value
      if (userIndex !== -1) {
        const newUsers = [...users];
        newUsers[userIndex] = {...newUsers[userIndex], koin: response.data.new_balance};
        setUsers(newUsers);
      }
      if (selectedUser?.id === userId) {
        setSelectedUser({...selectedUser, koin: response.data.new_balance});
      }

      await fetchUsers(searchTerm);
      setError(null);
      return response.data;
    } catch (err) {
      // Revert optimistic
      await fetchUsers(searchTerm);
      setError(err.response?.data?.message || 'Gagal tambah koin');
      throw err;
    } finally {
      setIsAddingCoins(false);
    }
  };

  // Deduct coins from user
  const deductCoins = async (userId, amount, reason) => {
    try {
      setIsDeductingCoins(true);
      
      // Optimistic update
      const optimisticKoin = parseInt(amount);
      const userIndex = users.findIndex(u => u.id === userId);
      if (userIndex !== -1) {
        const newUsers = [...users];
        newUsers[userIndex] = {...newUsers[userIndex], koin: newUsers[userIndex].koin - optimisticKoin};
        setUsers(newUsers);
      }
      if (selectedUser?.id === userId) {
        setSelectedUser({...selectedUser, koin: selectedUser.koin - optimisticKoin});
      }

      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_BASE_URL}/points/admin/deduct-coins/${userId}`, {
        amount: optimisticKoin,
        reason: reason || 'Pengurangan manual admin'
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Update with exact backend value
      if (userIndex !== -1) {
        const newUsers = [...users];
        newUsers[userIndex] = {...newUsers[userIndex], koin: response.data.new_balance};
        setUsers(newUsers);
      }
      if (selectedUser?.id === userId) {
        setSelectedUser({...selectedUser, koin: response.data.new_balance});
      }

      await fetchUsers(searchTerm);
      setError(null);
      return response.data;
    } catch (err) {
      // Revert optimistic
      await fetchUsers(searchTerm);
      setError(err.response?.data?.message || 'Gagal kurangi koin');
      throw err;
    } finally {
      setIsDeductingCoins(false);
    }
  };

  // Filter users
  const filteredUsers = users.filter(user => 
    user.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.nomor_anggota?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Refresh all data
  const refreshData = () => {
    fetchConfig();
    fetchUsers(searchTerm);
  };

  useEffect(() => {
    refreshData();
  }, []);

  return {
    config,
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
