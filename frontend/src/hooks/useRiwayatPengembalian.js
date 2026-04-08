import { useState, useEffect } from "react";
import { borrowingsAPI } from "../services/api";

export function useRiwayatPengembalian(filter) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchData(); }, [filter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = { status: "dikembalikan", limit: 100 };
      if (filter === "online") params.kanal = "online";
      if (filter === "offline") params.kanal = "offline";
      const res = await borrowingsAPI.getAll(params);
      const raw = res.borrowings || [];
      setData(filter === "denda" ? raw.filter(b => b.denda > 0) : raw);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return { data, loading };
}
