import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateId } from '../utils/generateId.js';
import logger from '../utils/logger.js';
import { getDatabase } from './connection.js';

// Get __dirname equivalent in ES6 modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// CSV parsing utility
const parseCSV = (csvContent) => {
  const lines = csvContent.trim().split('\n');
  const headers = lines[0].split(',').map(header => header.trim().replace(/"/g, ''));

  return lines.slice(1).map(line => {
    // Handle CSV parsing with proper comma handling inside quotes
    const values = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim().replace(/"/g, ''));
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim().replace(/"/g, ''));

    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = values[index] || '';
    });
    return obj;
  });
};

// Initialize database with case data from CSVs
const initializeCaseData = () => {
  try {
    const db = getDatabase();

    // Create cases table if not exists
    db.exec(`
      CREATE TABLE IF NOT EXISTS cases (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        case_number TEXT UNIQUE NOT NULL,
        case_type TEXT NOT NULL,
        description TEXT,
        case_status TEXT NOT NULL,
        mode_of_hearing TEXT,
        court_station TEXT,
        county TEXT,
        region TEXT,
        judicial_division TEXT,
        total_legal_fee INTEGER DEFAULT 0,
        date_submitted TEXT,
        applicant_name TEXT,
        applicant_id TEXT,
        applicant_phone TEXT,
        applicant_email TEXT,
        respondent_name TEXT,
        respondent_id TEXT,
        respondent_phone TEXT,
        respondent_email TEXT,
        witness_name TEXT,
        witness_id TEXT,
        witness_phone TEXT,
        witness_email TEXT,
        overseeing_judge TEXT,
        presiding_elder TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create case documents table
    db.exec(`
      CREATE TABLE IF NOT EXISTS case_documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        case_number TEXT NOT NULL,
        document_name TEXT NOT NULL,
        document_type TEXT,
        file_path TEXT,
        uploaded_by TEXT,
        upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (case_number) REFERENCES cases(case_number)
      )
    `);

    // Parse and insert data from CSV files
    const csvFiles = [
      { file: 'citizen_john_doe_mwangi_cases.csv', type: 'citizen' },
      { file: 'elder_samuel_chebet_cases.csv', type: 'elder' },
      { file: 'judge_peter_ochieng_cases.csv', type: 'judge' }
    ];

    csvFiles.forEach(({ file, type }) => {
      const csvPath = path.join(__dirname, '../data', file);
      if (fs.existsSync(csvPath)) {
        const csvContent = fs.readFileSync(csvPath, 'utf-8');
        const cases = parseCSV(csvContent);

        const insertCase = db.prepare(`
          INSERT OR REPLACE INTO cases (
            case_number, case_type, description, case_status, mode_of_hearing,
            court_station, county, region, judicial_division, total_legal_fee,
            date_submitted, applicant_name, applicant_id, applicant_phone, applicant_email,
            respondent_name, respondent_id, respondent_phone, respondent_email,
            witness_name, witness_id, witness_phone, witness_email,
            overseeing_judge, presiding_elder
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        cases.forEach(case_ => {
          try {
            insertCase.run(
              case_['Case Number'] || '',
              case_['Case Type'] || '',
              case_['Description'] || '',
              case_['Case Status'] || '',
              case_['Mode of Hearing'] || '',
              case_['Court Station'] || '',
              case_['County'] || '',
              case_['Region'] || '',
              case_['Judicial Division'] || '',
              parseInt(case_['Total Legal Fee Collected']) || 0,
              case_['Date Submitted'] || '',
              case_['Applicant Name'] || '',
              case_['Applicant ID'] || '',
              case_['Applicant Phone'] || '',
              case_['Applicant Email'] || '',
              case_['Respondent Name'] || '',
              case_['Respondent ID'] || '',
              case_['Respondent Phone'] || '',
              case_['Respondent Email'] || '',
              case_['Witness Name'] || '',
              case_['Witness ID'] || '',
              case_['Witness Phone'] || '',
              case_['Witness Email'] || '',
              case_['Overseeing Judge'] || '',
              case_['Presiding Elder'] || ''
            );
          } catch (error) {
            logger.warn(`Failed to insert case ${case_['Case Number']}: ${error.message}`);
          }
        });

        logger.info(`Imported ${cases.length} cases from ${file}`);
      }
    });

    // Add sample documents for cases
    const sampleDocuments = [
      { case_number: 'CIT-2025-0001', document_name: 'Statement of Claim.pdf', document_type: 'Legal Document' },
      { case_number: 'CIT-2025-0001', document_name: 'Supporting Evidence.pdf', document_type: 'Evidence' },
      { case_number: 'CIT-2025-0001', document_name: 'ID Copy - Applicant.pdf', document_type: 'Identity Document' },
      { case_number: 'CIT-2025-0002', document_name: 'Custody Agreement.pdf', document_type: 'Legal Document' },
      { case_number: 'CIT-2025-0002', document_name: 'Financial Records.pdf', document_type: 'Financial Document' }
    ];

    const insertDocument = db.prepare(`
      INSERT OR IGNORE INTO case_documents (case_number, document_name, document_type, uploaded_by)
      VALUES (?, ?, ?, ?)
    `);

    sampleDocuments.forEach(doc => {
      insertDocument.run(doc.case_number, doc.document_name, doc.document_type, 'System');
    });

    logger.info('Case data initialization completed successfully');
  } catch (error) {
    logger.error('Failed to initialize case data:', error);
    throw error;
  }
};

export {
  initializeCaseData,
  parseCSV
};
