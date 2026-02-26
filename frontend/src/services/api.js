const API_URL = 'http://localhost:5000/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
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
