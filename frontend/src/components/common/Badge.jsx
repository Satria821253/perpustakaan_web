export default function Badge({ children, variant = "default", size = "md" }) {
  const variants = {
    success: "badge-success",
    warning: "badge-warning",
    danger: "badge-danger",
    info: "badge-info",
    default: "badge-default"
  };

  const sizes = {
    sm: "badge-sm",
    md: "badge-md"
  };

  return (
    <span className={`badge ${variants[variant]} ${sizes[size]}`}>
      {children}
    </span>
  );
}
