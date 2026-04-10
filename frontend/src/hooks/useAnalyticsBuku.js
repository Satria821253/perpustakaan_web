import { useState, useEffect, useCallback, useRef } from "react";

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

  // Export functions
  const exportPDF = useCallback(() => {
    console.log('📄 Exporting PDF...');
  }, []);

  const exportExcel = useCallback(() => {
    console.log('📊 Exporting Excel...');
  }, []);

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