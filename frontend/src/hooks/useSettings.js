import { useState, useEffect } from "react";

const API_URL = "http://localhost:5000";

export function useSettings() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const token = localStorage.getItem("token");
  const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchSettings(); }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/dashboard/settings`, { headers });
      const data = await res.json();
      const obj = {};
      (data.settings || []).forEach(s => { obj[s.setting_key] = s.setting_value; });
      setSettings(obj);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const entries = Object.entries(settings).map(([key, value]) => ({ key, value }));
      await fetch(`${API_URL}/api/dashboard/settings`, {
        method: "PUT",
        headers,
        body: JSON.stringify({ settings: entries })
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      alert("Gagal menyimpan pengaturan");
    } finally {
      setSaving(false);
    }
  };

  return { settings, loading, saving, saved, handleChange, handleSave };
}
