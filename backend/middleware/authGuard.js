const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

module.exports = function authGuard(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ success: false, message: 'A bearer token is required.' });
  }
  if (!process.env.JWT_SECRET) {
    return next(new Error('JWT_SECRET is not configured.'));
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload.id || !mongoose.isValidObjectId(payload.id) || !payload.role) {
      return res.status(401).json({ success: false, message: 'Invalid authentication token.' });
    }
    req.user = { id: payload.id, role: payload.role };
    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};
