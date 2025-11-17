const express = require('express');
const db = require('../lib/db');
const { generateId } = require('../lib/id');
const { validateService } = require('../middleware/validate');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/services
 * Lấy danh sách dịch vụ (public)
 */
router.get('/', (req, res) => {
  try {
    const services = db.read().services || [];

    res.json({
      ok: true,
      services
    });
  } catch (error) {
    console.error('Get services error:', error);
    res.status(500).json({ ok: false, message: 'Lỗi server' });
  }
});

/**
 * POST /api/services
 * Tạo dịch vụ mới (admin only)
 */
router.post('/', authenticateToken, requireAdmin, validateService, async (req, res) => {
  try {
    const { name, duration, price, group } = req.body;

    const service = {
      id: generateId('svc'),
      name: name.trim(),
      duration: parseInt(duration),
      price: parseInt(price),
      group: group || '',
      createdAt: new Date().toISOString()
    };

    await db.push('services', service);

    res.status(201).json({
      ok: true,
      service
    });
  } catch (error) {
    console.error('Create service error:', error);
    res.status(500).json({ ok: false, message: 'Lỗi server' });
  }
});

/**
 * PATCH /api/services/:id
 * Cập nhật dịch vụ (admin only)
 */
router.patch('/:id', authenticateToken, requireAdmin, validateService, async (req, res) => {
  try {
    const { name, duration, price, group } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (duration !== undefined) updates.duration = parseInt(duration);
    if (price !== undefined) updates.price = parseInt(price);
    if (group !== undefined) updates.group = group;
    updates.updatedAt = new Date().toISOString();

    const service = await db.patch('services', req.params.id, updates);

    res.json({
      ok: true,
      service
    });
  } catch (error) {
    console.error('Update service error:', error);
    if (error.message.includes('not found')) {
      return res.status(404).json({ ok: false, message: 'Không tìm thấy dịch vụ' });
    }
    res.status(500).json({ ok: false, message: 'Lỗi server' });
  }
});

/**
 * DELETE /api/services/:id
 * Xoá dịch vụ (admin only)
 */
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    await db.remove('services', req.params.id);

    res.json({
      ok: true,
      message: 'Đã xoá dịch vụ'
    });
  } catch (error) {
    console.error('Delete service error:', error);
    if (error.message.includes('not found')) {
      return res.status(404).json({ ok: false, message: 'Không tìm thấy dịch vụ' });
    }
    res.status(500).json({ ok: false, message: 'Lỗi server' });
  }
});

module.exports = router;
