const COLOR_MAP = {
  blue:   { bg: "#eff6ff", text: "#2563eb" },
  green:  { bg: "#f0fdf4", text: "#16a34a" },
  red:    { bg: "#fff1f2", text: "#ef4444" },
  amber:  { bg: "#fffbeb", text: "#d97706" },
  purple: { bg: "#f5f3ff", text: "#7c3aed" },
  gray:   { bg: "#f3f4f6", text: "#6b7280" },
};

export default function Chip({ children, color }) {
  const s = COLOR_MAP[color] || COLOR_MAP.gray;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center",
      padding: "3px 9px", borderRadius: 6,
      fontSize: 11.5, fontWeight: 500,
      background: s.bg, color: s.text, whiteSpace: "nowrap"
    }}>
      {children}
    </span>
  );
}
