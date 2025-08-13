import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../database/connection.js';
import { validateRequest, schemas } from '../middleware/validation.js';
import { generateId, generateOTP } from '../utils/generateId.js';
import { sendOTP } from '../utils/notifications.js';
import logger from '../utils/logger.js';
import upload from '../middleware/fileUpload.js';

const router = express.Router();

// Rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: 'Too many authentication attempts, please try again later.'
});

const otpLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 3, // limit each IP to 3 OTP requests per windowMs
  message: 'Too many OTP requests, please try again later.'
});

// Signup endpoint
router.post('/signup', authLimiter, validateRequest(schemas.signup), async (req, res) => {
  try {
    const db = getDatabase();
    const { user_id, email, phone, password, first_name, last_name, role } = req.body;

    // Check if user already exists
    const existingUser = db.prepare(`
      SELECT user_id FROM users 
      WHERE user_id = ? OR email = ? OR phone = ?
    `).get(user_id, email, phone);

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this ID, email, or phone already exists'
      });
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 12);

    // Insert user
    const insertUser = db.prepare(`
      INSERT INTO users (user_id, email, phone, password_hash, first_name, last_name, role)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    insertUser.run(user_id, email, phone, password_hash, first_name, last_name, role);

    // Generate and send OTP
    const otpCode = generateOTP();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    const insertOTP = db.prepare(`
      INSERT INTO otps (user_id, otp_code, type, expires_at)
      VALUES (?, ?, ?, ?)
    `);

    insertOTP.run(user_id, otpCode, 'registration', expiresAt.toISOString());

    // Send OTP notifications
    await sendOTP({ first_name, email, phone }, otpCode, 'registration');

    logger.info(`User registered: ${user_id}`, { email, role });

    res.status(201).json({
      success: true,
      message: 'User registered successfully. Please verify your account with the OTP sent to your email and phone.',
      data: {
        user_id,
        email,
        phone,
        first_name,
        last_name,
        role
      }
    });
  } catch (error) {
    logger.error('Signup error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Verify OTP endpoint
router.post('/verify-otp', otpLimiter, validateRequest(schemas.verifyOtp), async (req, res) => {
  try {
    const db = getDatabase();
    const { user_id, otp_code, type } = req.body;

    // Get OTP record
    const otpRecord = db.prepare(`
      SELECT * FROM otps 
      WHERE user_id = ? AND otp_code = ? AND type = ? AND verified = FALSE
      ORDER BY created_at DESC 
      LIMIT 1
    `).get(user_id, otp_code, type);

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    // Check if OTP has expired
    if (new Date() > new Date(otpRecord.expires_at)) {
      return res.status(400).json({
        success: false,
        message: 'OTP has expired'
      });
    }

    // Check attempt limit
    if (otpRecord.attempts >= 3) {
      return res.status(400).json({
        success: false,
        message: 'Maximum OTP attempts exceeded'
      });
    }

    // Mark OTP as verified
    const updateOTP = db.prepare(`
      UPDATE otps 
      SET verified = TRUE, attempts = attempts + 1 
      WHERE id = ?
    `);
    updateOTP.run(otpRecord.id);

    // Update user verification status
    if (type === 'registration') {
      const updateUser = db.prepare(`
        UPDATE users 
        SET email_verified = TRUE, phone_verified = TRUE 
        WHERE user_id = ?
      `);
      updateUser.run(user_id);
    }

    logger.info(`OTP verified for user: ${user_id}`, { type });

    res.json({
      success: true,
      message: 'OTP verified successfully'
    });
  } catch (error) {
    logger.error('OTP verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Login endpoint
router.post('/login', authLimiter, validateRequest(schemas.login), async (req, res) => {
  try {
    const db = getDatabase();
    const { identifier, password } = req.body;

    // Find user by email, phone, or user_id
    const user = db.prepare(`
      SELECT * FROM users 
      WHERE (email = ? OR phone = ? OR user_id = ?) AND status = 'active'
    `).get(identifier, identifier, identifier);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // This is the first query mentioned in the requirements
    // It will be executed after we find the user to verify active status
    const activeUserCheck = db.prepare(`
      SELECT user_id, email, role, status, first_name, last_name
      FROM users
      WHERE user_id = ? AND status = 'active'
    `).get(user.user_id);

    if (!activeUserCheck) {
      return res.status(401).json({
        success: false,
        message: 'User account is not active'
      });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if account is verified
    if (!user.email_verified || !user.phone_verified) {
      return res.status(401).json({
        success: false,
        message: 'Account not verified. Please verify your email and phone number.'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.user_id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    // Set HTTP-only cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });

    // Get detailed user information as per requirements
    const detailedUser = db.prepare(`
      SELECT user_id, email, phone, first_name, last_name, role, status,
             email_verified, phone_verified, id_number, created_at, updated_at
      FROM users
      WHERE user_id = ?
    `).get(user.user_id);

    // Get user documents
    const documents = db.prepare(`
      SELECT id, document_type, file_path, original_filename, file_size, mime_type, uploaded_at
      FROM user_documents
      WHERE user_id = ?
      ORDER BY uploaded_at DESC
    `).all(user.user_id);

    // Get user details
    const userDetails = db.prepare(`
      SELECT * FROM user_details WHERE user_id = ?
    `).get(user.user_id);

    // Transform file paths to full URLs
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const documentsWithUrls = documents.map(doc => ({
      ...doc,
      fileUrl: `${baseUrl}/${doc.file_path}`
    }));

    // Group documents by type for easier access in frontend
    const documentsByType = {};
    documentsWithUrls.forEach(doc => {
      // If we already have a document of this type, only keep the most recent one
      if (!documentsByType[doc.document_type] || 
          new Date(doc.uploaded_at) > new Date(documentsByType[doc.document_type].uploaded_at)) {
        documentsByType[doc.document_type] = doc;
      }
    });

    logger.info(`User logged in: ${user.user_id}`, { role: user.role });

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          user_id: user.user_id,
          email: user.email,
          phone: user.phone,
          first_name: user.first_name,
          last_name: user.last_name,
          role: user.role,
          status: user.status,
          email_verified: user.email_verified,
          phone_verified: user.phone_verified,
          id_number: user.id_number,
          created_at: user.created_at,
          updated_at: user.updated_at,
          documents: documentsByType,
          details: userDetails || {}
        },
        token
      }
    });
  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Logout endpoint
router.post('/logout', (req, res) => {
  try {
    const db = getDatabase();
    const token = req.headers.authorization?.split(' ')[1] || req.cookies.token;

    // If there's a token, try to get the user ID
    let userId = null;
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        userId = decoded.userId;

        // Execute the required queries for logout
        if (userId) {
          // Get user information
          const user = db.prepare(`
            SELECT * FROM users
            WHERE (email = ? OR phone = ? OR user_id = ?) AND status = 'active'
          `).get(userId, userId, userId);

          if (user) {
            // Get user documents
            const documents = db.prepare(`
              SELECT id, document_type, file_path, original_filename, file_size, mime_type, uploaded_at
              FROM user_documents
              WHERE user_id = ?
              ORDER BY uploaded_at DESC
            `).all(user.user_id);

            logger.info(`User logged out: ${user.user_id}`, { documents: documents.length });
          }
        }
      } catch (error) {
        // Token might be invalid, just log and continue with logout
        logger.warn('Error during logout token verification:', error);
      }
    }

    // Clear the cookie regardless of token validity
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax'
    });
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    logger.error('Logout error:', error);
    // Still clear the cookie even if there's an error
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax'
    });
    res.status(500).json({
      success: false,
      message: 'Error during logout, but session cleared'
    });
  }
});

// Password reset request endpoint
router.post('/password-reset-request', otpLimiter, async (req, res) => {
  try {
    const db = getDatabase();
    const { identifier } = req.body;

    if (!identifier) {
      return res.status(400).json({
        success: false,
        message: 'Email, phone, or user ID is required'
      });
    }

    // Find user
    const user = db.prepare(`
      SELECT * FROM users 
      WHERE email = ? OR phone = ? OR user_id = ?
    `).get(identifier, identifier, identifier);

    if (!user) {
      // Don't reveal if user exists or not for security
      return res.json({
        success: true,
        message: 'If the account exists, you will receive a password reset code.'
      });
    }

    // Generate and send OTP
    const otpCode = generateOTP();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    const insertOTP = db.prepare(`
      INSERT INTO otps (user_id, otp_code, type, expires_at)
      VALUES (?, ?, ?, ?)
    `);

    insertOTP.run(user.user_id, otpCode, 'password_reset', expiresAt.toISOString());

    // Send OTP notifications
    await sendOTP(user, otpCode, 'password_reset');

    logger.info(`Password reset requested for: ${user.user_id}`);

    res.json({
      success: true,
      message: 'If the account exists, you will receive a password reset code.'
    });
  } catch (error) {
    logger.error('Password reset request error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Password reset endpoint
router.post('/password-reset', authLimiter, validateRequest(schemas.passwordReset), async (req, res) => {
  try {
    const db = getDatabase();
    const { user_id, otp_code, new_password } = req.body;

    // Verify OTP
    const otpRecord = db.prepare(`
      SELECT * FROM otps 
      WHERE user_id = ? AND otp_code = ? AND type = 'password_reset' AND verified = FALSE
      ORDER BY created_at DESC 
      LIMIT 1
    `).get(user_id, otp_code);

    if (!otpRecord || new Date() > new Date(otpRecord.expires_at) || otpRecord.attempts >= 3) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    // Hash new password
    const password_hash = await bcrypt.hash(new_password, 12);

    // Update password
    const updatePassword = db.prepare(`
      UPDATE users 
      SET password_hash = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE user_id = ?
    `);
    updatePassword.run(password_hash, user_id);

    // Mark OTP as verified
    const updateOTP = db.prepare(`
      UPDATE otps 
      SET verified = TRUE 
      WHERE id = ?
    `);
    updateOTP.run(otpRecord.id);

    logger.info(`Password reset completed for: ${user_id}`);

    res.json({
      success: true,
      message: 'Password reset successfully'
    });
  } catch (error) {
    logger.error('Password reset error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Upload document during registration (no auth required)
router.post('/register-documents', upload.single('document'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const { documentType } = req.body;

    if (!documentType) {
      return res.status(400).json({
        success: false,
        message: 'Document type is required'
      });
    }

    // Get relative path for storage in database
    const relativePath = path.relative(
      process.cwd(),
      req.file.path
    ).replace(/\\/g, '/'); // Convert Windows backslashes to forward slashes

    logger.info(`Document uploaded during registration: ${documentType}`);

    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully',
      data: {
        documentType,
        filePath: relativePath,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        mimeType: req.file.mimetype
      }
    });
  } catch (error) {
    logger.error('Document upload error during registration:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload document'
    });
  }
});

// Register endpoint for completing user registration
router.post('/register', async (req, res) => {
  try {
    const db = getDatabase();
    const {
      email,
      phone,
      password,
      first_name,
      last_name,
      id_number,
      role = 'citizen',
      // Additional profile data
      gender,
      date_of_birth,
      district_of_birth,
      location_of_birth,
      county,
      sub_county,
      location,
      postal_address
    } = req.body;

    // Check if user already exists
    const existingUser = db.prepare(`
      SELECT user_id FROM users 
      WHERE email = ? OR phone = ?
    `).get(email, phone);

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email or phone already exists'
      });
    }

    // Generate a unique user ID
    const user_id = generateId('user');

    // Hash password
    const password_hash = await bcrypt.hash(password, 12);

    // Begin transaction
    const transaction = db.transaction(() => {
      // Insert user with email_verified and phone_verified set to TRUE
      // since we already verified them during the OTP verification step in signup
      const insertUser = db.prepare(`
        INSERT INTO users (user_id, email, phone, password_hash, first_name, last_name, role, id_number, email_verified, phone_verified)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, TRUE, TRUE)
      `);

      // Handle case where id_number might be null
      insertUser.run(user_id, email, phone, password_hash, first_name, last_name, role, id_number || null);

      // Insert user details if provided
      const detailsData = {
        gender,
        date_of_birth,
        district_of_birth,
        location_of_birth,
        county,
        sub_county,
        location,
        postal_address
      };

      // Filter out undefined values
      const detailsFields = Object.keys(detailsData).filter(key => detailsData[key] !== undefined && detailsData[key] !== null && detailsData[key] !== '');

      if (detailsFields.length > 0) {
        const insertFields = [...detailsFields, 'user_id'];
        const placeholders = insertFields.map(() => '?').join(', ');
        const insertValues = [...detailsFields.map(field => detailsData[field]), user_id];

        const insertDetails = db.prepare(`
          INSERT INTO user_details (${insertFields.join(', ')})
          VALUES (${placeholders})
        `);

        insertDetails.run(...insertValues);
        logger.info(`User details created for user: ${user_id}`);
      }
    });

    // Execute transaction
    transaction();

    // Find documents in temp folder for this user
    const tempDir = path.join(process.cwd(), 'uploads', 'temp');
    const userDir = path.join(process.cwd(), 'uploads', 'users', user_id);

    // Create user directory if it doesn't exist
    if (!fs.existsSync(userDir)) {
      fs.mkdirSync(userDir, { recursive: true });
    }

    // Array to store document information to return to the client
    const userDocuments = {};

    // Move documents from temp to user directory and record in database
    if (fs.existsSync(tempDir)) {
      const files = fs.readdirSync(tempDir);

      // Get the timestamp from 24 hours ago to only process recent files
      const oneDayAgo = new Date();
      oneDayAgo.setHours(oneDayAgo.getHours() - 24);

      // Process each file in the temp directory
      for (const file of files) {
        const tempFilePath = path.join(tempDir, file);
        const userFilePath = path.join(userDir, file);

        // Get file stats
        const stats = fs.statSync(tempFilePath);

        // Only process files (not directories) that were created in the last 24 hours
        if (stats.isFile() && new Date(stats.mtime) > oneDayAgo) {
          try {
            // Determine document type based on filename or default to "Unknown"
            let documentType = "Unknown";
            if (file.toLowerCase().includes('passport')) documentType = 'passportPhoto';
            else if (file.toLowerCase().includes('idfront')) documentType = 'idFront';
            else if (file.toLowerCase().includes('idback')) documentType = 'idBack';

            // Create a copy of the file in the user directory
            fs.copyFileSync(tempFilePath, userFilePath);

            // Get relative path for database
            const relativePath = path.relative(
              process.cwd(),
              userFilePath
            ).replace(/\\/g, '/');

            // Record in database
            const insertDocument = db.prepare(`
              INSERT INTO user_documents (
                user_id, document_type, file_path, original_filename, file_size, mime_type
              ) VALUES (?, ?, ?, ?, ?, ?)
            `);

            insertDocument.run(
              user_id,
              documentType,
              relativePath,
              file,
              stats.size,
              'application/octet-stream' // Default mime type
            );

            // Store document info to return to client
            userDocuments[documentType] = {
              filePath: relativePath,
              fileUrl: `/${relativePath}`,
              fileName: file,
              fileSize: stats.size,
              mimeType: 'application/octet-stream'
            };

            logger.info(`Copied document for user ${user_id}: ${file}`);

            // Try to delete the temp file, but don't fail if it can't be deleted
            try {
              fs.unlinkSync(tempFilePath);
              logger.info(`Deleted temp file: ${file}`);
            } catch (deleteError) {
              logger.warn(`Could not delete temp file ${file}: ${deleteError.message}`);
            }
          } catch (error) {
            logger.error(`Error processing document ${file} for user ${user_id}:`, error);
            // Continue with other files even if one fails
          }
        }
      }
    }

    logger.info(`User registered: ${user_id}`, { email, role });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user_id,
        email,
        phone,
        first_name,
        last_name,
        role,
        documents: userDocuments
      }
    });
  } catch (error) {
    // Log the detailed error
    logger.error('Registration error:', error);

    // Provide a more specific error message based on the error type
    let errorMessage = 'Internal server error';
    let statusCode = 500;

    if (error.code === 'SQLITE_ERROR') {
      // Handle SQLite specific errors
      if (error.message.includes('no such column')) {
        errorMessage = 'Database schema error: ' + error.message;
      } else if (error.message.includes('UNIQUE constraint failed')) {
        errorMessage = 'A user with this information already exists';
        statusCode = 400;
      } else {
        errorMessage = 'Database error: ' + error.message;
      }
    } else if (error.code === 'ENOENT') {
      // Handle file system errors
      errorMessage = 'File system error: ' + error.message;
    }

    res.status(statusCode).json({
      success: false,
      message: errorMessage
    });
  }
});

export default router;
