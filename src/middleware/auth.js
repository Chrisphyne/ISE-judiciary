import jwt from 'jsonwebtoken';
import { getDatabase } from '../database/connection.js';
import logger from '../utils/logger.js';

const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1] || req.cookies.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const db = getDatabase();

    const user = db.prepare(`
      SELECT user_id, email, role, status, first_name, last_name, phone
      FROM users 
      WHERE user_id = ? AND status = 'active'
    `).get(decoded.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token or user not found'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    logger.error('Authentication error:', error);
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};

const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions'
      });
    }

    next();
  };
};

const requireSelfOrRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const targetUserId = req.params.id || req.params.userId;
    const isSelf = req.user.user_id === targetUserId;
    const hasRole = roles.includes(req.user.role);

    if (!isSelf && !hasRole) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    next();
  };
};

export {
  authMiddleware,
  requireRole,
  requireSelfOrRole
};

export default authMiddleware;
