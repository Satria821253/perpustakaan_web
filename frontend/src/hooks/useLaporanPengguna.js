import { useState, useEffect } from "react";
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export function useLaporanPengguna() {
  const [period, setPeriod] = useState('7');
  const [stats, setStats] = useState({ totalAnggota: 0, baru: 0, aktif: 0, nonAktif: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, [period]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/users/report?period=${period}`);
      const data = await response.json();
      setStats(data.stats || { totalAnggota: 0, baru: 0, aktif: 0, nonAktif: 0 });
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportExcel = () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      "Metrik,Nilai\n" +
      `Total Anggota,${stats.totalAnggota}\n` +
      `Anggota Baru,${stats.baru || 0}\n` +
      `Aktif,${stats.aktif || 0}\n` +
      `Non Aktif,${stats.nonAktif || 0}`;
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `laporan-pengguna-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    const date = new Date().toLocaleDateString('id-ID');
    
    doc.setFontSize(18);
    doc.text('Laporan Pengguna', 14, 20);
    doc.setFontSize(10);
    doc.text(`Periode: ${period === '7' ? '7 Hari' : period === '30' ? '1 Bulan' : period === '90' ? '3 Bulan' : '1 Tahun'}`, 14, 27);
    doc.text(`Tanggal: ${date}`, 14, 32);
    
    doc.setFontSize(12);
    doc.text('Statistik Pengguna', 14, 42);
    doc.autoTable({
      startY: 45,
      head: [['Metrik', 'Nilai']],
      body: [
        ['Total Anggota', stats.totalAnggota],
        ['Anggota Baru', stats.baru || 0],
        ['Aktif', stats.aktif || 0],
        ['Non Aktif', stats.nonAktif || 0]
      ]
    });
    
    doc.save(`laporan-pengguna-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return { period, setPeriod, stats, loading, exportExcel, exportPDF };
}
