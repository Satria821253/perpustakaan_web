const bcrypt = require("bcryptjs");

// Generate hash untuk password: admin123
const password = "admin123";
bcrypt.hash(password, 10).then(hash => {
  console.log("Password:", password);
  console.log("Hash:", hash);
  console.log("\nGunakan hash ini untuk update database admin & petugas");
});
