import { useState } from "react";

const API_URL = "http://localhost:5000";

export function usePinjamOnline() {
  const [code, setCode] = useState("");
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [reservation, setReservation] = useState(null);
  const [success, setSuccess] = useState(false);
  const [borrowResult, setBorrowResult] = useState(null);

  const token = () => localStorage.getItem("token");
  const headers = () => ({ Authorization: `Bearer ${token()}`, "Content-Type": "application/json" });

  const verify = async () => {
    setVerifyLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/borrowings/verify-reservation`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ code })
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.error || "Kode tidak valid"); }
      const d = await res.json();
      setReservation(d.reservation);
    } catch (e) {
      alert(`Error: ${e.message}`);
    } finally {
      setVerifyLoading(false);
    }
  };

  const confirm = async () => {
    setConfirmLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/borrowings/confirm-reservation`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ code })
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.error || "Gagal konfirmasi"); }
      const d = await res.json();
      setBorrowResult(d);
      setSuccess(true);
    } catch (e) {
      alert(`Gagal: ${e.message}`);
    } finally {
      setConfirmLoading(false);
    }
  };

  const reset = () => { setCode(""); setReservation(null); setSuccess(false); setBorrowResult(null); };

  return { code, setCode, verifyLoading, confirmLoading, reservation, success, borrowResult, verify, confirm, reset };
}
