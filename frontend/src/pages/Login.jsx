import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Login({ setIsLoggedIn }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/auth/login-web", { email, password });
      
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      
      setIsLoggedIn(true);
      
      // Redirect berdasarkan role dengan full page reload
      if (res.data.user.role === "admin") {
        window.location.href = "/dashboard/admin";
      } else if (res.data.user.role === "petugas") {
        window.location.href = "/dashboard/petugas";
      } else {
        window.location.href = "/dashboard";
      }
    } catch (err) {
      setError(err.response?.data?.message || "Login gagal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: "100vh", 
      background: "#f5f6fa",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px",
      fontFamily: "'Inter', sans-serif"
    }}>
      <div style={{ 
        background: "#fff", 
        padding: "40px", 
        borderRadius: "10px", 
        border: "1px solid #e8eaed",
        boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
        width: "100%",
        maxWidth: "420px"
      }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ 
            width: "56px", 
            height: "56px", 
            background: "#2563eb", 
            borderRadius: "12px", 
            display: "inline-flex", 
            alignItems: "center", 
            justifyContent: "center", 
            marginBottom: "16px"
          }}>
            <span style={{ color: "white", fontWeight: 700, fontSize: "24px" }}>Ei</span>
          </div>
          <h2 style={{ 
            margin: "0 0 6px 0", 
            color: "#1a1d23",
            fontSize: "20px",
            fontWeight: "600"
          }}>
            Ei-Book Login
          </h2>
          <p style={{ margin: 0, color: "#8b92a5", fontSize: "13px" }}>
            Masuk ke dashboard perpustakaan
          </p>
        </div>
        
        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: "16px" }}>
            <label style={{ 
              display: "block", 
              marginBottom: "6px",
              color: "#1a1d23",
              fontSize: "13px",
              fontWeight: "500"
            }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Masukkan email"
              style={{ 
                width: "100%", 
                padding: "10px 14px",
                border: "1px solid #e8eaed",
                borderRadius: "8px",
                fontSize: "13.5px",
                outline: "none",
                transition: "all 0.12s",
                boxSizing: "border-box",
                background: "#f9fafb",
                color: "#1a1d23"
              }}
              onFocus={(e) => { e.target.style.borderColor = "#2563eb"; e.target.style.background = "#fff"; }}
              onBlur={(e) => { e.target.style.borderColor = "#e8eaed"; e.target.style.background = "#f9fafb"; }}
            />
          </div>

          <div style={{ marginBottom: "16px" }}>
            <label style={{ 
              display: "block", 
              marginBottom: "6px",
              color: "#1a1d23",
              fontSize: "13px",
              fontWeight: "500"
            }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Masukkan password"
              style={{ 
                width: "100%", 
                padding: "10px 14px",
                border: "1px solid #e8eaed",
                borderRadius: "8px",
                fontSize: "13.5px",
                outline: "none",
                transition: "all 0.12s",
                boxSizing: "border-box",
                background: "#f9fafb",
                color: "#1a1d23"
              }}
              onFocus={(e) => { e.target.style.borderColor = "#2563eb"; e.target.style.background = "#fff"; }}
              onBlur={(e) => { e.target.style.borderColor = "#e8eaed"; e.target.style.background = "#f9fafb"; }}
            />
          </div>

          {error && (
            <div style={{ 
              padding: "10px 14px",
              background: "#fff1f2",
              color: "#dc2626",
              borderRadius: "8px",
              marginBottom: "16px",
              fontSize: "12.5px",
              border: "1px solid #fecdd3",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              {error}
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading} 
            style={{ 
              width: "100%", 
              padding: "11px",
              background: loading ? "#93c5fd" : "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontSize: "13.5px",
              fontWeight: "600",
              cursor: loading ? "not-allowed" : "pointer",
              transition: "all 0.12s",
              fontFamily: "'Inter', sans-serif"
            }}
            onMouseOver={(e) => !loading && (e.target.style.background = "#1d4ed8")}
            onMouseOut={(e) => !loading && (e.target.style.background = "#2563eb")}
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <button 
          onClick={() => navigate("/")}
          style={{ 
            width: "100%", 
            padding: "10px",
            marginTop: "10px",
            background: "#fff",
            color: "#6b7280",
            border: "1px solid #e8eaed",
            borderRadius: "8px",
            fontSize: "13px",
            fontWeight: "500",
            cursor: "pointer",
            transition: "all 0.12s",
            fontFamily: "'Inter', sans-serif"
          }}
          onMouseOver={(e) => { e.target.style.borderColor = "#d1d5db"; e.target.style.color = "#374151"; }}
          onMouseOut={(e) => { e.target.style.borderColor = "#e8eaed"; e.target.style.color = "#6b7280"; }}
        >
          Kembali
        </button>

        <div style={{
          marginTop: "20px",
          padding: "14px",
          background: "#f9fafb",
          borderRadius: "8px",
          border: "1px solid #e8eaed"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="16" x2="12" y2="12"/>
              <line x1="12" y1="8" x2="12.01" y2="8"/>
            </svg>
            <p style={{ margin: 0, fontSize: "11.5px", color: "#6b7280", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.4px" }}>
              Akun Demo
            </p>
          </div>
          <p style={{ margin: "0 0 4px 0", fontSize: "12.5px", color: "#1a1d23" }}>
            <strong>Admin:</strong> admin@eibook.com
          </p>
          <p style={{ margin: "0 0 4px 0", fontSize: "12.5px", color: "#1a1d23" }}>
            <strong>Petugas:</strong> petugas@eibook.com
          </p>
          <p style={{ margin: 0, fontSize: "12.5px", color: "#1a1d23" }}>
            <strong>Password:</strong> admin123
          </p>
        </div>
      </div>
    </div>
  );
}
