import express from 'express';
import { getDatabase } from '../database/connection.js';
import { requireRole } from '../middleware/auth.js';
import authMiddleware from '../middleware/auth.js';
import logger from '../utils/logger.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { generateId } from '../utils/generateId.js';

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = process.env.UPLOAD_PATH || './uploads';
    // Ensure directory exists
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10485760 // 10MB default
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = (process.env.ALLOWED_FILE_TYPES || '.pdf,.doc,.docx,.jpg,.jpeg,.png,.txt').split(',');
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('File type not allowed'));
    }
  }
});

const router = express.Router();

// Get cases based on user role
router.get('/', authMiddleware, (req, res) => {
  try {
    const db = getDatabase();
    const {
      page = 1,
      limit = 20,
      search = '',
      status = '',
      case_type = ''
    } = req.query;

    const offset = (page - 1) * limit;
    let whereClause = 'WHERE 1=1';
    const params = [];

    // Role-based filtering
    if (req.user.role === 'citizen') {
      // Citizens see only their own cases
      // Match against full name or individual name components
      const fullName = `${req.user.first_name} ${req.user.last_name}`;
      whereClause += ` AND (applicant_name LIKE ? OR respondent_name LIKE ?)`;
      params.push(`%${fullName}%`, `%${fullName}%`);

      // Debug logging
      logger.info(`Citizen filtering - User: ${fullName}, Query params: ${JSON.stringify(params)}`);
    } else if (req.user.role === 'judge') {
      // Judges see cases assigned to them
      whereClause += ` AND overseeing_judge LIKE ?`;
      params.push(`%${req.user.last_name}%`);
    } else if (req.user.role === 'elder') {
      // Elders see cases where they are presiding elder
      whereClause += ` AND presiding_elder LIKE ?`;
      params.push(`%${req.user.last_name}%`);
    } else if (req.user.role === 'clerk') {
      // Clerks see all cases for processing
      // No additional filtering needed
    }

    if (search) {
      whereClause += ' AND (case_number LIKE ? OR description LIKE ? OR applicant_name LIKE ?)';
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern, searchPattern);
    }

    if (status) {
      whereClause += ' AND case_status = ?';
      params.push(status);
    }

    if (case_type) {
      whereClause += ' AND case_type = ?';
      params.push(case_type);
    }

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM cases ${whereClause}`;
    const totalResult = db.prepare(countQuery).get(...params);
    const total = totalResult.total;

    // Get cases
    const casesQuery = `
      SELECT * FROM cases 
      ${whereClause}
      ORDER BY date_submitted DESC
      LIMIT ? OFFSET ?
    `;

    const cases = db.prepare(casesQuery).all(...params, limit, offset);

    // Debug logging for citizen cases
    if (req.user.role === 'citizen') {
      logger.info(`Cases found for citizen: ${cases.length}`);
      if (cases.length > 0) {
        logger.info(`First case applicant: ${cases[0].applicant_name}`);
      }

      // Also check all cases in database for debugging
      const allCases = db.prepare(`SELECT case_number, applicant_name FROM cases`).all();
      logger.info(`All cases in DB: ${JSON.stringify(allCases)}`);
    }

    res.json({
      success: true,
      data: {
        cases,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get cases error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get case by case number
router.get('/:caseNumber', authMiddleware, (req, res) => {
  try {
    const db = getDatabase();
    const { caseNumber } = req.params;

    // Get case details
    const caseQuery = `SELECT * FROM cases WHERE case_number = ?`;
    const caseData = db.prepare(caseQuery).get(caseNumber);

    if (!caseData) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    // Check access permissions based on role
    let hasAccess = false;

    if (req.user.role === 'admin' || req.user.role === 'chief_justice' || req.user.role === 'clerk') {
      hasAccess = true;
    } else if (req.user.role === 'citizen') {
      const userName = `${req.user.first_name} ${req.user.last_name}`;
      hasAccess = caseData.applicant_name.includes(userName) || caseData.respondent_name.includes(userName);
    } else if (req.user.role === 'judge') {
      hasAccess = caseData.overseeing_judge && caseData.overseeing_judge.includes(req.user.last_name);
    } else if (req.user.role === 'elder') {
      hasAccess = caseData.presiding_elder && caseData.presiding_elder.includes(req.user.last_name);
    }

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Get case documents
    const documentsQuery = `SELECT * FROM case_documents WHERE case_number = ? ORDER BY upload_date DESC`;
    const documents = db.prepare(documentsQuery).all(caseNumber);

    res.json({
      success: true,
      data: {
        case: caseData,
        documents
      }
    });
  } catch (error) {
    logger.error('Get case error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get cases for review (clerk only)
router.get('/review/queue', requireRole(['clerk']), (req, res) => {
  try {
    const db = getDatabase();
    const { case_type = 'all' } = req.query;

    let whereClause = `WHERE case_status IN ('Submitted', 'Under Review')`;
    const params = [];

    if (case_type !== 'all') {
      whereClause += ' AND case_type = ?';
      params.push(case_type);
    }

    const casesQuery = `
      SELECT * FROM cases 
      ${whereClause}
      ORDER BY date_submitted ASC
    `;

    const cases = db.prepare(casesQuery).all(...params);

    res.json({
      success: true,
      data: cases
    });
  } catch (error) {
    logger.error('Get review queue error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Update case status and assignment (clerk/admin only)
router.put('/:caseNumber/assign', requireRole(['clerk', 'admin']), (req, res) => {
  try {
    const db = getDatabase();
    const { caseNumber } = req.params;
    const { 
      assigned_judge, 
      hearing_date, 
      hearing_type, 
      court_station, 
      court_room,
      case_status = 'Hearing Scheduled'
    } = req.body;

    const updateQuery = `
      UPDATE cases 
      SET overseeing_judge = ?, 
          case_status = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE case_number = ?
    `;

    const result = db.prepare(updateQuery).run(assigned_judge, case_status, caseNumber);

    if (result.changes === 0) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    logger.info(`Case ${caseNumber} assigned to ${assigned_judge} by ${req.user.user_id}`);

    res.json({
      success: true,
      message: 'Case assigned successfully'
    });
  } catch (error) {
    logger.error('Assign case error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Revert case back to applicant (clerk/admin only)
router.put('/:caseNumber/revert', authMiddleware, requireRole(['clerk', 'admin']), (req, res) => {
  console.log('Revert route hit - Case Number:', req.params.caseNumber);
  console.log('Request body:', req.body);

  try {
    const db = getDatabase();
    const { caseNumber } = req.params;
    const { 
      case_status = 'Reverted',
      revert_reason 
    } = req.body;

    console.log('About to update case with status:', case_status);

    const updateQuery = `
      UPDATE cases 
      SET case_status = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE case_number = ?
    `;

    const result = db.prepare(updateQuery).run(case_status, caseNumber);
    console.log('Update result:', result);

    if (result.changes === 0) {
      console.log('No case found with number:', caseNumber);
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    logger.info(`Case ${caseNumber} reverted. Reason: ${revert_reason}`);

    res.json({
      success: true,
      message: 'Case reverted successfully'
    });
  } catch (error) {
    console.error('Revert case error:', error);
    logger.error('Revert case error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Create a new case
router.post('/', authMiddleware, upload.array('documents', 5), (req, res) => {
  try {
    const db = getDatabase();
    const {
      case_type,
      description,
      court_station,
      county,
      region,
      judicial_division,
      mode_of_hearing,
      total_legal_fee,
      applicant_name,
      applicant_id,
      applicant_phone,
      applicant_email,
      respondent_name,
      respondent_id,
      respondent_phone,
      respondent_email,
      witness_name,
      witness_id,
      witness_phone,
      witness_email
    } = req.body;

    // Generate a unique case number
    const caseNumber = generateId('case');
    const currentDate = new Date().toISOString().split('T')[0];

    // Begin transaction
    db.prepare('BEGIN TRANSACTION').run();

    try {
      // Insert case
      const insertCase = db.prepare(`
        INSERT INTO cases (
          case_number, case_type, description, case_status, mode_of_hearing, court_station, county, region, 
          judicial_division, total_legal_fee, date_submitted, applicant_name, applicant_id, applicant_phone, 
          applicant_email, respondent_name, respondent_id, respondent_phone, respondent_email,
          witness_name, witness_id, witness_phone, witness_email
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      insertCase.run(
        caseNumber,
        case_type,
        description,
        'Submitted',
        'in_person', // Default mode of hearing
        court_station || 'Local Court',
        county || 'Default County',
        region || 'Central',
        judicial_division || 'General',
        0, // Default total_legal_fee
        currentDate,
        applicant_name || `${req.user.first_name} ${req.user.last_name}`,
        applicant_id,
        applicant_phone || req.user.phone,
        applicant_email || req.user.email,
        respondent_name,
        respondent_id,
        respondent_phone,
        respondent_email,
        witness_name,
        witness_id,
        witness_phone,
        witness_email
      );

      // Process uploaded documents
      if (req.files && req.files.length > 0) {
        const insertDocument = db.prepare(`
          INSERT INTO case_documents (
            case_number, document_name, document_type, file_path, uploaded_by
          ) VALUES (?, ?, ?, ?, ?)
        `);

        req.files.forEach(file => {
          // Ensure document_type is a single value, not an array
          let documentType = 'Supporting Document';
          if (req.body.document_type) {
            documentType = Array.isArray(req.body.document_type) 
              ? req.body.document_type[0] 
              : req.body.document_type;
          }

          insertDocument.run(
            caseNumber,
            file.originalname,
            documentType,
            file.path,
            req.user.user_id
          );
        });
      }

      // Commit transaction
      db.prepare('COMMIT').run();

      logger.info(`New case created: ${caseNumber} by user ${req.user.user_id}`);

      res.status(201).json({
        success: true,
        message: 'Case created successfully',
        data: {
          case_number: caseNumber
        }
      });
    } catch (error) {
      // Rollback transaction on error
      db.prepare('ROLLBACK').run();
      throw error;
    }
  } catch (error) {
    logger.error('Create case error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create case'
    });
  }
});

// Upload documents to an existing case
router.post('/:caseNumber/documents', authMiddleware, upload.array('documents', 5), (req, res) => {
  try {
    const db = getDatabase();
    const { caseNumber } = req.params;
    const { document_type } = req.body;

    // Check if case exists
    const caseExists = db.prepare('SELECT 1 FROM cases WHERE case_number = ?').get(caseNumber);
    if (!caseExists) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    // Begin transaction
    db.prepare('BEGIN TRANSACTION').run();

    try {
      // Process uploaded documents
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No documents uploaded'
        });
      }

      const insertDocument = db.prepare(`
        INSERT INTO case_documents (
          case_number, document_name, document_type, file_path, uploaded_by
        ) VALUES (?, ?, ?, ?, ?)
      `);

      req.files.forEach(file => {
        // Ensure document_type is a single value, not an array
        let documentType = 'Supporting Document';
        if (document_type) {
          documentType = Array.isArray(document_type) 
            ? document_type[0] 
            : document_type;
        }

        insertDocument.run(
          caseNumber,
          file.originalname,
          documentType,
          file.path,
          req.user.user_id
        );
      });

      // Commit transaction
      db.prepare('COMMIT').run();

      logger.info(`Documents uploaded to case ${caseNumber} by user ${req.user.user_id}`);

      res.status(201).json({
        success: true,
        message: 'Documents uploaded successfully',
        data: {
          uploaded_files: req.files.length
        }
      });
    } catch (error) {
      // Rollback transaction on error
      db.prepare('ROLLBACK').run();
      throw error;
    }
  } catch (error) {
    logger.error('Upload documents error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload documents'
    });
  }
});

// Get case statistics by role
router.get('/stats/summary', authMiddleware, (req, res) => {
  try {
    const db = getDatabase();
    let whereClause = '';
    const params = [];

    // Role-based filtering for statistics
    if (req.user.role === 'citizen') {
      // Match against full name
      const fullName = `${req.user.first_name} ${req.user.last_name}`;
      whereClause = `WHERE (applicant_name LIKE ? OR respondent_name LIKE ?)`;
      params.push(`%${fullName}%`, `%${fullName}%`);
    } else if (req.user.role === 'judge') {
      whereClause = `WHERE overseeing_judge LIKE ?`;
      params.push(`%${req.user.last_name}%`);
    } else if (req.user.role === 'elder') {
      whereClause = `WHERE presiding_elder LIKE ?`;
      params.push(`%${req.user.last_name}%`);
    }

    const statsQuery = `
      SELECT 
        COUNT(*) as total_cases,
        SUM(CASE WHEN case_status = 'Submitted' THEN 1 ELSE 0 END) as submitted_cases,
        SUM(CASE WHEN case_status = 'Under Review' THEN 1 ELSE 0 END) as under_review_cases,
        SUM(CASE WHEN case_status = 'Hearing Scheduled' THEN 1 ELSE 0 END) as scheduled_cases,
        SUM(CASE WHEN case_status = 'Deliberation' THEN 1 ELSE 0 END) as deliberation_cases,
        SUM(CASE WHEN case_status IN ('Verdict', 'Dismissed') THEN 1 ELSE 0 END) as concluded_cases
      FROM cases ${whereClause}
    `;

    const stats = db.prepare(statsQuery).get(...params);

    // Get case type distribution
    const typeQuery = `
      SELECT case_type, COUNT(*) as count 
      FROM cases ${whereClause}
      GROUP BY case_type 
      ORDER BY count DESC
    `;

    const caseTypes = db.prepare(typeQuery).all(...params);

    res.json({
      success: true,
      data: {
        summary: stats,
        caseTypes
      }
    });
  } catch (error) {
    logger.error('Get case stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

export default router;
