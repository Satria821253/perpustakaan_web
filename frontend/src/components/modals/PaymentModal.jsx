import { useState } from "react";
import api from "../../services/axios";
import "../../styles/modal.css";

export default function PaymentModal({ borrowing, onClose, onSuccess }) {
  const [paymentMethod, setPaymentMethod] = useState("koin");
  const [loading, setLoading] = useState(false);

  const paymentMethods = [
    { value: "koin", label: "Koin", icon: "🪙" },
    { value: "dana", label: "DANA", icon: "💳" },
    { value: "gopay", label: "GoPay", icon: "💳" },
    { value: "ovo", label: "OVO", icon: "💳" },
    { value: "shopeepay", label: "ShopeePay", icon: "💳" },
  ];

  const handlePayment = async () => {
    try {
      setLoading(true);
      const res = await api.post("/payments/denda", {
        borrowing_id: borrowing.id,
        payment_method: paymentMethod
      });

      if (paymentMethod === "koin") {
        alert(res.data.message);
        onSuccess();
      } else {
        // Redirect ke payment URL (simulasi)
        alert(`Redirect ke: ${res.data.payment_url}\n\nDalam aplikasi nyata, ini akan membuka halaman pembayaran ${paymentMethod.toUpperCase()}`);
        window.open(res.data.payment_url, "_blank");
      }
    } catch (error) {
      alert(error.response?.data?.message || "Pembayaran gagal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "450px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 600 }}>Bayar Denda</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: "24px", cursor: "pointer", color: "#8b92a5" }}>×</button>
        </div>

        {/* Info Denda */}
        <div style={{ background: "#fff1f2", border: "1px solid #fecdd3", padding: "16px", borderRadius: "8px", marginBottom: "20px" }}>
          <div style={{ fontSize: "11px", color: "#dc2626", marginBottom: "4px" }}>TOTAL DENDA</div>
          <div style={{ fontSize: "28px", fontWeight: 700, color: "#ef4444", marginBottom: "8px" }}>
            Rp {borrowing.denda.toLocaleString()}
          </div>
          <div style={{ fontSize: "12px", color: "#991b1b" }}>
            Anggota: {borrowing.user_name} | Buku: {borrowing.book_title}
          </div>
        </div>

        {/* Pilih Metode Pembayaran */}
        <div style={{ marginBottom: "20px" }}>
          <label style={{ fontSize: "13px", fontWeight: 500, color: "#374151", marginBottom: "8px", display: "block" }}>
            Pilih Metode Pembayaran
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
            {paymentMethods.map((method) => (
              <button
                key={method.value}
                onClick={() => setPaymentMethod(method.value)}
                style={{
                  padding: "12px",
                  border: `2px solid ${paymentMethod === method.value ? "#2563eb" : "#e8eaed"}`,
                  borderRadius: "8px",
                  background: paymentMethod === method.value ? "#eff6ff" : "#fff",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: "13px",
                  fontWeight: 500,
                  color: paymentMethod === method.value ? "#2563eb" : "#374151",
                  transition: "all 0.2s"
                }}
              >
                <span style={{ fontSize: "20px" }}>{method.icon}</span>
                {method.label}
              </button>
            ))}
          </div>
        </div>

        {/* Info Koin */}
        {paymentMethod === "koin" && (
          <div style={{ background: "#fffbeb", border: "1px solid #fde68a", padding: "12px", borderRadius: "8px", marginBottom: "20px" }}>
            <div style={{ fontSize: "12px", color: "#92400e" }}>
              💡 Saldo koin saat ini: <strong>{borrowing.koin || 0} koin</strong>
              <br />
              {borrowing.koin < borrowing.denda && (
                <span style={{ color: "#dc2626" }}>⚠️ Koin tidak cukup untuk pembayaran</span>
              )}
            </div>
          </div>
        )}

        {/* Button Bayar */}
        <button
          onClick={handlePayment}
          disabled={loading || (paymentMethod === "koin" && borrowing.koin < borrowing.denda)}
          style={{
            width: "100%",
            padding: "12px",
            background: loading || (paymentMethod === "koin" && borrowing.koin < borrowing.denda) ? "#d1d5db" : "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            fontSize: "14px",
            fontWeight: 600,
            cursor: loading || (paymentMethod === "koin" && borrowing.koin < borrowing.denda) ? "not-allowed" : "pointer",
            fontFamily: "'Inter', sans-serif"
          }}
        >
          {loading ? "Memproses..." : `Bayar Rp ${borrowing.denda.toLocaleString()}`}
        </button>
      </div>
    </div>
  );
}
