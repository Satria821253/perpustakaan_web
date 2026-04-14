import { useState, useEffect, useCallback, useRef } from "react";
import { jsPDF } from 'jspdf';

export function useAnalyticsBuku() {
  const [period, setPeriod] = useState("7");
  const [analytics, setAnalytics] = useState({
    stats: { totalBooks: 0, newBooksThisPeriod: 0, borrowingsThisPeriod: 0, borrowingsPrevPeriod: 0, avgRating: 0, avgRatingThisPeriod: 0, criticalStock: 0, outOfStock: 0 },
    topRated: [], mostPopular: [], mostRead: [], monthlyTrend: [], ratingTrend: [], ulasanTrend: [], bacaTrend: [], categoryDistribution: [], genreDistribution: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const abortController = useRef(null);
  const isMounted = useRef(true);

  // Simple fetch function without complex caching
  const fetchAnalytics = useCallback(async (currentPeriod) => {
    if (!isMounted.current) return;
    
    // Cancel previous request
    if (abortController.current) {
      abortController.current.abort();
    }
    abortController.current = new AbortController();

    setLoading(true);
    setError(null);
    
    try {
      const timestamp = Date.now();
      const url = `http://localhost:5000/api/analytics/analytics?period=${currentPeriod}&_t=${timestamp}`;
      
      const res = await fetch(url, {
        signal: abortController.current.signal,
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      });
      
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      
      const data = await res.json();
      
      if (!isMounted.current) return;
      
      const newAnalytics = {
        stats: data.stats || {
          totalBooks: 0, newBooksThisPeriod: 0, borrowingsThisPeriod: 0, 
          borrowingsPrevPeriod: 0, avgRating: 0, avgRatingThisPeriod: 0, 
          criticalStock: 0, outOfStock: 0
        },
        topRated: data.topRated || [],
        mostPopular: data.mostPopular || [],
        mostRead: data.mostRead || [],
        monthlyTrend: data.monthlyTrend || [],
        ratingTrend: data.ratingTrend || [],
        ulasanTrend: data.ulasanTrend || [],
        bacaTrend: data.bacaTrend || [],
        categoryDistribution: data.categoryDistribution || [],
        genreDistribution: data.genreDistribution || []
      };
      
      setAnalytics(newAnalytics);
    } catch (e) {
      if (e.name !== 'AbortError' && isMounted.current) {
        console.error('❌ Analytics fetch error:', e);
        setError(e.message);
      }
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  }, []);

  // Simple period change handler
  const handlePeriodChange = useCallback((newPeriod) => {
    setPeriod(newPeriod);
  }, []);

  const exportPDF = useCallback(() => {
    const doc = new jsPDF();
    const date = new Date().toLocaleDateString('id-ID');
    doc.setFontSize(18);
    doc.text('Analytics Buku', 14, 20);
    doc.setFontSize(10);
    doc.text(`Periode: ${period === '7' ? '7 Hari' : period === '30' ? '1 Bulan' : period === '90' ? '3 Bulan' : '1 Tahun'} | ${date}`, 14, 27);

    const stats = analytics.stats;
    doc.autoTable({
      startY: 35,
      head: [['Statistik Buku', 'Nilai']],
      body: [
        ['Total Koleksi', stats.totalBooks || 0],
        ['Dipinjam Periode Ini', stats.borrowingsThisPeriod || 0],
        ['Rating Rata-rata', stats.avgRating ? stats.avgRating.toFixed(1) : 0],
        ['Stok Kritis', stats.criticalStock || 0]
      ],
      styles: { fontSize: 10 }
    });

    doc.autoTable({
      startY: 35 + (5 * 7),
      head: [['Top Buku (Rating)', 'Pengarang']],
      body: (analytics.topRated || []).slice(0,10).map(b => [b.judul, b.pengarang]),
      styles: { fontSize: 8 }
    });
    doc.save(`analytics-buku-${new Date().toISOString().split('T')[0]}.pdf`);
  }, [analytics, period]);

  const exportExcel = useCallback(() => {
    const header = 'Statistik,Judul/Pengarang,Nilai\n';
    const body = [
      `Total Koleksi,${analytics.stats.totalBooks || 0}`,
      `Dipinjam Periode Ini,${analytics.stats.borrowingsThisPeriod || 0}`,
      `Rating Rata-rata,${analytics.stats.avgRating || 0}`,
      ...(analytics.topRated || []).slice(0,20).map(b => `Top Rated,"${b.judul}","${b.pengarang}",${b.rating}`)
    ].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI('data:text/csv;charset=utf-8,' + header + body));
    link.setAttribute('download', `analytics-buku-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
  }, [analytics]);


  const refreshData = useCallback(() => {
    fetchAnalytics(period);
  }, [period, fetchAnalytics]);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      if (abortController.current) abortController.current.abort();
    };
  }, []);

  useEffect(() => {
    fetchAnalytics(period);
  }, [period, fetchAnalytics]);

  return { 
    period, 
    setPeriod: handlePeriodChange, 
    analytics, 
    loading, 
    error, 
    exportPDF, 
    exportExcel,
    refreshData
  };
}