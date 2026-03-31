const API_URL = 'http://localhost:5000/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

// Auth API
export const authAPI = {
  login: async (email, password) => {
    const response = await fetch(`${API_URL}/auth/login-web`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Login gagal');
    }
    return response.json();
  }
};

export const booksAPI = {
  // Get all books with filters
  getAll: async (params = {}) => {
    // Hapus undefined values
    Object.keys(params).forEach(key => params[key] === undefined && delete params[key]);
    const queryString = new URLSearchParams(params).toString();
    const url = `${API_URL}/books?${queryString}`;
    const response = await fetch(url, {
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch books');
    return response.json();
  },

  // Get book statistics
  getStats: async () => {
    const response = await fetch(`${API_URL}/books/stats/summary`, {
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch stats');
    return response.json();
  },

  // Get books by category
  getByCategory: async (kategori, params = {}) => {
    return booksAPI.getAll({ ...params, kategori });
  },

  // Get popular books (sort by total_dipinjam)
  getPopular: async (params = {}) => {
    return booksAPI.getAll({ ...params, sort: 'popular' });
  },

  // Get newest books (sort by created_at)
  getNewest: async (params = {}) => {
    return booksAPI.getAll({ ...params, sort: 'newest' });
  },

  // Get books by rating
  getByRating: async (params = {}) => {
    return booksAPI.getAll({ ...params, sort: 'rating' });
  },

  // Create new book (admin only)
  create: async (bookData) => {
    const response = await fetch(`${API_URL}/books`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(bookData)
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create book');
    }
    return response.json();
  },

  // Upload cover image
  uploadCover: async (file) => {
    const formData = new FormData();
    formData.append('cover', file);
    
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/books/upload-cover`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });
    if (!response.ok) throw new Error('Failed to upload cover');
    return response.json();
  },

  // Upload preview PDF
  uploadPreview: async (file) => {
    const formData = new FormData();
    formData.append('preview', file);
    
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/books/upload-preview`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });
    if (!response.ok) throw new Error('Failed to upload preview');
    return response.json();
  },

  // Delete book
  delete: async (id) => {
    const response = await fetch(`${API_URL}/books/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to delete book');
    }
    return response.json();
  }
};

// Categories API
export const categoriesAPI = {
  getAll: async (activeOnly = true) => {
    const response = await fetch(`${API_URL}/categories?active_only=${activeOnly}`, {
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch categories');
    return response.json();
  },

  getById: async (id) => {
    const response = await fetch(`${API_URL}/categories/${id}`, {
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch category');
    return response.json();
  },

  create: async (data) => {
    const response = await fetch(`${API_URL}/categories`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create category');
    }
    return response.json();
  },

  update: async (id, data) => {
    const response = await fetch(`${API_URL}/categories/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update category');
    }
    return response.json();
  },

  delete: async (id) => {
    const response = await fetch(`${API_URL}/categories/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to delete category');
    }
    return response.json();
  },

  getStats: async (id) => {
    const response = await fetch(`${API_URL}/categories/${id}/stats`, {
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch category stats');
    return response.json();
  }
};

// Genres API
export const genresAPI = {
  getAll: async (activeOnly = true) => {
    const response = await fetch(`${API_URL}/genres?active_only=${activeOnly}`, {
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch genres');
    return response.json();
  },

  getById: async (id) => {
    const response = await fetch(`${API_URL}/genres/${id}`, {
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch genre');
    return response.json();
  },

  create: async (data) => {
    const response = await fetch(`${API_URL}/genres`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create genre');
    }
    return response.json();
  },

  update: async (id, data) => {
    const response = await fetch(`${API_URL}/genres/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update genre');
    }
    return response.json();
  },

  delete: async (id) => {
    const response = await fetch(`${API_URL}/genres/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to delete genre');
    }
    return response.json();
  },

  getStats: async (id) => {
    const response = await fetch(`${API_URL}/genres/${id}/stats`, {
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch genre stats');
    return response.json();
  }
};

// Members API
export const membersAPI = {
  search: async (query) => {
    const response = await fetch(`${API_URL}/users/search-members?q=${encodeURIComponent(query)}`, {
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to search members');
    return response.json();
  },

  getAll: async () => {
    const response = await fetch(`${API_URL}/users/members?limit=10`, {
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch members');
    return response.json();
  },

  getDetail: async (id) => {
    const response = await fetch(`${API_URL}/users/members/${id}`, {
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch member detail');
    return response.json();
  }
};

// Borrowings API
export const borrowingsAPI = {
  borrowOffline: async (user_id, book_id) => {
    const response = await fetch(`${API_URL}/borrowings/borrow-offline`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ user_id, book_id })
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to borrow book');
    }
    return response.json();
  },

  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams();
    if (params.status) queryParams.append('status', params.status);
    if (params.kanal) queryParams.append('kanal', params.kanal);
    if (params.user_id) queryParams.append('user_id', params.user_id);
    if (params.page) queryParams.append('page', params.page);
    if (params.limit) queryParams.append('limit', params.limit);

    const response = await fetch(`${API_URL}/borrowings/borrowings?${queryParams}`, {
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch borrowings');
    return response.json();
  },

  delete: async (id) => {
    const response = await fetch(`${API_URL}/borrowings/borrowings/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete borrowing');
    }
    return response.json();
  },

  // Borrow Requests (Online)
  getBorrowRequests: async (status = 'pending') => {
    const response = await fetch(`${API_URL}/borrowings/borrow-requests?status=${status}`, {
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch borrow requests');
    return response.json();
  },

  approveBorrow: async (request_id) => {
    const response = await fetch(`${API_URL}/borrowings/approve-borrow`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ request_id })
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to approve borrow');
    }
    return response.json();
  },

  rejectBorrow: async (request_id) => {
    const response = await fetch(`${API_URL}/borrowings/reject-borrow`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ request_id })
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to reject borrow');
    }
    return response.json();
  },

  // Return Requests (Online)
  getReturnRequests: async (status = 'pending') => {
    const response = await fetch(`${API_URL}/borrowings/return-requests?status=${status}`, {
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch return requests');
    return response.json();
  },

  approveReturn: async (request_id, kondisi_buku) => {
    const response = await fetch(`${API_URL}/borrowings/approve-return`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ request_id, kondisi_buku })
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to approve return');
    }
    return response.json();
  },

  rejectReturn: async (request_id) => {
    const response = await fetch(`${API_URL}/borrowings/reject-return`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ request_id })
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to reject return');
    }
    return response.json();
  }
};

// Kategori buku
export const BOOK_CATEGORIES = {
  NOVEL: 'novel',
  KOMIK: 'komik',
  CERPEN: 'cerpen',
  MAJALAH: 'majalah',
  ENSIKLOPEDIA: 'ensiklopedia',
  BUKU_PELAJARAN: 'buku_pelajaran',
  BIOGRAFI: 'biografi'
};

export const CATEGORY_LABELS = {
  novel: 'Novel',
  komik: 'Komik',
  cerpen: 'Cerpen',
  majalah: 'Majalah',
  ensiklopedia: 'Ensiklopedia',
  buku_pelajaran: 'Buku Pelajaran',
  biografi: 'Biografi'
};

// Sort options untuk mobile
export const SORT_OPTIONS = {
  POPULAR: 'popular',      // Berdasarkan total_dipinjam
  NEWEST: 'newest',        // Berdasarkan created_at (baru ditambahkan)
  RATING: 'rating'         // Berdasarkan rating
};

/* 
 * CARA PAKAI DI MOBILE:
 * 
 * 1. Lihat Semua Buku:
 *    booksAPI.getAll({ limit: 20, page: 1 })
 * 
 * 2. Buku Populer:
 *    booksAPI.getPopular({ limit: 10 })
 * 
 * 3. Baru Ditambahkan:
 *    booksAPI.getNewest({ limit: 10 })
 * 
 * 4. Filter by Kategori:
 *    booksAPI.getByCategory('novel', { limit: 20 })
 *    booksAPI.getByCategory('komik', { limit: 20 })
 * 
 * 5. Komik Populer:
 *    booksAPI.getByCategory('komik', { sort: 'popular', limit: 10 })
 * 
 * 6. Novel Populer:
 *    booksAPI.getByCategory('novel', { sort: 'popular', limit: 10 })
 * 
 * 7. Komik Lokal (custom filter di mobile):
 *    - Ambil semua komik: booksAPI.getByCategory('komik')
 *    - Filter di frontend berdasarkan pengarang lokal
 * 
 * 8. Edisi Terbaru/Sebelumnya:
 *    - Gunakan sort newest/oldest
 *    - Filter by tahun_terbit di frontend
 * 
 * 9. Search:
 *    booksAPI.getAll({ search: 'harry potter' })
 * 
 * 10. Kombinasi Apapun:
 *     booksAPI.getAll({ kategori: 'novel', sort: 'popular', search: 'harry', limit: 10 })
 */
