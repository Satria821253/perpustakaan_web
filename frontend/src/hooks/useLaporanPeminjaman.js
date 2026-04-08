import { useState, useEffect } from "react";
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export function useLaporanPeminjaman() {
  const [period, setPeriod] = useState('30');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [stats, setStats] = useState({ total: 0, aktif: 0, selesai: 0, terlambat: 0 });
  const [trendData, setTrendData] = useState([]);
  const [rows, setRows] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRows, setTotalRows] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => { setPage(1); }, [period, statusFilter]);
  useEffect(() => { fetchData(); }, [period, statusFilter, page]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, listRes] = await Promise.all([
        fetch(`http://localhost:5000/api/borrowings/stats?period=${period}`),
        fetch(`http://localhost:5000/api/borrowings/list?period=${period}&status=${statusFilter}&page=${page}&limit=15`)
      ]);
      const statsData = await statsRes.json();
      const listData = await listRes.json();
      setStats(statsData.stats || { total: 0, aktif: 0, selesai: 0, terlambat: 0 });
      setTrendData(statsData.trend || []);
      setRows(listData.rows || []);
      setTotalPages(listData.totalPages || 1);
      setTotalRows(listData.total || 0);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportExcel = () => {
    const header = 'No,Anggota,Judul Buku,Tgl Pinjam,Tgl Kembali,Status,Kanal,Denda\n';
    const body = rows.map((r, i) =>
      `${i + 1},"${r.anggota}","${r.judul}",${r.tanggal_pinjam},${r.tanggal_kembali},${r.status},${r.kanal},${r.denda}`
    ).join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI('data:text/csv;charset=utf-8,' + header + body));
    link.setAttribute('download', `laporan-peminjaman-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Laporan Peminjaman', 14, 18);
    doc.setFontSize(9);
    doc.text(`Periode: ${period === '7' ? '7 Hari' : period === '30' ? '1 Bulan' : period === '90' ? '3 Bulan' : '1 Tahun'} | ${new Date().toLocaleDateString('id-ID')}`, 14, 25);
    doc.autoTable({
      startY: 30,
      head: [['No', 'Anggota', 'Judul Buku', 'Tgl Pinjam', 'Tgl Kembali', 'Status', 'Denda']],
      body: rows.map((r, i) => [i + 1, r.anggota, r.judul, r.tanggal_pinjam, r.tanggal_kembali, r.status, r.denda > 0 ? `Rp ${r.denda.toLocaleString('id')}` : '-']),
      styles: { fontSize: 8 }
    });
    doc.save(`laporan-peminjaman-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return { period, setPeriod, statusFilter, setStatusFilter, page, setPage, stats, trendData, rows, totalPages, totalRows, loading, exportExcel, exportPDF };
}
