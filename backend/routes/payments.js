const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET /api/payments/stats
router.get('/stats', async (req, res) => {
  const { period = '30' } = req.query;
  
  try {
    // Total denda dalam periode
    const [totalDenda] = await db.execute(`
      SELECT COALESCE(SUM(denda), 0) as total
      FROM borrowings 
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      AND denda > 0
    `, [period]);
    
    // Denda yang sudah lunas
    const [dendaLunas] = await db.execute(`
      SELECT COALESCE(SUM(denda), 0) as total
      FROM borrowings 
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      AND denda > 0 
      AND denda_dibayar = TRUE
    `, [period]);
    
    // Denda yang belum lunas (pending)
    const [dendaPending] = await db.execute(`
      SELECT COALESCE(SUM(denda), 0) as total
      FROM borrowings 
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      AND denda > 0 
      AND denda_dibayar = FALSE
    `, [period]);
    
    // Total pemasukan dari payment_transactions
    const [pemasukan] = await db.execute(`
      SELECT COALESCE(SUM(amount), 0) as total
      FROM payment_transactions 
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      AND payment_status = 'success'
    `, [period]);
    
    res.json({
      totalDenda: totalDenda[0].total,
      lunas: dendaLunas[0].total,
      pending: dendaPending[0].total,
      pemasukan: pemasukan[0].total
    });
  } catch (error) {
    console.error('Payment stats error:', error);
    res.json({
      totalDenda: 0,
      lunas: 0,
      pending: 0,
      pemasukan: 0
    });
  }
});

module.exports = router;
