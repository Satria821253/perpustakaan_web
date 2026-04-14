const express = require("express");
const cors = require("cors");
const cron = require("node-cron");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");
const authRoutes = require("./routes/auth");
const usersRoutes = require("./routes/users");
const booksRoutes = require("./routes/books");
const categoriesRoutes = require("./routes/categories");
const genresRoutes = require("./routes/genres");
const borrowingsRoutes = require("./routes/borrowings");
const favoritesRoutes = require("./routes/favorites");
const reviewsRoutes = require("./routes/reviews");
const notificationsRoutes = require("./routes/notifications");
const challengesRoutes = require("./routes/challenges");

const koinRoutes = require("./routes/koin");
const paymentsRoutes = require("./routes/payments");
const dashboardRoutes = require("./routes/dashboard");
const analyticsRoutes = require("./routes/analytics");

// Import notification scheduler untuk ujikom (enhanced version)
require('./jobs/notification-scheduler-enhanced');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// Swagger Documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/books", booksRoutes);
app.use("/api/categories", categoriesRoutes);
app.use("/api/genres", genresRoutes);
app.use("/api/borrowings", borrowingsRoutes);
app.use("/api/favorites", favoritesRoutes);
app.use("/api/reviews", reviewsRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/challenges", challengesRoutes);
app.use("/api/koin", koinRoutes);
app.use("/api/payments", paymentsRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/analytics", analyticsRoutes);


app.get("/", (req, res) => {
  res.json({ 
    message: "Backend Ei-Book jalan 🚀",
    documentation: "http://localhost:5000/api-docs"
  });
});

app.listen(PORT, () => {
  console.log(`Server jalan di http://localhost:${PORT}`);

  // Cron job: cek jatuh tempo setiap hari jam 08:00
  cron.schedule('0 8 * * *', async () => {
    console.log('[CRON] Menjalankan pengecekan jatuh tempo...');
    const db = require('./config/database');
    const { sendNotification } = require('./config/fcm');

    try {
      const [borrowings] = await db.query(`
        SELECT b.id, b.tanggal_kembali,
               DATEDIFF(b.tanggal_kembali, CURDATE()) as hari_tersisa,
               a.user_id, u.fcm_token, bk.judul
        FROM borrowings b
        JOIN anggota a ON b.anggota_id = a.id
        JOIN users u ON a.user_id = u.id
        JOIN books bk ON b.book_id = bk.id
        WHERE b.status = 'dipinjam'
          AND DATEDIFF(b.tanggal_kembali, CURDATE()) IN (3, 1, 0)
      `);

      for (const b of borrowings) {
        let title, message;
        if (b.hari_tersisa === 0) {
          title = ' Buku Harus Dikembalikan Hari Ini!';
          message = `"${b.judul}" harus dikembalikan hari ini.`;
        } else if (b.hari_tersisa === 1) {
          title = '⏰ Besok Jatuh Tempo!';
          message = `"${b.judul}" harus dikembalikan besok.`;
        } else {
          title = '📅 Pengingat Jatuh Tempo';
          message = `"${b.judul}" harus dikembalikan dalam ${b.hari_tersisa} hari.`;
        }

        const [existing] = await db.query(
          `SELECT id FROM notifications WHERE user_id = ? AND type = 'reminder' AND message LIKE ? AND DATE(created_at) = CURDATE()`,
          [b.user_id, `%${b.judul}%`]
        );
        if (existing.length > 0) continue;

        await db.query(
          'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
          [b.user_id, title, message, 'reminder']
        );
        await sendNotification(b.fcm_token, title, message, { type: 'due_date', borrowing_id: String(b.id) });
      }

      // Cek terlambat
      const [overdue] = await db.query(`
        SELECT b.id, b.tanggal_kembali,
               DATEDIFF(CURDATE(), b.tanggal_kembali) as hari_terlambat,
               a.user_id, u.fcm_token, bk.judul,
               s.setting_value as denda_per_hari
        FROM borrowings b
        JOIN anggota a ON b.anggota_id = a.id
        JOIN users u ON a.user_id = u.id
        JOIN books bk ON b.book_id = bk.id
        JOIN settings s ON s.setting_key = 'denda_per_hari'
        WHERE b.status = 'dipinjam' AND b.tanggal_kembali < CURDATE() AND b.denda_dibayar = FALSE
      `);

      for (const b of overdue) {
        const totalDenda = b.hari_terlambat * parseInt(b.denda_per_hari);
        const [existing] = await db.query(
          `SELECT id FROM notifications WHERE user_id = ? AND type = 'denda' AND message LIKE ? AND DATE(created_at) = CURDATE()`,
          [b.user_id, `%${b.judul}%`]
        );
        if (existing.length > 0) continue;

        const title = '🚨 Buku Terlambat!';
        const message = `"${b.judul}" terlambat ${b.hari_terlambat} hari. Denda: Rp ${totalDenda.toLocaleString('id-ID')}.`;
        await db.query(
          'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
          [b.user_id, title, message, 'denda']
        );
        await sendNotification(b.fcm_token, title, message, { type: 'overdue', borrowing_id: String(b.id) });
      }

    } catch (err) {
      console.error('[CRON] Error:', err.message);
    }
  }, { timezone: 'Asia/Jakarta' });

  console.log('[CRON] Scheduler aktif - notifikasi jatuh tempo jam 08:00 WIB');
});