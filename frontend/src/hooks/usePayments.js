import { useState, useEffect } from "react";

const API_URL = "http://localhost:5000";

export function usePayments(filter) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchData(); }, [filter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: 100 });
      if (filter !== "all") params.append("payment_method", filter);
      const res = await fetch(`${API_URL}/api/payments/transactions?${params}`, { headers });
      const data = await res.json();
      setTransactions(data.transactions || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const totalAmount = transactions.reduce((sum, t) => sum + (t.amount || 0), 0);
  const totalKoin = transactions.filter(t => t.payment_method === "koin").reduce((sum, t) => sum + (t.amount || 0), 0);
  const totalEwallet = transactions.filter(t => t.payment_method !== "koin" && t.payment_method !== "tunai").reduce((sum, t) => sum + (t.amount || 0), 0);

  return { transactions, loading, totalAmount, totalKoin, totalEwallet };
}
