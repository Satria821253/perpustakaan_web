const express = require("express");
const cors = require("cors");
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
const pointsRoutes = require("./routes/points");
const paymentsRoutes = require("./routes/payments");
const dashboardRoutes = require("./routes/dashboard");
const analyticsRoutes = require("./routes/analytics");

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
app.use("/api/points", pointsRoutes);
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
});