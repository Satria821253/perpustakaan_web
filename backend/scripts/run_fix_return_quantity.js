const db = require('../config/database');
const fs = require('fs');
const path = require('path');

async function runFixMigration() {
  try {
    const migrationPath = path.join(__dirname, '../database/migrations/fix_return_codes_quantity.sql');
    
    if (fs.existsSync(migrationPath)) {
      console.log('🔄 Menjalankan migration fix_return_codes_quantity.sql...');
      const migrationSql = fs.readFileSync(migrationPath, 'utf8');
const lines = migrationSql.split(';').map(l => l.trim()).filter(l => l.length > 0);
    for (const line of lines) {
      if (line) {
        await db.query(line);
      }
    }
      console.log('✅ Migration BERHASIL! Kolom quantity ditambahkan ke return_codes.');
    } else {
      console.log('❌ Migration file tidak ditemukan.');
      process.exit(1);
    }

    // Verify perubahan
    const [structure] = await db.query(`DESCRIBE return_codes`);
    const hasQuantity = structure.some(col => col.Field === 'quantity');
    console.log('✅ Verifikasi struktur return_codes:', hasQuantity ? 'OK - ada kolom quantity' : 'GAGAL');

    // Update existing records
    const [updated] = await db.query(`
      UPDATE return_codes rc
      JOIN borrowings b ON rc.borrowing_id = b.id
      SET rc.quantity = COALESCE(b.quantity, 1)
      WHERE rc.quantity IS NULL OR rc.quantity = 0
    `);
    console.log(`📊 ${updated.affectedRows} record return_codes diupdate dengan quantity dari borrowings`);

    console.log('🎉 Fix migration selesai!');
    process.exit(0);
  } catch (err) {
    console.error('❌ ERROR:', err.message);
    process.exit(1);
  }
}

runFixMigration();

