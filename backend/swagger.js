const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Ei-Book API Documentation",
      version: "1.0.0",
      description: "API untuk Mobile App (Anggota) dan Web Dashboard (Admin & Petugas)"
    },
    servers: [
      {
        url: "http://localhost:5000",
        description: "Development Server (Local)"
      },
      {
        url: "https://api.eibook.com",
        description: "Production Server (Coming Soon)"
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      }
    },
    tags: [
      { name: "Mobile - Auth", description: "Authentication untuk mobile (Anggota)" },
      { name: "Mobile - Profile", description: "Profile management untuk mobile" },
      { name: "Mobile - Books", description: "Katalog buku untuk mobile" },
      { name: "Mobile - Borrowings", description: "Peminjaman buku untuk mobile" },
      { name: "Mobile - Favorites", description: "Buku favorit untuk mobile" },
      { name: "Mobile - Reviews", description: "Review & rating buku untuk mobile" },
      { name: "Mobile - Notifications", description: "Notifikasi untuk mobile" },
      { name: "Mobile - Challenges", description: "Challenge & gamifikasi untuk mobile" },
      { name: "Mobile - Points", description: "Poin & koin untuk mobile" },
      { name: "Mobile - Payments", description: "Pembayaran denda untuk mobile" },
      { name: "Admin - Books", description: "Manajemen buku untuk admin" },
      { name: "Web - Auth", description: "Authentication untuk web (Admin & Petugas)" },
      { name: "Web - Borrowings", description: "Manajemen peminjaman untuk web" },
      { name: "Payments", description: "Sistem pembayaran denda" }
    ]
  },
  apis: ["./routes/*.js", "./index.js"]
};

module.exports = swaggerJsdoc(options);
