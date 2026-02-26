const db = require("../config/database");

const migrations = [
  {
    name: "add_photo_profile_column",
    description: "Menambahkan kolom photo_profile untuk menyimpan URL foto profil user",
    check: async () => {
      const [columns] = await db.query("SHOW COLUMNS FROM users LIKE 'photo_profile'");
      return columns.length > 0;
    },
    run: async () => {
      await db.query(
        "ALTER TABLE users ADD COLUMN photo_profile VARCHAR(255) DEFAULT NULL AFTER nomor_anggota"
      );
    }
  },
  {
    name: "add_fcm_token_column",
    description: "Menambahkan kolom fcm_token untuk Firebase Cloud Messaging (Push Notification)",
    check: async () => {
      const [columns] = await db.query("SHOW COLUMNS FROM users LIKE 'fcm_token'");
      return columns.length > 0;
    },
    run: async () => {
      await db.query(
        "ALTER TABLE users ADD COLUMN fcm_token TEXT DEFAULT NULL AFTER photo_profile"
      );
    }
  },
  {
    name: "remove_member_aktif_sampai_column",
    description: "Menghapus kolom member_aktif_sampai (tidak perlu untuk perpustakaan sekolah)",
    check: async () => {
      const [columns] = await db.query("SHOW COLUMNS FROM users LIKE 'member_aktif_sampai'");
      return columns.length === 0;
    },
    run: async () => {
      await db.query("ALTER TABLE users DROP COLUMN member_aktif_sampai");
    }
  },
  {
    name: "create_books_table",
    description: "Membuat tabel books untuk menyimpan data buku perpustakaan",
    check: async () => {
      const [tables] = await db.query("SHOW TABLES LIKE 'books'");
      return tables.length > 0;
    },
    run: async () => {
      await db.query(`
        CREATE TABLE books (
          id INT PRIMARY KEY AUTO_INCREMENT,
          judul VARCHAR(255) NOT NULL,
          pengarang VARCHAR(255) NOT NULL,
          pengarang_photo VARCHAR(255) DEFAULT NULL,
          penerbit VARCHAR(255),
          tahun_terbit YEAR,
          isbn VARCHAR(50) UNIQUE,
          kategori ENUM('novel', 'komik', 'cerpen', 'majalah', 'ensiklopedia', 'buku_pelajaran', 'biografi') NOT NULL,
          genre VARCHAR(100),
          deskripsi TEXT,
          cover_image VARCHAR(255),
          preview_pdf VARCHAR(255),
          jumlah_halaman INT DEFAULT 0,
          stok INT DEFAULT 0,
          total_dibaca INT DEFAULT 0,
          total_dipinjam INT DEFAULT 0,
          rating DECIMAL(3,2) DEFAULT 0.00,
          total_rating INT DEFAULT 0,
          status ENUM('tersedia', 'habis', 'rusak') DEFAULT 'tersedia',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);
    }
  },
  {
    name: "create_book_reviews_table",
    description: "Membuat tabel book_reviews untuk ulasan dan rating buku",
    check: async () => {
      const [tables] = await db.query("SHOW TABLES LIKE 'book_reviews'");
      return tables.length > 0;
    },
    run: async () => {
      await db.query(`
        CREATE TABLE book_reviews (
          id INT PRIMARY KEY AUTO_INCREMENT,
          book_id INT NOT NULL,
          user_id INT NOT NULL,
          rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
          review TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          UNIQUE KEY unique_user_book (user_id, book_id)
        )
      `);
    }
  },
  {
    name: "create_messages_table",
    description: "Membuat tabel messages untuk chat dengan admin",
    check: async () => {
      const [tables] = await db.query("SHOW TABLES LIKE 'messages'");
      return tables.length > 0;
    },
    run: async () => {
      await db.query(`
        CREATE TABLE messages (
          id INT PRIMARY KEY AUTO_INCREMENT,
          sender_id INT NOT NULL,
          receiver_id INT NOT NULL,
          message TEXT NOT NULL,
          is_read BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);
    }
  },
  {
    name: "create_borrowings_table",
    description: "Membuat tabel borrowings untuk peminjaman buku",
    check: async () => {
      const [tables] = await db.query("SHOW TABLES LIKE 'borrowings'");
      return tables.length > 0;
    },
    run: async () => {
      await db.query(`
        CREATE TABLE borrowings (
          id INT PRIMARY KEY AUTO_INCREMENT,
          user_id INT NOT NULL,
          book_id INT NOT NULL,
          tanggal_pinjam DATE NOT NULL,
          tanggal_kembali DATE NOT NULL,
          tanggal_dikembalikan DATE DEFAULT NULL,
          durasi_pinjam INT DEFAULT 7,
          status ENUM('dipinjam', 'dikembalikan', 'terlambat') DEFAULT 'dipinjam',
          denda INT DEFAULT 0,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
        )
      `);
    }
  },
  {
    name: "add_books_indexes",
    description: "Menambahkan indexes untuk optimize query sorting buku (terbaru, populer, rating)",
    check: async () => {
      const [indexes] = await db.query("SHOW INDEX FROM books WHERE Key_name = 'idx_books_created'");
      return indexes.length > 0;
    },
    run: async () => {
      await db.query("CREATE INDEX idx_books_created ON books(created_at)");
      await db.query("CREATE INDEX idx_books_kategori_created ON books(kategori, created_at)");
      await db.query("CREATE INDEX idx_books_kategori_popular ON books(kategori, total_dipinjam)");
      await db.query("CREATE INDEX idx_books_kategori_rating ON books(kategori, rating)");
      await db.query("CREATE INDEX idx_books_status ON books(status)");
      await db.query("CREATE INDEX idx_books_kategori_status ON books(kategori, status)");
    }
  },
  {
    name: "create_favorites_table",
    description: "Membuat tabel favorites untuk buku favorit user",
    check: async () => {
      const [tables] = await db.query("SHOW TABLES LIKE 'favorites'");
      return tables.length > 0;
    },
    run: async () => {
      await db.query(`
        CREATE TABLE favorites (
          id INT PRIMARY KEY AUTO_INCREMENT,
          user_id INT NOT NULL,
          book_id INT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
          UNIQUE KEY unique_user_book (user_id, book_id)
        )
      `);
    }
  },
  {
    name: "create_notifications_table",
    description: "Membuat tabel notifications untuk notifikasi user",
    check: async () => {
      const [tables] = await db.query("SHOW TABLES LIKE 'notifications'");
      return tables.length > 0;
    },
    run: async () => {
      await db.query(`
        CREATE TABLE notifications (
          id INT PRIMARY KEY AUTO_INCREMENT,
          user_id INT NOT NULL,
          title VARCHAR(255) NOT NULL,
          message TEXT NOT NULL,
          type ENUM('reminder', 'denda', 'info', 'point') NOT NULL,
          is_read BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);
      await db.query("CREATE INDEX idx_notifications_user ON notifications(user_id, is_read)");
    }
  },
  {
    name: "create_point_history_table",
    description: "Membuat tabel point_history untuk riwayat poin user",
    check: async () => {
      const [tables] = await db.query("SHOW TABLES LIKE 'point_history'");
      return tables.length > 0;
    },
    run: async () => {
      await db.query(`
        CREATE TABLE point_history (
          id INT PRIMARY KEY AUTO_INCREMENT,
          user_id INT NOT NULL,
          points INT NOT NULL,
          activity VARCHAR(255) NOT NULL,
          description TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);
    }
  },
  {
    name: "create_payment_transactions_table",
    description: "Membuat tabel payment_transactions untuk transaksi pembayaran denda",
    check: async () => {
      const [tables] = await db.query("SHOW TABLES LIKE 'payment_transactions'");
      return tables.length > 0;
    },
    run: async () => {
      await db.query(`
        CREATE TABLE payment_transactions (
          id INT PRIMARY KEY AUTO_INCREMENT,
          borrowing_id INT NOT NULL,
          user_id INT NOT NULL,
          amount INT NOT NULL,
          payment_method ENUM('koin', 'dana', 'gopay', 'ovo', 'shopeepay', 'qris') NOT NULL,
          payment_status ENUM('pending', 'success', 'failed') DEFAULT 'pending',
          transaction_id VARCHAR(255),
          qr_code VARCHAR(255),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (borrowing_id) REFERENCES borrowings(id) ON DELETE CASCADE,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);
    }
  },
  {
    name: "create_settings_table",
    description: "Membuat tabel settings untuk konfigurasi sistem",
    check: async () => {
      const [tables] = await db.query("SHOW TABLES LIKE 'settings'");
      return tables.length > 0;
    },
    run: async () => {
      await db.query(`
        CREATE TABLE settings (
          id INT PRIMARY KEY AUTO_INCREMENT,
          setting_key VARCHAR(100) UNIQUE NOT NULL,
          setting_value TEXT NOT NULL,
          description VARCHAR(255),
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);
      await db.query(`
        INSERT INTO settings (setting_key, setting_value, description) VALUES
        ('durasi_pinjam_default', '7', 'Durasi peminjaman default (hari)'),
        ('denda_per_hari', '1000', 'Denda keterlambatan per hari (Rupiah)'),
        ('max_pinjam_per_user', '3', 'Maksimal buku yang bisa dipinjam per user'),
        ('point_baca_preview', '5', 'Point untuk membaca preview buku'),
        ('point_review_buku', '10', 'Point untuk memberikan review buku'),
        ('point_pinjam_buku', '2', 'Point untuk meminjam buku'),
        ('durasi_perpanjangan_default', '7', 'Durasi perpanjangan default (hari)'),
        ('max_perpanjangan', '1', 'Maksimal berapa kali bisa perpanjang')
      `);
    }
  },
  {
    name: "create_monthly_challenges_table",
    description: "Membuat tabel monthly_challenges untuk event bulanan",
    check: async () => {
      const [tables] = await db.query("SHOW TABLES LIKE 'monthly_challenges'");
      return tables.length > 0;
    },
    run: async () => {
      await db.query(`
        CREATE TABLE monthly_challenges (
          id INT PRIMARY KEY AUTO_INCREMENT,
          title VARCHAR(255) NOT NULL,
          description TEXT,
          target_books INT NOT NULL,
          reward_points INT NOT NULL,
          month INT NOT NULL,
          year INT NOT NULL,
          is_active BOOLEAN DEFAULT TRUE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);
      await db.query("CREATE INDEX idx_challenges_active ON monthly_challenges(is_active, month, year)");
      await db.query(`
        INSERT INTO monthly_challenges (title, description, target_books, reward_points, month, year) VALUES
        ('Pembaca Rajin', 'Baca 5 buku dalam sebulan dan dapatkan 500 poin!', 5, 500, MONTH(CURDATE()), YEAR(CURDATE())),
        ('Pembaca Aktif', 'Baca 3 buku dalam sebulan dan dapatkan 200 poin!', 3, 200, MONTH(CURDATE()), YEAR(CURDATE()))
      `);
    }
  },
  {
    name: "create_user_challenge_progress_table",
    description: "Membuat tabel user_challenge_progress untuk progress user di challenge",
    check: async () => {
      const [tables] = await db.query("SHOW TABLES LIKE 'user_challenge_progress'");
      return tables.length > 0;
    },
    run: async () => {
      await db.query(`
        CREATE TABLE user_challenge_progress (
          id INT PRIMARY KEY AUTO_INCREMENT,
          user_id INT NOT NULL,
          challenge_id INT NOT NULL,
          books_read INT DEFAULT 0,
          is_completed BOOLEAN DEFAULT FALSE,
          completed_at TIMESTAMP NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (challenge_id) REFERENCES monthly_challenges(id) ON DELETE CASCADE,
          UNIQUE KEY unique_user_challenge (user_id, challenge_id)
        )
      `);
      await db.query("CREATE INDEX idx_user_progress ON user_challenge_progress(user_id, challenge_id)");
    }
  },
  {
    name: "create_borrowing_timeline_table",
    description: "Membuat tabel borrowing_timeline untuk timeline riwayat peminjaman",
    check: async () => {
      const [tables] = await db.query("SHOW TABLES LIKE 'borrowing_timeline'");
      return tables.length > 0;
    },
    run: async () => {
      await db.query(`
        CREATE TABLE borrowing_timeline (
          id INT PRIMARY KEY AUTO_INCREMENT,
          borrowing_id INT NOT NULL,
          activity ENUM('dipinjam', 'diperpanjang', 'dikembalikan', 'terlambat', 'denda_dibayar') NOT NULL,
          description TEXT,
          notes VARCHAR(255),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (borrowing_id) REFERENCES borrowings(id) ON DELETE CASCADE
        )
      `);
      await db.query("CREATE INDEX idx_timeline_borrowing ON borrowing_timeline(borrowing_id)");
    }
  },
  {
    name: "add_borrowing_extended_columns",
    description: "Menambahkan kolom diperpanjang, jumlah_perpanjangan, durasi_perpanjangan ke borrowings",
    check: async () => {
      const [columns] = await db.query("SHOW COLUMNS FROM borrowings LIKE 'diperpanjang'");
      return columns.length > 0;
    },
    run: async () => {
      await db.query("ALTER TABLE borrowings ADD COLUMN diperpanjang BOOLEAN DEFAULT FALSE AFTER durasi_pinjam");
      await db.query("ALTER TABLE borrowings ADD COLUMN jumlah_perpanjangan INT DEFAULT 0 AFTER diperpanjang");
      await db.query("ALTER TABLE borrowings ADD COLUMN durasi_perpanjangan INT DEFAULT NULL AFTER jumlah_perpanjangan");
    }
  },
  {
    name: "add_borrowing_payment_columns",
    description: "Menambahkan kolom denda_dibayar dan metode_bayar_denda ke borrowings",
    check: async () => {
      const [columns] = await db.query("SHOW COLUMNS FROM borrowings LIKE 'denda_dibayar'");
      return columns.length > 0;
    },
    run: async () => {
      await db.query("ALTER TABLE borrowings ADD COLUMN denda_dibayar BOOLEAN DEFAULT FALSE AFTER denda");
      await db.query("ALTER TABLE borrowings ADD COLUMN metode_bayar_denda ENUM('koin', 'dana', 'gopay', 'ovo', 'shopeepay', 'qris') DEFAULT NULL AFTER denda_dibayar");
    }
  }
  // Tambahkan migration baru di sini
];

async function migrate() {
  try {
    console.log("\n" + "=".repeat(60));
    console.log("🚀 EI-BOOK DATABASE MIGRATION");
    console.log("=".repeat(60) + "\n");

    let executed = 0;
    let skipped = 0;

    for (const migration of migrations) {
      const exists = await migration.check();
      
      if (!exists) {
        console.log(`📝 Migration: ${migration.name}`);
        console.log(`   Description: ${migration.description}`);
        console.log(`   Status: Running...`);
        
        await migration.run();
        
        console.log(`   ✅ Success\n`);
        executed++;
      } else {
        console.log(`⏭️  Migration: ${migration.name}`);
        console.log(`   Status: Already applied\n`);
        skipped++;
      }
    }

    console.log("=".repeat(60));
    console.log(`📊 SUMMARY:`);
    console.log(`   Total migrations: ${migrations.length}`);
    console.log(`   ✅ Executed: ${executed}`);
    console.log(`   ⏭️  Skipped: ${skipped}`);
    console.log("=".repeat(60) + "\n");

    if (executed > 0) {
      console.log("✨ Database updated successfully!\n");
    } else {
      console.log("✨ Database is up to date!\n");
    }

    process.exit(0);
  } catch (error) {
    console.error("\n" + "=".repeat(60));
    console.error("❌ MIGRATION FAILED");
    console.error("=".repeat(60));
    console.error(`Error: ${error.message}\n`);
    process.exit(1);
  }
}

migrate();
