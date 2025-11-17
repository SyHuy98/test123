const express = require('express');
const db = require('../lib/db');
const { generateId } = require('../lib/id');
const { validateCustomer } = require('../middleware/validate');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Tất cả routes yêu cầu authentication
router.use(authenticateToken);

/**
 * Chuẩn hoá chuỗi để tìm kiếm (bỏ dấu, lowercase)
 */
function normalizeString(str) {
  if (!str) return '';
  return str.toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

/**
 * GET /api/customers
 * Lấy danh sách khách hàng với tìm kiếm và filter
 */
router.get('/', (req, res) => {
  try {
    const { query, type } = req.query;
    let customers = db.read().customers || [];

    // Filter theo loại khách
    if (type && type !== 'Tất cả') {
      customers = customers.filter(c => c.type === type);
    }

    // Tìm kiếm theo tên hoặc số điện thoại
    if (query && query.trim()) {
      const normalizedQuery = normalizeString(query.trim());
      customers = customers.filter(c => {
        const normalizedName = normalizeString(c.name);
        const normalizedPhone = normalizeString(c.phone || '');
        return normalizedName.includes(normalizedQuery) ||
               normalizedPhone.includes(normalizedQuery);
      });
    }

    res.json({
      ok: true,
      customers
    });
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({ ok: false, message: 'Lỗi server' });
  }
});

/**
 * GET /api/customers/:id
 * Lấy thông tin một khách hàng
 */
router.get('/:id', (req, res) => {
  try {
    const customer = db.findOne('customers', c => c.id === req.params.id);

    if (!customer) {
      return res.status(404).json({ ok: false, message: 'Không tìm thấy khách hàng' });
    }

    // Lấy lịch sử appointments
    const appointments = db.find('appointments', a => a.customerId === req.params.id);

    res.json({
      ok: true,
      customer: {
        ...customer,
        appointmentHistory: appointments
      }
    });
  } catch (error) {
    console.error('Get customer error:', error);
    res.status(500).json({ ok: false, message: 'Lỗi server' });
  }
});

/**
 * POST /api/customers
 * Tạo khách hàng mới
 */
router.post('/', validateCustomer, async (req, res) => {
  try {
    const { name, type, phone, note } = req.body;

    const customer = {
      id: generateId('c'),
      name: name.trim(),
      type: type || 'Mới',
      phone: phone || '',
      note: note || '',
      createdAt: new Date().toISOString()
    };

    await db.push('customers', customer);

    res.status(201).json({
      ok: true,
      customer
    });
  } catch (error) {
    console.error('Create customer error:', error);
    res.status(500).json({ ok: false, message: 'Lỗi server' });
  }
});

/**
 * PATCH /api/customers/:id
 * Cập nhật khách hàng
 */
router.patch('/:id', validateCustomer, async (req, res) => {
  try {
    const { name, type, phone, note } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (type !== undefined) updates.type = type;
    if (phone !== undefined) updates.phone = phone;
    if (note !== undefined) updates.note = note;
    updates.updatedAt = new Date().toISOString();

    const customer = await db.patch('customers', req.params.id, updates);

    res.json({
      ok: true,
      customer
    });
  } catch (error) {
    console.error('Update customer error:', error);
    if (error.message.includes('not found')) {
      return res.status(404).json({ ok: false, message: 'Không tìm thấy khách hàng' });
    }
    res.status(500).json({ ok: false, message: 'Lỗi server' });
  }
});

/**
 * DELETE /api/customers/:id
 * Xoá khách hàng
 */
router.delete('/:id', async (req, res) => {
  try {
    // Kiểm tra xem khách hàng có lịch hẹn không
    const appointments = db.find('appointments', a => a.customerId === req.params.id);

    if (appointments.length > 0) {
      return res.status(400).json({
        ok: false,
        message: `Không thể xoá khách hàng vì còn ${appointments.length} lịch hẹn`
      });
    }

    await db.remove('customers', req.params.id);

    res.json({
      ok: true,
      message: 'Đã xoá khách hàng'
    });
  } catch (error) {
    console.error('Delete customer error:', error);
    if (error.message.includes('not found')) {
      return res.status(404).json({ ok: false, message: 'Không tìm thấy khách hàng' });
    }
    res.status(500).json({ ok: false, message: 'Lỗi server' });
  }
});

module.exports = router;
