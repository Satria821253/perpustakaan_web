import { useState, useEffect } from "react";

export function useAnalyticsBuku() {
  const [period, setPeriod] = useState("30");
  const [analytics, setAnalytics] = useState({
    stats: { totalBooks: 0, newBooksThisPeriod: 0, borrowingsThisPeriod: 0, borrowingsPrevPeriod: 0, avgRating: 0, avgRatingThisPeriod: 0, criticalStock: 0, outOfStock: 0 },
    topRated: [], mostPopular: [], mostRead: [], monthlyTrend: [], ratingTrend: [], ulasanTrend: [], bacaTrend: [], categoryDistribution: [], genreDistribution: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAnalytics(); }, [period]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/api/analytics/analytics?period=${period}`);
      const data = await res.json();
      setAnalytics({
        stats: data.stats || analytics.stats,
        topRated: data.topRated || [],
        mostPopular: data.mostPopular || [],
        mostRead: data.mostRead || [],
        monthlyTrend: data.monthlyTrend || [],
        ratingTrend: data.ratingTrend || [],
        ulasanTrend: data.ulasanTrend || [],
        bacaTrend: data.bacaTrend || [],
        categoryDistribution: data.categoryDistribution || [],
        genreDistribution: data.genreDistribution || []
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return { period, setPeriod, analytics, loading };
}
