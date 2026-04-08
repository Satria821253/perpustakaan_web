export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  ENDPOINTS: {
    // Auth
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    LOGOUT: '/api/auth/logout',
    
    // Books
    BOOKS: '/api/books',
    BOOK_BY_ID: (id) => `/api/books/${id}`,
    BOOK_STATS: '/api/books/stats',
    UPLOAD_COVER: '/api/books/upload-cover',
    UPLOAD_PREVIEW: '/api/books/upload-preview',
    
    // Categories
    CATEGORIES: '/api/categories',
    CATEGORY_BY_ID: (id) => `/api/categories/${id}`,
    
    // Genres
    GENRES: '/api/genres',
    GENRE_BY_ID: (id) => `/api/genres/${id}`,
    
    // Borrowings
    BORROWINGS: '/api/borrowings',
    BORROWING_BY_ID: (id) => `/api/borrowings/${id}`,
    BORROWING_STATS: '/api/borrowings/stats',
    
    // Users
    USERS: '/api/users',
    USER_BY_ID: (id) => `/api/users/${id}`,
    
    // Payments
    PAYMENTS: '/api/payments',
    PAYMENT_STATS: '/api/payments/stats',
    
    // Dashboard
    DASHBOARD_STATS: '/api/dashboard/stats',
    DASHBOARD_PETUGAS: '/api/dashboard/petugas',
    DASHBOARD_MEMBER_STATS: '/api/dashboard/member-stats',
    
    // Analytics
    ANALYTICS: '/api/analytics/analytics',
  },
  TIMEOUT: 30000,
  HEADERS: {
    'Content-Type': 'application/json',
  }
};

export const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};
