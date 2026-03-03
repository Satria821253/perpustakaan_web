export const validateBookForm = (formData) => {
  const errors = [];
  
  if (!formData.judul?.trim()) {
    errors.push("Judul buku wajib diisi");
  }
  
  if (!formData.pengarang?.trim()) {
    errors.push("Pengarang wajib diisi");
  }
  
  if (!formData.kategori) {
    errors.push("Kategori wajib diisi");
  }
  
  if (!formData.stok || formData.stok < 1) {
    errors.push("Stok minimal 1");
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

export const validateUserForm = (formData) => {
  const errors = [];
  
  if (!formData.email?.trim()) {
    errors.push("Email wajib diisi");
  } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
    errors.push("Format email tidak valid");
  }
  
  if (!formData.password?.trim()) {
    errors.push("Password wajib diisi");
  } else if (formData.password.length < 6) {
    errors.push("Password minimal 6 karakter");
  }
  
  if (!formData.nama?.trim()) {
    errors.push("Nama wajib diisi");
  }
  
  if (!formData.no_telepon?.trim()) {
    errors.push("Nomor telepon wajib diisi");
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};