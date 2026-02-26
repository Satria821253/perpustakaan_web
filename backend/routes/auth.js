const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const db = require("../config/database");
const { authMiddleware, JWT_SECRET } = require("../middleware/auth");

const router = express.Router();

// Multer config for photo upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/profiles/");
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error("Hanya file JPG, JPEG, dan PNG yang diperbolehkan"));
    }
  }
});

/**
 * @swagger
 * components:
 *   schemas:
 *     AnggotaUser:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         email:
 *           type: string
 *         nama:
 *           type: string
 *         no_telepon:
 *           type: string
 *         nomor_anggota:
 *           type: string
 *         photo_profile:
 *           type: string
 *           nullable: true
 *         role:
 *           type: string
 *           example: anggota
 *         koin:
 *           type: integer
 *     AdminPetugasUser:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         email:
 *           type: string
 *         nama:
 *           type: string
 *         no_telepon:
 *           type: string
 *         photo_profile:
 *           type: string
 *           nullable: true
 *         role:
 *           type: string
 *           enum: [admin, petugas]
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Mobile - Register Anggota
 *     tags: [Mobile - Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - nama
 *               - no_telepon
 *             properties:
 *               email:
 *                 type: string
 *                 example: anggota@example.com
 *               password:
 *                 type: string
 *                 example: password123
 *               nama:
 *                 type: string
 *                 example: John Doe
 *               no_telepon:
 *                 type: string
 *                 example: 081234567890
 *     responses:
 *       201:
 *         description: Registrasi berhasil
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 userId:
 *                   type: integer
 *                 nomorAnggota:
 *                   type: string
 *       400:
 *         description: Validasi error atau email sudah terdaftar
 *       500:
 *         description: Server error
 */
// Register (anggota only)
router.post("/register", async (req, res) => {
  try {
    const { email, password, nama, no_telepon } = req.body;

    if (!email || !password || !nama || !no_telepon) {
      return res.status(400).json({ message: "Semua field wajib diisi" });
    }

    const [existing] = await db.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: "Email sudah terdaftar" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate nomor anggota
    const year = new Date().getFullYear();
    const [lastMember] = await db.query(
      "SELECT nomor_anggota FROM users WHERE role = 'anggota' ORDER BY id DESC LIMIT 1"
    );
    
    let nextNumber = 1;
    if (lastMember.length > 0 && lastMember[0].nomor_anggota) {
      const lastNum = parseInt(lastMember[0].nomor_anggota.split('-')[2]);
      nextNumber = lastNum + 1;
    }
    
    const nomorAnggota = `ANG-${year}-${String(nextNumber).padStart(4, '0')}`;

    const [result] = await db.query(
      "INSERT INTO users (email, password, nama, no_telepon, nomor_anggota, role, koin) VALUES (?, ?, ?, ?, ?, 'anggota', 100)",
      [email, hashedPassword, nama, no_telepon, nomorAnggota]
    );

    res.status(201).json({ 
      message: "Registrasi berhasil! Bonus 100 koin 🎉",
      userId: result.insertId,
      nomorAnggota
    });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Mobile - Login Anggota
 *     tags: [Mobile - Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: anggota@example.com
 *                 description: Email anggota yang terdaftar
 *               password:
 *                 type: string
 *                 example: password123
 *                 description: Password anggota
 *               fcmToken:
 *                 type: string
 *                 description: FCM token (opsional, otomatis dari app)
 *                 example: dXj8fK9...
 *     responses:
 *       200:
 *         description: Login berhasil (Role Anggota)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Login berhasil
 *                 token:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     email:
 *                       type: string
 *                     nama:
 *                       type: string
 *                     no_telepon:
 *                       type: string
 *                     nomor_anggota:
 *                       type: string
 *                     photo_profile:
 *                       type: string
 *                       nullable: true
 *                     role:
 *                       type: string
 *                       example: anggota
 *                     koin:
 *                       type: integer
 *       400:
 *         description: Email atau password tidak diisi
 *       401:
 *         description: Email atau password salah
 *       403:
 *         description: Akun tidak aktif atau bukan role anggota
 *       500:
 *         description: Server error
 */
// Login (semua role)
router.post("/login", async (req, res) => {
  try {
    const { email, password, fcmToken } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email dan password wajib diisi" });
    }

    const [users] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    
    if (users.length === 0) {
      return res.status(401).json({ message: "Email atau password salah" });
    }

    const user = users[0];

    if (user.status === "inactive") {
      return res.status(403).json({ message: "Akun Anda tidak aktif" });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    
    if (!isValidPassword) {
      return res.status(401).json({ message: "Email atau password salah" });
    }

    // Update FCM token jika dikirim (otomatis dari app)
    if (fcmToken) {
      await db.query("UPDATE users SET fcm_token = ? WHERE id = ?", [fcmToken, user.id]);
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login berhasil",
      token,
      user: {
        id: user.id,
        email: user.email,
        nama: user.nama,
        no_telepon: user.no_telepon,
        nomor_anggota: user.nomor_anggota,
        photo_profile: user.photo_profile,
        role: user.role,
        koin: user.koin
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/auth/login-web:
 *   post:
 *     summary: Web - Login Admin & Petugas
 *     tags: [Web - Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: admin@eibook.com
 *               password:
 *                 type: string
 *                 example: admin123
 *     responses:
 *       200:
 *         description: Login berhasil (Admin/Petugas)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 token:
 *                   type: string
 *                 user:
 *                   $ref: '#/components/schemas/AdminPetugasUser'
 *       401:
 *         description: Email atau password salah
 *       403:
 *         description: Akun tidak aktif atau bukan admin/petugas
 */
router.post("/login-web", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email dan password wajib diisi" });
    }

    const [users] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    
    if (users.length === 0) {
      return res.status(401).json({ message: "Email atau password salah" });
    }

    const user = users[0];

    // Validasi hanya admin dan petugas
    if (user.role !== "admin" && user.role !== "petugas") {
      return res.status(403).json({ message: "Akses ditolak. Hanya untuk admin dan petugas" });
    }

    if (user.status === "inactive") {
      return res.status(403).json({ message: "Akun Anda tidak aktif" });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    
    if (!isValidPassword) {
      return res.status(401).json({ message: "Email atau password salah" });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login berhasil",
      token,
      user: {
        id: user.id,
        email: user.email,
        nama: user.nama,
        no_telepon: user.no_telepon,
        photo_profile: user.photo_profile,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Mobile - Get Profile
 *     tags: [Mobile - Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Data user berhasil diambil
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   $ref: '#/components/schemas/AnggotaUser'
 *       401:
 *         description: Token tidak valid atau tidak ada
 *       404:
 *         description: User tidak ditemukan
 *       500:
 *         description: Server error
 */
// Get profile
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const [users] = await db.query(
      "SELECT id, email, nama, no_telepon, nomor_anggota, photo_profile, role, koin, status FROM users WHERE id = ?",
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    res.json({ user: users[0] });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/auth/upload-photo:
 *   post:
 *     summary: Mobile - Upload Photo Profile
 *     tags: [Mobile - Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - photo
 *             properties:
 *               photo:
 *                 type: string
 *                 format: binary
 *                 description: File foto (JPG, JPEG, PNG, max 5MB)
 *     responses:
 *       200:
 *         description: Photo berhasil diupload
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 photoUrl:
 *                   type: string
 *       400:
 *         description: File tidak valid
 *       401:
 *         description: Token tidak valid
 *       500:
 *         description: Server error
 */
router.post("/upload-photo", authMiddleware, upload.single("photo"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "File foto wajib diupload" });
    }

    const photoUrl = `/uploads/profiles/${req.file.filename}`;

    await db.query(
      "UPDATE users SET photo_profile = ? WHERE id = ?",
      [photoUrl, req.user.id]
    );

    res.json({
      message: "Photo profile berhasil diupload",
      photoUrl: `http://localhost:5000${photoUrl}`
    });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/auth/update-profile:
 *   put:
 *     summary: Mobile - Update Profile Anggota
 *     description: Update nama dan no_telepon saja. Field lain tidak bisa diubah untuk keamanan.
 *     tags: [Mobile - Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nama:
 *                 type: string
 *                 example: John Doe Updated
 *                 description: Nama lengkap (opsional)
 *               no_telepon:
 *                 type: string
 *                 example: 081234567890
 *                 description: Nomor telepon (opsional)
 *     responses:
 *       200:
 *         description: Profile berhasil diupdate
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 user:
 *                   $ref: '#/components/schemas/AnggotaUser'
 *       400:
 *         description: Tidak ada data yang diupdate
 *       401:
 *         description: Token tidak valid
 *       500:
 *         description: Server error
 */
router.put("/update-profile", authMiddleware, async (req, res) => {
  try {
    const { nama, no_telepon } = req.body;

    const updates = [];
    const values = [];

    if (nama) {
      updates.push("nama = ?");
      values.push(nama);
    }
    if (no_telepon) {
      updates.push("no_telepon = ?");
      values.push(no_telepon);
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: "Tidak ada data yang diupdate" });
    }

    values.push(req.user.id);

    await db.query(
      `UPDATE users SET ${updates.join(", ")} WHERE id = ?`,
      values
    );

    const [users] = await db.query(
      "SELECT id, email, nama, no_telepon, nomor_anggota, photo_profile, role, koin FROM users WHERE id = ?",
      [req.user.id]
    );

    res.json({
      message: "Profile berhasil diupdate",
      user: users[0]
    });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

/**
 * @swagger
 * /api/auth/change-password:
 *   put:
 *     summary: Mobile - Ganti Password
 *     description: Ganti password dengan validasi password lama
 *     tags: [Mobile - Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - oldPassword
 *               - newPassword
 *             properties:
 *               oldPassword:
 *                 type: string
 *                 example: password123
 *               newPassword:
 *                 type: string
 *                 example: newpassword456
 *     responses:
 *       200:
 *         description: Password berhasil diubah
 *       400:
 *         description: Password lama salah
 *       401:
 *         description: Token tidak valid
 *       500:
 *         description: Server error
 */
router.put("/change-password", authMiddleware, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: "Password lama dan baru wajib diisi" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "Password baru minimal 6 karakter" });
    }

    const [users] = await db.query("SELECT password FROM users WHERE id = ?", [req.user.id]);
    
    if (users.length === 0) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    const isValidPassword = await bcrypt.compare(oldPassword, users[0].password);
    
    if (!isValidPassword) {
      return res.status(400).json({ message: "Password lama salah" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await db.query("UPDATE users SET password = ? WHERE id = ?", [hashedPassword, req.user.id]);

    res.json({ message: "Password berhasil diubah" });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan", error: error.message });
  }
});

module.exports = router;
