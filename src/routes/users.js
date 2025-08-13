import express from 'express';
import bcrypt from 'bcryptjs';
import path from 'path';
import { getDatabase } from '../database/connection.js';
import { requireRole, requireSelfOrRole } from '../middleware/auth.js';
import authMiddleware from '../middleware/auth.js';
import { validateRequest, schemas } from '../middleware/validation.js';
import upload from '../middleware/fileUpload.js';
import logger from '../utils/logger.js';

const router = express.Router();

// Get current user profile
router.get('/me', authMiddleware, (req, res) => {
  try {
    const db = getDatabase();

    const user = db.prepare(`
      SELECT user_id, email, phone, first_name, last_name, role, status, 
             email_verified, phone_verified, id_number, created_at, updated_at
      FROM users 
      WHERE user_id = ?
    `).get(req.user.user_id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get user documents
    const documents = db.prepare(`
      SELECT id, document_type, file_path, original_filename, file_size, mime_type, uploaded_at
      FROM user_documents
      WHERE user_id = ?
      ORDER BY uploaded_at DESC
    `).all(req.user.user_id);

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

    // Map document types to what the frontend expects
    const mappedDocuments = {};

    // Check for passport photo (could be stored as passport_photo, passportPhoto, passport, etc.)
    const passportPhotoDoc = 
      documentsByType['passportPhoto'] || 
      documentsByType['passport_photo'] || 
      documentsByType['passport'] ||
      documentsByType['photo'];

    if (passportPhotoDoc) {
      mappedDocuments.passportPhoto = passportPhotoDoc;
    }

    // Check for ID front (could be stored as idFront, id_front, id_card_front, etc.)
    const idFrontDoc = 
      documentsByType['idFront'] || 
      documentsByType['id_front'] || 
      documentsByType['id_card_front'] ||
      documentsByType['id_front_side'];

    if (idFrontDoc) {
      mappedDocuments.idFront = idFrontDoc;
    }

    // Check for ID back (could be stored as idBack, id_back, id_card_back, etc.)
    const idBackDoc = 
      documentsByType['idBack'] || 
      documentsByType['id_back'] || 
      documentsByType['id_card_back'] ||
      documentsByType['id_back_side'];

    if (idBackDoc) {
      mappedDocuments.idBack = idBackDoc;
    }

    // Add documents to user data
    user.documents = mappedDocuments;

    // Get additional user details from user_details table
    try {
      const userDetails = db.prepare(`
        SELECT gender, date_of_birth, district_of_birth, location_of_birth, 
               county, sub_county, location, postal_address
        FROM user_details 
        WHERE user_id = ?
      `).get(req.user.user_id);

      if (userDetails) {
        // Map database field names to frontend expected field names
        user.gender = userDetails.gender;
        user.dateOfBirth = userDetails.date_of_birth;
        user.districtOfBirth = userDetails.district_of_birth;
        user.locationOfBirth = userDetails.location_of_birth;
        user.county = userDetails.county;
        user.subCounty = userDetails.sub_county;
        user.location = userDetails.location;
        user.postalAddress = userDetails.postal_address;

        // Also include the raw details object for compatibility
        user.details = userDetails;
      }
    } catch (detailsError) {
      // If the table doesn't exist or there's an error, just continue
      logger.warn('Could not fetch user details:', detailsError);
    }

    // Add computed fields that the frontend expects
    user.fullName = `${user.first_name} ${user.last_name}`;
    user.firstName = user.first_name;
    user.lastName = user.last_name;
    user.phoneNumber = user.phone;
    user.emailAddress = user.email;
    user.idNumber = user.id_number;

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    logger.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Update current user profile
router.put('/me', authMiddleware, (req, res) => {
  try {
    const db = getDatabase();
    const { 
      first_name, 
      last_name, 
      phone,
      gender,
      date_of_birth,
      district_of_birth,
      location_of_birth,
      county,
      sub_county,
      location,
      postal_address
    } = req.body;

    // Updates for users table
    const userUpdates = [];
    const userValues = [];

    if (first_name) {
      userUpdates.push('first_name = ?');
      userValues.push(first_name);
    }
    if (last_name) {
      userUpdates.push('last_name = ?');
      userValues.push(last_name);
    }
    if (phone) {
      userUpdates.push('phone = ?, phone_verified = FALSE');
      userValues.push(phone);
    }

    // Only update users table if there are user fields to update
    if (userUpdates.length > 0) {
      userUpdates.push('updated_at = CURRENT_TIMESTAMP');
      userValues.push(req.user.user_id);

      const updateUser = db.prepare(`
        UPDATE users 
        SET ${userUpdates.join(', ')} 
        WHERE user_id = ?
      `);

      const result = updateUser.run(...userValues);

      if (result.changes === 0) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
    }

    // Check if user_details record exists
    const existingDetails = db.prepare(`
      SELECT id FROM user_details WHERE user_id = ?
    `).get(req.user.user_id);

    // Prepare user details data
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
    const detailsFields = Object.keys(detailsData).filter(key => detailsData[key] !== undefined);

    if (detailsFields.length > 0) {
      if (existingDetails) {
        // Update existing record
        const detailsUpdates = detailsFields.map(field => `${field} = ?`);
        detailsUpdates.push('updated_at = CURRENT_TIMESTAMP');

        const detailsValues = detailsFields.map(field => detailsData[field]);
        detailsValues.push(req.user.user_id);

        const updateDetails = db.prepare(`
          UPDATE user_details 
          SET ${detailsUpdates.join(', ')} 
          WHERE user_id = ?
        `);

        updateDetails.run(...detailsValues);
        logger.info(`User details updated for user: ${req.user.user_id}`);
      } else {
        // Insert new record
        const insertFields = [...detailsFields, 'user_id'];
        const placeholders = insertFields.map(() => '?').join(', ');

        const insertValues = [...detailsFields.map(field => detailsData[field]), req.user.user_id];

        const insertDetails = db.prepare(`
          INSERT INTO user_details (${insertFields.join(', ')})
          VALUES (${placeholders})
        `);

        insertDetails.run(...insertValues);
        logger.info(`User details created for user: ${req.user.user_id}`);
      }
    }

    // Get updated user data
    const updatedUser = db.prepare(`
      SELECT user_id, email, phone, first_name, last_name, role, status, 
             email_verified, phone_verified, id_number, created_at, updated_at
      FROM users 
      WHERE user_id = ?
    `).get(req.user.user_id);

    // Get user details
    try {
      const userDetails = db.prepare(`
        SELECT gender, date_of_birth, district_of_birth, location_of_birth, 
               county, sub_county, location, postal_address
        FROM user_details 
        WHERE user_id = ?
      `).get(req.user.user_id);

      if (userDetails) {
        // Merge user details with user data
        Object.assign(updatedUser, userDetails);
      }
    } catch (detailsError) {
      logger.warn('Could not fetch user details:', detailsError);
    }

    logger.info(`Profile updated for user: ${req.user.user_id}`);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser
    });
  } catch (error) {
    logger.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get user by ID (admin only or self)
router.get('/:id', requireSelfOrRole(['admin']), (req, res) => {
  try {
    const db = getDatabase();
    const { id } = req.params;

    const user = db.prepare(`
      SELECT user_id, email, phone, first_name, last_name, role, status, 
             email_verified, phone_verified, created_at, updated_at
      FROM users 
      WHERE user_id = ?
    `).get(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    logger.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Update user (admin only)
router.put('/:id', requireRole(['admin']), (req, res) => {
  try {
    const db = getDatabase();
    const { id } = req.params;
    const { first_name, last_name, phone, role, status } = req.body;

    const updates = [];
    const values = [];

    if (first_name) {
      updates.push('first_name = ?');
      values.push(first_name);
    }
    if (last_name) {
      updates.push('last_name = ?');
      values.push(last_name);
    }
    if (phone) {
      updates.push('phone = ?');
      values.push(phone);
    }
    if (role && ['citizen', 'admin', 'judge', 'clerk', 'elder'].includes(role)) {
      updates.push('role = ?');
      values.push(role);
    }
    if (status && ['active', 'suspended', 'inactive'].includes(status)) {
      updates.push('status = ?');
      values.push(status);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields to update'
      });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    const updateUser = db.prepare(`
      UPDATE users 
      SET ${updates.join(', ')} 
      WHERE user_id = ?
    `);

    const result = updateUser.run(...values);

    if (result.changes === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get updated user data
    const updatedUser = db.prepare(`
      SELECT user_id, email, phone, first_name, last_name, role, status, 
             email_verified, phone_verified, created_at, updated_at
      FROM users 
      WHERE user_id = ?
    `).get(id);

    logger.info(`User updated by admin: ${id}`, { updatedBy: req.user.user_id });

    res.json({
      success: true,
      message: 'User updated successfully',
      data: updatedUser
    });
  } catch (error) {
    logger.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// List/search users (admin only)
router.get('/', requireRole(['admin']), (req, res) => {
  try {
    const db = getDatabase();
    const { 
      page = 1, 
      limit = 20, 
      search = '', 
      role = '', 
      status = 'active' 
    } = req.query;

    const offset = (page - 1) * limit;
    let whereClause = 'WHERE 1=1';
    const params = [];

    if (search) {
      whereClause += ' AND (first_name LIKE ? OR last_name LIKE ? OR email LIKE ? OR user_id LIKE ?)';
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern, searchPattern, searchPattern);
    }

    if (role) {
      whereClause += ' AND role = ?';
      params.push(role);
    }

    if (status) {
      whereClause += ' AND status = ?';
      params.push(status);
    }

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM users ${whereClause}`;
    const totalResult = db.prepare(countQuery).get(...params);
    const total = totalResult.total;

    // Get users
    const usersQuery = `
      SELECT user_id, email, phone, first_name, last_name, role, status, 
             email_verified, phone_verified, created_at, updated_at
      FROM users 
      ${whereClause}
      ORDER BY created_at DESC 
      LIMIT ? OFFSET ?
    `;

    const users = db.prepare(usersQuery).all(...params, limit, offset);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error('List users error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Change password
router.put('/me/change-password', authMiddleware, async (req, res) => {
  try {
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required'
      });
    }

    if (new_password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters long'
      });
    }

    const db = getDatabase();

    // Get current user with password
    const user = db.prepare(`
      SELECT password_hash FROM users WHERE user_id = ?
    `).get(req.user.user_id);

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(current_password, user.password_hash);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Hash new password
    const new_password_hash = await bcrypt.hash(new_password, 12);

    // Update password
    const updatePassword = db.prepare(`
      UPDATE users 
      SET password_hash = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE user_id = ?
    `);

    updatePassword.run(new_password_hash, req.user.user_id);

    logger.info(`Password changed for user: ${req.user.user_id}`);

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    logger.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Upload user document
router.post('/documents', authMiddleware, upload.single('document'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const db = getDatabase();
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

    // Store document info in database
    const insertDocument = db.prepare(`
      INSERT INTO user_documents (
        user_id, document_type, file_path, original_filename, file_size, mime_type
      ) VALUES (?, ?, ?, ?, ?, ?)
    `);

    const result = insertDocument.run(
      req.user.user_id,
      documentType,
      relativePath,
      req.file.originalname,
      req.file.size,
      req.file.mimetype
    );

    // Check if there's an existing document of the same type for this user
    const existingDoc = db.prepare(`
      SELECT id FROM user_documents 
      WHERE user_id = ? AND document_type = ? AND id != ?
    `).get(req.user.user_id, documentType, result.lastInsertRowid);

    // If there's an existing document, mark it as replaced
    if (existingDoc) {
      db.prepare(`
        UPDATE user_documents 
        SET replaced_by = ? 
        WHERE id = ?
      `).run(result.lastInsertRowid, existingDoc.id);
    }

    logger.info(`Document uploaded for user: ${req.user.user_id}, type: ${documentType}`);

    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully',
      data: {
        id: result.lastInsertRowid,
        documentType,
        filePath: relativePath,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        mimeType: req.file.mimetype
      }
    });
  } catch (error) {
    logger.error('Document upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload document'
    });
  }
});

// Get user documents
router.get('/documents', authMiddleware, (req, res) => {
  try {
    const db = getDatabase();

    const documents = db.prepare(`
      SELECT id, document_type, file_path, original_filename, file_size, mime_type, uploaded_at
      FROM user_documents
      WHERE user_id = ?
      ORDER BY uploaded_at DESC
    `).all(req.user.user_id);

    // Transform file paths to full URLs
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const documentsWithUrls = documents.map(doc => ({
      ...doc,
      fileUrl: `${baseUrl}/${doc.file_path}`
    }));

    res.json({
      success: true,
      data: documentsWithUrls
    });
  } catch (error) {
    logger.error('Get documents error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve documents'
    });
  }
});

// Get specific document by type
router.get('/documents/:type', authMiddleware, (req, res) => {
  try {
    const db = getDatabase();
    const { type } = req.params;

    const document = db.prepare(`
      SELECT id, document_type, file_path, original_filename, file_size, mime_type, uploaded_at
      FROM user_documents
      WHERE user_id = ? AND document_type = ?
      ORDER BY uploaded_at DESC
      LIMIT 1
    `).get(req.user.user_id, type);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: `No document found of type: ${type}`
      });
    }

    // Transform file path to full URL
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    document.fileUrl = `${baseUrl}/${document.file_path}`;

    res.json({
      success: true,
      data: document
    });
  } catch (error) {
    logger.error(`Get document error for type ${req.params.type}:`, error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve document'
    });
  }
});

export default router;
