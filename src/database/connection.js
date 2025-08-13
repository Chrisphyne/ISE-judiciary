import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';
import logger from '../utils/logger.js';
import { generateId } from '../utils/generateId.js';
import runMigrations from './migrations/index.js';

let db = null;

const initializeDatabase = async () => {
  try {
    // Ensure database directory exists
    const dbPath = process.env.DB_PATH || './database/judicial_system.db';
    const dbDir = path.dirname(dbPath);

    logger.info(`Initializing database at path: ${dbPath}`);

    if (!fs.existsSync(dbDir)) {
      logger.info(`Creating database directory: ${dbDir}`);
      fs.mkdirSync(dbDir, { recursive: true });
    }

    // Check if the directory is writable
    try {
      const testFile = path.join(dbDir, 'test-write.txt');
      fs.writeFileSync(testFile, 'Test write permission');
      logger.info(`Database directory is writable: ${dbDir}`);
      fs.unlinkSync(testFile);
    } catch (error) {
      logger.error(`Database directory is not writable: ${dbDir}`, error);
      throw new Error(`Database directory is not writable: ${dbDir}`);
    }

    // Initialize SQLite database with write access
    db = new Database(dbPath, { 
      readonly: false,
      fileMustExist: false,
      timeout: 5000,
      verbose: process.env.NODE_ENV === 'development' ? console.log : null
    });

    // Set journal mode to WAL for better concurrency
    const journalMode = db.pragma('journal_mode = WAL');
    logger.info(`Database journal mode set to: ${JSON.stringify(journalMode)}`);

    // Enable foreign keys
    db.pragma('foreign_keys = ON');
    logger.info('Foreign keys enabled');

    // Set synchronous mode to NORMAL for better performance
    db.pragma('synchronous = NORMAL');

    // Create tables
    createTables();

    // Seed default users
    seedDefaultUsers();

    // Run database migrations
    await runMigrations();

    // Verify database is writable by inserting and deleting a test record
    try {
      db.exec(`
        CREATE TABLE IF NOT EXISTS db_write_test (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          test_value TEXT NOT NULL
        )
      `);

      const insertStmt = db.prepare(`INSERT INTO db_write_test (test_value) VALUES (?)`);
      const result = insertStmt.run('Test write ' + new Date().toISOString());

      logger.info(`Database write test successful, inserted record with ID: ${result.lastInsertRowid}`);

      // Clean up test record
      db.exec(`DELETE FROM db_write_test WHERE id = ${result.lastInsertRowid}`);
    } catch (writeError) {
      logger.error('Database write test failed:', writeError);
      throw new Error('Database is not writable: ' + writeError.message);
    }

    logger.info('Database initialized successfully');
  } catch (error) {
    logger.error('Database initialization failed:', error);
    throw error;
  }
};

const createTables = () => {
  const queries = [
    // Users table
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('citizen', 'admin', 'judge', 'clerk', 'elder')),
      status TEXT DEFAULT 'active' CHECK(status IN ('active', 'suspended', 'inactive')),
      email_verified BOOLEAN DEFAULT FALSE,
      phone_verified BOOLEAN DEFAULT FALSE,
      id_number TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,

    // User details table
    `CREATE TABLE IF NOT EXISTS user_details (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      gender TEXT,
      date_of_birth TEXT,
      district_of_birth TEXT,
      location_of_birth TEXT,
      county TEXT,
      sub_county TEXT,
      location TEXT,
      postal_address TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
    )`,

    // User documents table
    `CREATE TABLE IF NOT EXISTS user_documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      document_type TEXT NOT NULL,
      file_path TEXT NOT NULL,
      original_filename TEXT,
      file_size INTEGER,
      mime_type TEXT,
      uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
    )`,

    // OTP table
    `CREATE TABLE IF NOT EXISTS otps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      otp_code TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('registration', 'password_reset', 'phone_verify', 'email_verify')),
      expires_at DATETIME NOT NULL,
      attempts INTEGER DEFAULT 0,
      verified BOOLEAN DEFAULT FALSE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
    )`,

    // Courts table
    `CREATE TABLE IF NOT EXISTS courts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      court_id TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      region TEXT NOT NULL,
      county TEXT NOT NULL,
      station TEXT,
      division TEXT,
      address TEXT,
      phone TEXT,
      email TEXT,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,

    // Judges table
    `CREATE TABLE IF NOT EXISTS judges (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      judge_id TEXT UNIQUE NOT NULL,
      user_id TEXT NOT NULL,
      court_id TEXT NOT NULL,
      license_number TEXT UNIQUE NOT NULL,
      specialization TEXT,
      experience_years INTEGER,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
      FOREIGN KEY (court_id) REFERENCES courts(court_id) ON DELETE CASCADE
    )`,

    // Panels table
    `CREATE TABLE IF NOT EXISTS panels (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      panel_id TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      court_id TEXT NOT NULL,
      presiding_judge_id TEXT NOT NULL,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (court_id) REFERENCES courts(court_id) ON DELETE CASCADE,
      FOREIGN KEY (presiding_judge_id) REFERENCES judges(judge_id) ON DELETE CASCADE
    )`,

    // Panel members table
    `CREATE TABLE IF NOT EXISTS panel_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      panel_id TEXT NOT NULL,
      judge_id TEXT NOT NULL,
      role TEXT DEFAULT 'member',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (panel_id) REFERENCES panels(panel_id) ON DELETE CASCADE,
      FOREIGN KEY (judge_id) REFERENCES judges(judge_id) ON DELETE CASCADE,
      UNIQUE(panel_id, judge_id)
    )`
  ];

  queries.forEach(query => {
    db.exec(query);
  });
};

const seedDefaultUsers = () => {
  try {
    const defaultUsers = [
      // Default Citizen Credentials
      {
        email: 'citizen@example.com',
        phone: '+254700000005',
        password: 'Citizen@123',
        firstName: 'John',
        lastName: 'Mwangi',
        role: 'citizen'
      },
      // Elder/Panel Member
      {
        email: 'elder@example.com',
        phone: '+254700000006',
        password: 'Elder@123',
        firstName: 'Samuel',
        lastName: 'Chebet',
        role: 'elder'
      },
      // Default Judiciary Staff Credentials
      {
        email: 'admin@judiciary.go.ke',
        phone: '+254700000001',
        password: 'Admin@123',
        firstName: 'System',
        lastName: 'Administrator',
        role: 'admin'
      },
      {
        email: 'chief.justice@judiciary.go.ke',
        phone: '+254700000002',
        password: 'ChiefJustice@123',
        firstName: 'Martha',
        lastName: 'Koome',
        role: 'chief_justice'
      },
      {
        email: 'judge.omollo@judiciary.go.ke',
        phone: '+254700000003',
        password: 'Judge@123',
        firstName: 'Peter',
        lastName: 'Ochieng',
        role: 'judge'
      },
      {
        email: 'clerk@judiciary.go.ke',
        phone: '+254700000004',
        password: 'Clerk@123',
        firstName: 'Claire',
        lastName: 'Sidi',
        role: 'clerk'
      }
    ];

    const insertUser = db.prepare(`
      INSERT OR IGNORE INTO users (
        user_id, email, phone, password_hash, first_name, last_name, role, 
        email_verified, phone_verified, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    defaultUsers.forEach(user => {
      const userId = generateId('user');
      const passwordHash = bcrypt.hashSync(user.password, 10);

      insertUser.run(
        userId,
        user.email,
        user.phone,
        passwordHash,
        user.firstName,
        user.lastName,
        user.role,
        1, // email_verified (1 for true)
        1, // phone_verified (1 for true)
        'active'
      );
    });

    logger.info('Default users seeded successfully');
  } catch (error) {
    logger.error('Failed to seed default users:', error);
  }
};

const getDatabase = () => {
  if (!db) {
    throw new Error('Database not initialized');
  }
  return db;
};

const closeDatabase = () => {
  if (db) {
    db.close();
    db = null;
  }
};

export {
  initializeDatabase,
  getDatabase,
  closeDatabase
};
