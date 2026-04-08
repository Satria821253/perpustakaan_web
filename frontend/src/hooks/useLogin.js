import { useState } from "react";
import { authAPI } from "../services/api";

export function useLogin(setIsLoggedIn) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await authAPI.login(email, password);
      
      localStorage.setItem("token", res.token);
      localStorage.setItem("user", JSON.stringify(res.user));
      
      setIsLoggedIn(true);
      
      if (res.user.role === "admin") {
        window.location.href = "/dashboard/admin";
      } else if (res.user.role === "petugas") {
        window.location.href = "/dashboard/petugas";
      } else {
        window.location.href = "/dashboard";
      }
    } catch (err) {
      setError(err.message || "Login gagal");
    } finally {
      setLoading(false);
    }
  };

  return { email, setEmail, password, setPassword, error, loading, handleLogin };
}
