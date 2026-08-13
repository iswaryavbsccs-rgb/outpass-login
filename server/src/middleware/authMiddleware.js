const jwt = require('jsonwebtoken');
const { memoryStore } = require('../utils/seedData');
const User = require('../models/User');
const { getDBState } = require('../config/db');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'gasc_secret_key_1968_gobi_arts_science_college');

      const { isInMemoryMode } = getDBState();
      if (isInMemoryMode) {
        const found = memoryStore.users.find(u => u._id === decoded.id || u.identifier === decoded.identifier);
        if (!found) {
          return res.status(401).json({ message: 'User not found in memory session' });
        }
        req.user = found;
        return next();
      }

      req.user = await User.findById(decoded.id).select('-password');
      if (!req.user) {
        // Fallback search in memory
        const found = memoryStore.users.find(u => u.identifier === decoded.identifier);
        if (found) {
          req.user = found;
          return next();
        }
        return res.status(401).json({ message: 'User account not found' });
      }

      return next();
    } catch (error) {
      return res.status(401).json({ message: 'Token verification failed: ' + error.message });
    }
  }

  // Fallback for public demo testing headers
  if (req.headers['x-demo-role']) {
    const demoRole = req.headers['x-demo-role'];
    const matched = memoryStore.users.find(u => u.role === demoRole);
    if (matched) {
      req.user = matched;
      return next();
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no session token provided' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Role '${req.user.role}' is not authorized to perform this operation`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
