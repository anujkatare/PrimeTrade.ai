import jwt from 'jsonwebtoken';
import logger from '../config/logger.js';

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    logger.warn('Authentication failed: No token provided');
    return res.status(401).json({
      success: false,
      error: 'Access denied. No token provided.'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_rausch_key_12345!');
    req.user = decoded;
    next();
  } catch (error) {
    logger.warn(`Authentication failed: Invalid token - ${error.message}`);
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired token.'
    });
  }
};

export const isAdmin = (req, res, next) => {
  if (!req.user) {
    logger.error('Authorization check failed: req.user is undefined');
    return res.status(500).json({
      success: false,
      error: 'Internal server authorization error'
    });
  }

  if (req.user.role !== 'admin') {
    logger.warn(`Authorization denied: User ${req.user.username} (Role: ${req.user.role}) attempted admin action`);
    return res.status(403).json({
      success: false,
      error: 'Access denied. Administrator privileges required.'
    });
  }

  next();
};
