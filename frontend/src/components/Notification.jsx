export default function Notification({ notification }) {
  if (!notification.show) return null;

  const getStyles = () => {
    const baseStyles = {
      position: "fixed",
      top: "20px",
      right: "20px",
      padding: "12px 16px",
      borderRadius: "8px",
      fontSize: "14px",
      fontWeight: "500",
      zIndex: 1000,
      minWidth: "300px",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
      display: "flex",
      alignItems: "center",
      gap: "8px"
    };

    switch (notification.type) {
      case "success":
        return { ...baseStyles, background: "#10b981", color: "white" };
      case "error":
        return { ...baseStyles, background: "#ef4444", color: "white" };
      default:
        return { ...baseStyles, background: "#3b82f6", color: "white" };
    }
  };

  const getIcon = () => {
    switch (notification.type) {
      case "success":
        return <i className="fas fa-check-circle"></i>;
      case "error":
        return <i className="fas fa-exclamation-circle"></i>;
      default:
        return <i className="fas fa-info-circle"></i>;
    }
  };

  return (
    <div style={getStyles()}>
      {getIcon()}
      {notification.message}
    </div>
  );
}