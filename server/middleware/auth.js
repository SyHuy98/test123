const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';

/**
 * Middleware xác thực JWT token
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ ok: false, message: 'Token không được cung cấp' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ ok: false, message: 'Token không hợp lệ hoặc đã hết hạn' });
    }

    req.user = user;
    next();
  });
}

/**
 * Middleware kiểm tra quyền admin
 */
function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ ok: false, message: 'Yêu cầu quyền admin' });
  }
  next();
}

module.exports = {
  authenticateToken,
  requireAdmin
};
