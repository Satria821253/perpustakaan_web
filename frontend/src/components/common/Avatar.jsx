import { useState } from "react";
import { getAvatarColor, getInitials } from "../../utils/avatarUtils";

const API_URL = "http://localhost:5000";

export default function Avatar({ name, photo, size = 36, border = false }) {
  const [err, setErr] = useState(false);
  const photoUrl = photo ? (photo.startsWith("http") ? photo : `${API_URL}${photo}`) : null;

  const containerStyle = {
    width: size, 
    height: size, 
    borderRadius: "50%",
    flexShrink: 0,
    ...(border && { border: "2px solid #e8eaed" })
  };

  if (photoUrl && !err) {
    return (
      <div style={containerStyle}>
        <img
          src={photoUrl}
          alt={name}
          onError={() => setErr(true)}
          style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }}
        />
      </div>
    );
  }

  return (
    <div style={{
      ...containerStyle,
      background: getAvatarColor(name),
      display: "flex", 
      alignItems: "center", 
      justifyContent: "center",
      color: "white", 
      fontWeight: 700, 
      fontSize: size * 0.38
    }}>
      {getInitials(name)}
    </div>
  );
}
