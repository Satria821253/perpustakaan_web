const db = require('../config/database');

async function checkKoinData() {
  try {
    console.log('\n💰 CEK DATA KOIN ANGGOTA\n');
    console.log('='.repeat(80));
    
    // Get all anggota with koin
    const [anggota] = await db.query(`
      SELECT u.id, u.nama, u.email, a.nomor_anggota, a.koin, u.role, a.status
      FROM users u
      LEFT JOIN anggota a ON u.id = a.user_id
      WHERE u.role = 'anggota'
      ORDER BY a.koin DESC
    `);
    
    if (anggota.length === 0) {
      console.log('❌ Belum ada anggota terdaftar\n');
      console.log('Jalankan: node scripts/createDummyMembers.js untuk create dummy data');
      console.log('='.repeat(80));
      process.exit(0);
    }
    
    console.log(`\n📊 Total Anggota: ${anggota.length}\n`);
    
    // Calculate statistics
    const totalKoin = anggota.reduce((sum, a) => sum + a.koin, 0);
    const avgKoin = Math.round(totalKoin / anggota.length);
    const maxKoin = Math.max(...anggota.map(a => a.koin));
    const minKoin = Math.min(...anggota.map(a => a.koin));
    
    console.log('📈 STATISTIK KOIN:');
    console.log(`   Total Koin Semua Anggota: ${totalKoin.toLocaleString()} koin`);
    console.log(`   Rata-rata Koin: ${avgKoin.toLocaleString()} koin`);
    console.log(`   Koin Tertinggi: ${maxKoin.toLocaleString()} koin`);
    console.log(`   Koin Terendah: ${minKoin.toLocaleString()} koin\n`);
    
    console.log('='.repeat(80));
    console.log('📋 DAFTAR ANGGOTA:\n');
    
    anggota.forEach((member, index) => {
      console.log(`${index + 1}. ${member.nama}`);
      console.log(`   Email: ${member.email}`);
      console.log(`   Nomor Anggota: ${member.nomor_anggota || 'N/A'}`);
      console.log(`   💰 Koin: ${member.koin.toLocaleString()} koin`);
      console.log(`   Status: ${member.status}`);
      console.log('');
    });
    
    console.log('='.repeat(80));
    console.log('\n💡 INFO:');
    console.log('   - Setiap anggota baru mendapat bonus 100 koin saat registrasi');
    console.log('   - Koin digunakan untuk bayar denda keterlambatan');
    console.log('   - Anggota bisa top up koin via Dana, GoPay, OVO, ShopeePay, QRIS');
    console.log('='.repeat(80) + '\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    process.exit(0);
  }
}

checkKoinData();
