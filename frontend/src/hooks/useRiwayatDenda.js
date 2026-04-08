import { useState, useEffect } from "react";
import { borrowingsAPI } from "../services/api";

export function useRiwayatDenda() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await borrowingsAPI.getAll({ limit: 200 });
      setData((res.borrowings || []).filter(b => b.denda > 0));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return { data, loading };
}
