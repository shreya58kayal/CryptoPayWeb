const jwt = require('jsonwebtoken');
const { config } = require('../config/env');

const signToken = (payload) =>
  jwt.sign(payload, config.jwtSecret, { expiresIn: '12h' });

const authenticate = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  const token = header.slice(7);
  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

module.exports = { signToken, authenticate };

