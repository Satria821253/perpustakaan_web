import { useState, useEffect } from "react";
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export function useLaporanKeuangan() {
  const [period, setPeriod] = useState('30');
  const [stats, setStats] = useState({ totalDenda: 0, lunas: 0, pending: 0, pemasukan: 0 });
  const [loading, setLoading] = useState(true);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchData(); }, [period]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/payments/stats?period=${period}`);
      const data = await response.json();
      setStats(data || { totalDenda: 0, lunas: 0, pending: 0, pemasukan: 0 });
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatRupiah = (num) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);

  const exportExcel = () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      "Metrik,Nilai\n" +
      `Total Denda,${stats.totalDenda}\n` +
      `Lunas,${stats.lunas}\n` +
      `Pending,${stats.pending}\n` +
      `Total Pemasukan,${stats.pemasukan}`;
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `laporan-keuangan-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    const date = new Date().toLocaleDateString('id-ID');
    
    doc.setFontSize(18);
    doc.text('Laporan Keuangan', 14, 20);
    doc.setFontSize(10);
    doc.text(`Periode: ${period === '7' ? '7 Hari' : period === '30' ? '1 Bulan' : period === '90' ? '3 Bulan' : '1 Tahun'}`, 14, 27);
    doc.text(`Tanggal: ${date}`, 14, 32);
    
    doc.setFontSize(12);
    doc.text('Statistik Keuangan', 14, 42);
    doc.autoTable({
      startY: 45,
      head: [['Metrik', 'Nilai']],
      body: [
        ['Total Denda', formatRupiah(stats.totalDenda)],
        ['Lunas', formatRupiah(stats.lunas)],
        ['Pending', formatRupiah(stats.pending)],
        ['Total Pemasukan', formatRupiah(stats.pemasukan)]
      ]
    });
    
    doc.save(`laporan-keuangan-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return { period, setPeriod, stats, loading, formatRupiah, exportExcel, exportPDF };
}
