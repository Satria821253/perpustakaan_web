import { useState, useEffect } from "react";
import { membersAPI } from "../services/api";

const API_URL = "http://localhost:5000";

export function useMembers() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 20
  });

  useEffect(() => { fetchMembers(); }, []);

  const fetchMembers = async (q = "", page = 1) => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: pagination.itemsPerPage,
        ...(q.length >= 2 && { q })
      };
      
      const res = q.length >= 2 
        ? await membersAPI.search(q) 
        : await membersAPI.getAll(params);
      
      setMembers(res.members || []);
      
      // Update pagination info
      if (res.pagination) {
        setPagination({
          currentPage: res.pagination.page || 1,
          totalPages: res.pagination.totalPages || 1,
          totalItems: res.pagination.total || 0,
          itemsPerPage: res.pagination.limit || 20
        });
      }
    } catch (error) {
      console.error('Fetch members error:', error);
      setMembers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    const val = e.target.value;
    setSearch(val);
    fetchMembers(val, 1); // Reset to page 1 when searching
  };

  const handlePageChange = (page) => {
    fetchMembers(search, page);
  };

  return { 
    members, 
    loading, 
    search, 
    pagination,
    handleSearch, 
    handlePageChange 
  };
}

export function useMemberDetail() {
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const openDetail = async (id) => {
    setDetailLoading(true);
    setSelected(null);
    try {
      const res = await membersAPI.getDetail(id);
      setSelected(res);
    } catch (err) {
      console.error(err);
    } finally {
      setDetailLoading(false);
    }
  };

  return { selected, detailLoading, openDetail };
}

export function useResetReservation() {
  const [resetLoading, setResetLoading] = useState(null);

  const handleResetReservation = async (userId) => {
    if (!confirm("Reset semua kode reservasi aktif anggota ini?")) return;
    setResetLoading(userId);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/api/users/members/${userId}/reset-reservation`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      alert(data.message || "Berhasil direset");
    } catch {
      alert("Gagal reset reservasi");
    } finally {
      setResetLoading(null);
    }
  };

  return { resetLoading, handleResetReservation };
}
