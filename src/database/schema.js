import { getDatabase } from './connection.js';

const createCaseTables = () => {
  const db = getDatabase();

  const queries = [
    // Case parties table
    `CREATE TABLE IF NOT EXISTS case_parties (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      case_number TEXT NOT NULL,
      user_id TEXT NOT NULL,
      party_type TEXT NOT NULL CHECK(party_type IN ('applicant', 'respondent', 'witness', 'lawyer')),
      is_primary BOOLEAN DEFAULT FALSE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (case_number) REFERENCES cases(case_number) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
    )`,

    // Case documents table (updated to match csvParser structure)
    `CREATE TABLE IF NOT EXISTS case_documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      case_number TEXT NOT NULL,
      document_name TEXT NOT NULL,
      document_type TEXT,
      file_path TEXT,
      uploaded_by TEXT,
      upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (case_number) REFERENCES cases(case_number) ON DELETE CASCADE
    )`,

    // Hearings table
    `CREATE TABLE IF NOT EXISTS hearings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hearing_id TEXT UNIQUE NOT NULL,
      case_number TEXT NOT NULL,
      panel_id TEXT NOT NULL,
      hearing_type TEXT NOT NULL CHECK(hearing_type IN ('preliminary', 'main', 'verdict', 'appeal')),
      mode TEXT NOT NULL CHECK(mode IN ('in_person', 'virtual', 'hybrid')),
      scheduled_date DATETIME NOT NULL,
      scheduled_time TEXT NOT NULL,
      duration_minutes INTEGER DEFAULT 60,
      venue TEXT,
      virtual_link TEXT,
      status TEXT DEFAULT 'scheduled' CHECK(status IN ('scheduled', 'in_progress', 'completed', 'postponed', 'cancelled')),
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (case_number) REFERENCES cases(case_number) ON DELETE CASCADE,
      FOREIGN KEY (panel_id) REFERENCES panels(panel_id) ON DELETE CASCADE
    )`,

    // Hearing attendance table
    `CREATE TABLE IF NOT EXISTS hearing_attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hearing_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      attendance_status TEXT DEFAULT 'pending' CHECK(attendance_status IN ('pending', 'present', 'absent', 'excused')),
      joined_at DATETIME,
      left_at DATETIME,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (hearing_id) REFERENCES hearings(hearing_id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
    )`,

    // Motions table
    `CREATE TABLE IF NOT EXISTS motions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      motion_id TEXT UNIQUE NOT NULL,
      case_number TEXT NOT NULL,
      filed_by TEXT NOT NULL,
      motion_type TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected', 'withdrawn')),
      filed_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      decision_date DATETIME,
      decision_by TEXT,
      decision_notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (case_number) REFERENCES cases(case_number) ON DELETE CASCADE,
      FOREIGN KEY (filed_by) REFERENCES users(user_id) ON DELETE CASCADE,
      FOREIGN KEY (decision_by) REFERENCES users(user_id) ON DELETE SET NULL
    )`,

    // Objections table
    `CREATE TABLE IF NOT EXISTS objections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      objection_id TEXT UNIQUE NOT NULL,
      case_number TEXT NOT NULL,
      hearing_id TEXT,
      raised_by TEXT NOT NULL,
      objection_type TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'sustained', 'overruled')),
      raised_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      decision_date DATETIME,
      decision_by TEXT,
      decision_notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (case_number) REFERENCES cases(case_number) ON DELETE CASCADE,
      FOREIGN KEY (hearing_id) REFERENCES hearings(hearing_id) ON DELETE SET NULL,
      FOREIGN KEY (raised_by) REFERENCES users(user_id) ON DELETE CASCADE,
      FOREIGN KEY (decision_by) REFERENCES users(user_id) ON DELETE SET NULL
    )`
  ];

  queries.forEach(query => {
    db.exec(query);
  });
};

export { createCaseTables };
