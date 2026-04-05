const db = require('../config/database');

async function checkChallenges() {
  try {
    console.log('\n🏆 CEK CHALLENGES BULAN INI\n');
    console.log('='.repeat(80));
    
    const [challenges] = await db.query(`
      SELECT * FROM monthly_challenges
      WHERE is_active = TRUE
      ORDER BY reward_koin DESC
    `);
    
    if (challenges.length === 0) {
      console.log('❌ Belum ada challenges aktif\n');
      console.log('='.repeat(80));
      process.exit(0);
    }
    
    console.log(`\n📊 Total Challenges Aktif: ${challenges.length}\n`);
    console.log('='.repeat(80));
    console.log('📋 DAFTAR CHALLENGES:\n');
    
    challenges.forEach((challenge, index) => {
      console.log(`${index + 1}. ${challenge.title}`);
      console.log(`   📖 Target: Baca ${challenge.target_books} buku`);
      console.log(`   💰 Reward: ${challenge.reward_koin} koin`);
      console.log(`   📅 Periode: ${challenge.month}/${challenge.year}`);
      console.log(`   ✅ Status: ${challenge.is_active ? 'Aktif' : 'Tidak Aktif'}`);
      console.log(`   📝 ${challenge.description}`);
      console.log('');
    });
    
    console.log('='.repeat(80));
    console.log('\n💡 CARA KERJA:');
    console.log('   1. Anggota baca buku sesuai target');
    console.log('   2. Sistem otomatis track progress');
    console.log('   3. Setelah selesai, dapat reward KOIN');
    console.log('   4. Koin bisa dipakai untuk bayar denda');
    console.log('='.repeat(80) + '\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    process.exit(0);
  }
}

checkChallenges();
