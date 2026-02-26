export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount);
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

export const formatDateTime = (date) => {
  return new Date(date).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const getStatusColor = (status) => {
  const colors = {
    dipinjam: { bg: "#eff6ff", color: "#2563eb" },
    terlambat: { bg: "#fff1f2", color: "#ef4444" },
    dikembalikan: { bg: "#f0fdf4", color: "#16a34a" },
    pending: { bg: "#fffbeb", color: "#d97706" },
    approved: { bg: "#f0fdf4", color: "#16a34a" },
    rejected: { bg: "#fff1f2", color: "#ef4444" }
  };
  return colors[status] || { bg: "#f5f6fa", color: "#6b7280" };
};

export const truncateText = (text, maxLength = 50) => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};
