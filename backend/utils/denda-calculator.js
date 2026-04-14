// Grace Period Logic untuk Denda
// Implementasi sesuai dokumentasi ujikom

function hitungDenda(borrowing) {
  const today = new Date();
  const dueDate = new Date(borrowing.tanggal_kembali);
  const hariTerlambat = Math.floor((today - dueDate) / (1000 * 60 * 60 * 24));
  
  if (hariTerlambat <= 0) return 0;
  
  // GRACE PERIOD: Jika denda sudah dibayar, beri waktu 24 jam
  if (borrowing.denda_dibayar && borrowing.tanggal_bayar_denda) {
    const bayarDate = new Date(borrowing.tanggal_bayar_denda);
    const selisihJam = (today - bayarDate) / (1000 * 60 * 60);
    
    if (selisihJam < 24) {
      // Dalam 24 jam setelah bayar, tidak tambah denda
      return borrowing.denda;
    }
    
    // Setelah 24 jam, hitung denda baru dari hari setelah bayar
    const hariSetelahBayar = Math.floor(selisihJam / 24);
    return borrowing.denda + (hariSetelahBayar * 1000);
  }
  
  // Denda normal: Rp 1000/hari
  return hariTerlambat * 1000;
}

module.exports = { hitungDenda };