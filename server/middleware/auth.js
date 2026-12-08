const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'traditional_craft_directory_dev_secret_key_2026';

function requireAdminAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please sign in as an administrator.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded || !['admin', 'moderator'].includes(decoded.role)) {
      return res.status(403).json({ error: 'Insufficient permissions for administrative access.' });
    }
    req.admin = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired session token. Please sign in again.' });
  }
}

module.exports = {
  requireAdminAuth,
  JWT_SECRET
};
