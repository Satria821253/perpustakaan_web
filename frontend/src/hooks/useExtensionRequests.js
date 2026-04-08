import { useState, useEffect } from "react";

const API_URL = "http://localhost:5000";

export function useExtensionRequests(filter) {
  const [requests, setRequests] = useState([]);
  const [allRequests, setAllRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(null);

  const token = () => localStorage.getItem("token");
  const headers = () => ({ Authorization: `Bearer ${token()}`, "Content-Type": "application/json" });

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setRequests(allRequests.filter(r => r.status === filter));
  }, [filter, allRequests]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/borrowings/extension-requests`, { headers: headers() });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setAllRequests(data.requests || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId) => {
    if (!confirm("Setujui request perpanjangan ini?")) return;
    setProcessing(requestId);
    try {
      const res = await fetch(`${API_URL}/api/borrowings/extension-approve/${requestId}`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ action: "approve" })
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.error || "Failed"); }
      const result = await res.json();
      alert(`Perpanjangan disetujui! Durasi tambahan: ${result.durasi_tambahan || "7 hari"}`);
      await fetchAll();
    } catch (e) {
      alert(e.message);
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (requestId) => {
    const reason = prompt("Alasan penolakan:");
    if (!reason) return;
    setProcessing(requestId);
    try {
      const res = await fetch(`${API_URL}/api/borrowings/extension-approve/${requestId}`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ action: "reject", rejection_reason: reason })
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.error || "Failed"); }
      alert("Request perpanjangan ditolak");
      await fetchAll();
    } catch (e) {
      alert(e.message);
    } finally {
      setProcessing(null);
    }
  };

  const pendingCount = allRequests.filter(r => r.status === "pending").length;
  const approvedCount = allRequests.filter(r => r.status === "approved").length;
  const rejectedCount = allRequests.filter(r => r.status === "rejected").length;

  return { requests, loading, processing, pendingCount, approvedCount, rejectedCount, handleApprove, handleReject };
}
