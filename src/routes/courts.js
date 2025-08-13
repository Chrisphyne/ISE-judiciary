import express from 'express';
import { getDatabase } from '../database/connection.js';
import { requireRole } from '../middleware/auth.js';
import { generateId } from '../utils/generateId.js';
import logger from '../utils/logger.js';

const router = express.Router();

// Get all courts
router.get('/', (req, res) => {
  try {
    const db = getDatabase();
    const { 
      page = 1, 
      limit = 50, 
      search = '', 
      region = '', 
      county = '',
      type = '',
      status = 'active'
    } = req.query;

    const offset = (page - 1) * limit;
    let whereClause = 'WHERE 1=1';
    const params = [];

    if (search) {
      whereClause += ' AND (name LIKE ? OR court_id LIKE ?)';
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern);
    }

    if (region) {
      whereClause += ' AND region = ?';
      params.push(region);
    }

    if (county) {
      whereClause += ' AND county = ?';
      params.push(county);
    }

    if (type) {
      whereClause += ' AND type = ?';
      params.push(type);
    }

    if (status) {
      whereClause += ' AND status = ?';
      params.push(status);
    }

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM courts ${whereClause}`;
    const totalResult = db.prepare(countQuery).get(...params);
    const total = totalResult.total;

    // Get courts
    const courtsQuery = `
      SELECT * FROM courts 
      ${whereClause}
      ORDER BY region, county, name 
      LIMIT ? OFFSET ?
    `;
    
    const courts = db.prepare(courtsQuery).all(...params, limit, offset);

    res.json({
      success: true,
      data: {
        courts,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get courts error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get court by ID
router.get('/:id', (req, res) => {
  try {
    const db = getDatabase();
    const { id } = req.params;

    const court = db.prepare(`
      SELECT * FROM courts WHERE court_id = ?
    `).get(id);

    if (!court) {
      return res.status(404).json({
        success: false,
        message: 'Court not found'
      });
    }

    res.json({
      success: true,
      data: court
    });
  } catch (error) {
    logger.error('Get court error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Create new court (admin only)
router.post('/', requireRole(['admin']), (req, res) => {
  try {
    const db = getDatabase();
    const {
      name,
      type,
      region,
      county,
      station,
      division,
      address,
      phone,
      email
    } = req.body;

    if (!name || !type || !region || !county) {
      return res.status(400).json({
        success: false,
        message: 'Name, type, region, and county are required'
      });
    }

    const court_id = generateId('court');

    const insertCourt = db.prepare(`
      INSERT INTO courts (court_id, name, type, region, county, station, division, address, phone, email)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertCourt.run(court_id, name, type, region, county, station || null, division || null, address || null, phone || null, email || null);

    const newCourt = db.prepare(`
      SELECT * FROM courts WHERE court_id = ?
    `).get(court_id);

    logger.info(`Court created: ${court_id}`, { createdBy: req.user.user_id });

    res.status(201).json({
      success: true,
      message: 'Court created successfully',
      data: newCourt
    });
  } catch (error) {
    logger.error('Create court error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Update court (admin only)
router.put('/:id', requireRole(['admin']), (req, res) => {
  try {
    const db = getDatabase();
    const { id } = req.params;
    const {
      name,
      type,
      region,
      county,
      station,
      division,
      address,
      phone,
      email,
      status
    } = req.body;

    const updates = [];
    const values = [];

    if (name) {
      updates.push('name = ?');
      values.push(name);
    }
    if (type) {
      updates.push('type = ?');
      values.push(type);
    }
    if (region) {
      updates.push('region = ?');
      values.push(region);
    }
    if (county) {
      updates.push('county = ?');
      values.push(county);
    }
    if (station !== undefined) {
      updates.push('station = ?');
      values.push(station);
    }
    if (division !== undefined) {
      updates.push('division = ?');
      values.push(division);
    }
    if (address !== undefined) {
      updates.push('address = ?');
      values.push(address);
    }
    if (phone !== undefined) {
      updates.push('phone = ?');
      values.push(phone);
    }
    if (email !== undefined) {
      updates.push('email = ?');
      values.push(email);
    }
    if (status && ['active', 'inactive'].includes(status)) {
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

    const updateCourt = db.prepare(`
      UPDATE courts 
      SET ${updates.join(', ')} 
      WHERE court_id = ?
    `);

    const result = updateCourt.run(...values);

    if (result.changes === 0) {
      return res.status(404).json({
        success: false,
        message: 'Court not found'
      });
    }

    const updatedCourt = db.prepare(`
      SELECT * FROM courts WHERE court_id = ?
    `).get(id);

    logger.info(`Court updated: ${id}`, { updatedBy: req.user.user_id });

    res.json({
      success: true,
      message: 'Court updated successfully',
      data: updatedCourt
    });
  } catch (error) {
    logger.error('Update court error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get court statistics (admin only)
router.get('/:id/stats', requireRole(['admin']), (req, res) => {
  try {
    const db = getDatabase();
    const { id } = req.params;

    // Check if court exists
    const court = db.prepare(`
      SELECT * FROM courts WHERE court_id = ?
    `).get(id);

    if (!court) {
      return res.status(404).json({
        success: false,
        message: 'Court not found'
      });
    }

    // Get case statistics
    const caseStats = db.prepare(`
      SELECT 
        COUNT(*) as total_cases,
        SUM(CASE WHEN status = 'filed' THEN 1 ELSE 0 END) as filed_cases,
        SUM(CASE WHEN status = 'under_review' THEN 1 ELSE 0 END) as under_review_cases,
        SUM(CASE WHEN status = 'assigned' THEN 1 ELSE 0 END) as assigned_cases,
        SUM(CASE WHEN status = 'hearing' THEN 1 ELSE 0 END) as hearing_cases,
        SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) as closed_cases
      FROM cases 
      WHERE court_id = ?
    `).get(id);

    // Get judge count
    const judgeCount = db.prepare(`
      SELECT COUNT(*) as total_judges
      FROM judges 
      WHERE court_id = ? AND status = 'active'
    `).get(id);

    // Get panel count
    const panelCount = db.prepare(`
      SELECT COUNT(*) as total_panels
      FROM panels 
      WHERE court_id = ? AND status = 'active'
    `).get(id);

    res.json({
      success: true,
      data: {
        court,
        statistics: {
          cases: caseStats,
          judges: judgeCount.total_judges,
          panels: panelCount.total_panels
        }
      }
    });
  } catch (error) {
    logger.error('Get court stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

export default router;