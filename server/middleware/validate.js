/**
 * Middleware validation đơn giản (không dùng thư viện ngoài)
 */

function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function validatePhone(phone) {
  // Cho phép số điện thoại Việt Nam
  const re = /^[0-9]{10,11}$/;
  return phone ? re.test(phone.replace(/\s/g, '')) : true;
}

/**
 * Validate login request
 */
function validateLogin(req, res, next) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ ok: false, message: 'Email và password là bắt buộc' });
  }

  if (!validateEmail(email)) {
    return res.status(400).json({ ok: false, message: 'Email không hợp lệ' });
  }

  next();
}

/**
 * Validate customer data
 */
function validateCustomer(req, res, next) {
  const { name, type, phone } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ ok: false, message: 'Tên khách hàng là bắt buộc' });
  }

  if (type && !['Mới', 'Cũ'].includes(type)) {
    return res.status(400).json({ ok: false, message: 'Loại khách hàng phải là "Mới" hoặc "Cũ"' });
  }

  if (phone && !validatePhone(phone)) {
    return res.status(400).json({ ok: false, message: 'Số điện thoại không hợp lệ' });
  }

  next();
}

/**
 * Validate service data
 */
function validateService(req, res, next) {
  const { name, duration, price } = req.body;

  if (req.method === 'POST') {
    if (!name || !name.trim()) {
      return res.status(400).json({ ok: false, message: 'Tên dịch vụ là bắt buộc' });
    }

    if (!duration || duration < 0) {
      return res.status(400).json({ ok: false, message: 'Thời lượng phải là số dương' });
    }

    if (!price || price < 0) {
      return res.status(400).json({ ok: false, message: 'Giá phải là số dương' });
    }
  }

  next();
}

/**
 * Validate appointment data
 */
function validateAppointment(req, res, next) {
  const { date, time, customerId, services } = req.body;

  if (req.method === 'POST') {
    if (!date) {
      return res.status(400).json({ ok: false, message: 'Ngày hẹn là bắt buộc' });
    }

    if (!time) {
      return res.status(400).json({ ok: false, message: 'Giờ hẹn là bắt buộc' });
    }

    if (!customerId) {
      return res.status(400).json({ ok: false, message: 'Khách hàng là bắt buộc' });
    }

    if (!services || !Array.isArray(services) || services.length === 0) {
      return res.status(400).json({ ok: false, message: 'Phải chọn ít nhất một dịch vụ' });
    }
  }

  next();
}

module.exports = {
  validateLogin,
  validateCustomer,
  validateService,
  validateAppointment
};
