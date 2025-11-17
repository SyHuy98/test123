const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../lib/db');
const { validateLogin } = require('../middleware/validate');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';

/**
 * POST /api/auth/login
 * Đăng nhập và trả về JWT token
 */
router.post('/login', validateLogin, async (req, res) => {
  try {
    const { email, password } = req.body;

    // Tìm user
    const user = db.findOne('users', u => u.email === email);

    if (!user) {
      return res.status(401).json({ ok: false, message: 'Email hoặc mật khẩu không đúng' });
    }

    // Kiểm tra password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);

    if (!isValidPassword) {
      return res.status(401).json({ ok: false, message: 'Email hoặc mật khẩu không đúng' });
    }

    // Tạo token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Trả về user (không trả passwordHash)
    const { passwordHash, ...userWithoutPassword } = user;

    res.json({
      ok: true,
      token,
      user: userWithoutPassword
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ ok: false, message: 'Lỗi server' });
  }
});

/**
 * GET /api/auth/me
 * Lấy thông tin user hiện tại
 */
router.get('/me', authenticateToken, (req, res) => {
  try {
    const user = db.findOne('users', u => u.id === req.user.id);

    if (!user) {
      return res.status(404).json({ ok: false, message: 'Không tìm thấy user' });
    }

    const { passwordHash, ...userWithoutPassword } = user;

    res.json({
      ok: true,
      user: userWithoutPassword
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ ok: false, message: 'Lỗi server' });
  }
});

module.exports = router;
