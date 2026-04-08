import { useState, useEffect } from "react";
import { booksAPI, membersAPI, borrowingsAPI } from "../services/api";

export function usePinjamOffline() {
  const [step, setStep] = useState(1);
  const [anggota, setAnggota] = useState(null);
  const [buku, setBuku] = useState(null);
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [searchAnggota, setSearchAnggota] = useState("");
  const [searchBuku, setSearchBuku] = useState("");
  const [selectedAnggota, setSelectedAnggota] = useState(null);
  const [selectedBuku, setSelectedBuku] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [borrowResult, setBorrowResult] = useState(null);

  useEffect(() => { fetchBooks(); fetchRecentMembers(); }, []);

  useEffect(() => {
    if (searchAnggota.length >= 2) searchMembers();
    else if (searchAnggota.length === 0) fetchRecentMembers();
  }, [searchAnggota]);

  const fetchRecentMembers = async () => {
    try {
      const data = await membersAPI.search("");
      setMembers(data.members || []);
    } catch (e) { setMembers([]); }
  };

  const searchMembers = async () => {
    try {
      const data = await membersAPI.search(searchAnggota);
      setMembers(data.members || []);
    } catch (e) { setMembers([]); }
  };

  const fetchBooks = async () => {
    try {
      const res = await booksAPI.getAll();
      setBooks(Array.isArray(res.books) ? res.books : []);
    } catch (e) { setBooks([]); }
  };

  const handleBorrow = async () => {
    setLoading(true);
    try {
      const result = await borrowingsAPI.borrowOffline(anggota.user_id, buku.id);
      setBorrowResult(result);
      setSuccess(true);
    } catch (err) {
      alert(`Gagal: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep(1); setAnggota(null); setBuku(null);
    setSelectedAnggota(null); setSelectedBuku(null);
    setSearchAnggota(""); setSearchBuku("");
    setSuccess(false); setBorrowResult(null);
  };

  const filteredAnggota = members.map(m => ({
    id: m.nomor_anggota, nama: m.nama, email: m.email,
    aktif: m.buku_dipinjam || 0, maxPinjam: 3,
    telp: m.no_telepon, user_id: m.id,
    status: m.status, photo_profile: m.photo_profile
  }));

  const filteredBuku = books.filter(b => {
    const s = searchBuku.toLowerCase();
    return (b.judul || "").toLowerCase().includes(s) || (b.pengarang || "").toLowerCase().includes(s);
  });

  return {
    step, setStep, anggota, setAnggota, buku, setBuku,
    searchAnggota, setSearchAnggota, searchBuku, setSearchBuku,
    selectedAnggota, setSelectedAnggota, selectedBuku, setSelectedBuku,
    loading, success, borrowResult,
    filteredAnggota, filteredBuku,
    handleBorrow, reset
  };
}
