const express = require('express');
const db = require('../lib/db');
const { generateId } = require('../lib/id');
const { validateAppointment } = require('../middleware/validate');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Tất cả routes yêu cầu authentication
router.use(authenticateToken);

/**
 * Kiểm tra trùng khung giờ
 */
function checkTimeConflict(date, time, customerId, services, excludeId = null) {
  const allServices = db.read().services || [];
  const appointments = db.read().appointments || [];

  // Tính tổng thời lượng của các dịch vụ được chọn
  const totalDuration = services.reduce((sum, svcId) => {
    const service = allServices.find(s => s.id === svcId);
    return sum + (service ? service.duration : 0);
  }, 0);

  // Parse thời gian bắt đầu
  const [hours, minutes] = time.split(':').map(Number);
  const startMinutes = hours * 60 + minutes;
  const endMinutes = startMinutes + totalDuration;

  // Kiểm tra trùng với các lịch hẹn khác của cùng khách hàng trong cùng ngày
  const conflicts = appointments.filter(apt => {
    if (apt.id === excludeId) return false; // Bỏ qua chính nó khi update
    if (apt.customerId !== customerId) return false;
    if (apt.date !== date) return false;

    // Tính thời gian của appointment hiện tại
    const [aptHours, aptMinutes] = apt.time.split(':').map(Number);
    const aptStartMinutes = aptHours * 60 + aptMinutes;
    const aptDuration = apt.services.reduce((sum, svcId) => {
      const service = allServices.find(s => s.id === svcId);
      return sum + (service ? service.duration : 0);
    }, 0);
    const aptEndMinutes = aptStartMinutes + aptDuration;

    // Kiểm tra overlap
    return (startMinutes < aptEndMinutes && endMinutes > aptStartMinutes);
  });

  return {
    hasConflict: conflicts.length > 0,
    conflicts
  };
}

/**
 * GET /api/appointments
 * Lấy danh sách lịch hẹn với filter và phân trang
 */
router.get('/', (req, res) => {
  try {
    const { date, status, serviceId, page = 1, pageSize = 20 } = req.query;
    let appointments = db.read().appointments || [];

    // Filter theo ngày
    if (date) {
      appointments = appointments.filter(a => a.date === date);
    }

    // Filter theo trạng thái
    if (status && status !== 'Tất cả') {
      appointments = appointments.filter(a => a.status === status);
    }

    // Filter theo dịch vụ
    if (serviceId) {
      appointments = appointments.filter(a => a.services.includes(serviceId));
    }

    // Sắp xếp theo ngày và giờ (mới nhất trước)
    appointments.sort((a, b) => {
      const dateCompare = b.date.localeCompare(a.date);
      if (dateCompare !== 0) return dateCompare;
      return b.time.localeCompare(a.time);
    });

    // Phân trang
    const total = appointments.length;
    const pageNum = parseInt(page);
    const pageSizeNum = parseInt(pageSize);
    const start = (pageNum - 1) * pageSizeNum;
    const paginatedAppointments = appointments.slice(start, start + pageSizeNum);

    // Populate customer và service info
    const customers = db.read().customers || [];
    const services = db.read().services || [];

    const enrichedAppointments = paginatedAppointments.map(apt => {
      const customer = customers.find(c => c.id === apt.customerId);
      const aptServices = apt.services.map(svcId => {
        return services.find(s => s.id === svcId);
      }).filter(Boolean);

      return {
        ...apt,
        customer,
        serviceDetails: aptServices
      };
    });

    res.json({
      ok: true,
      appointments: enrichedAppointments,
      pagination: {
        page: pageNum,
        pageSize: pageSizeNum,
        total,
        totalPages: Math.ceil(total / pageSizeNum)
      }
    });
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({ ok: false, message: 'Lỗi server' });
  }
});

/**
 * POST /api/appointments
 * Tạo lịch hẹn mới
 */
router.post('/', validateAppointment, async (req, res) => {
  try {
    const { date, time, customerId, services, status, note } = req.body;

    // Kiểm tra trùng khung giờ
    const conflict = checkTimeConflict(date, time, customerId, services);
    if (conflict.hasConflict) {
      return res.status(400).json({
        ok: false,
        message: 'Khung giờ bị trùng với lịch hẹn khác của khách hàng',
        conflicts: conflict.conflicts
      });
    }

    const appointment = {
      id: generateId('a'),
      date,
      time,
      customerId,
      services,
      status: status || 'Đặt lịch',
      note: note || '',
      createdAt: new Date().toISOString()
    };

    await db.push('appointments', appointment);

    // Populate customer và service info
    const customer = db.findOne('customers', c => c.id === customerId);
    const allServices = db.read().services || [];
    const serviceDetails = services.map(svcId => {
      return allServices.find(s => s.id === svcId);
    }).filter(Boolean);

    res.status(201).json({
      ok: true,
      appointment: {
        ...appointment,
        customer,
        serviceDetails
      }
    });
  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({ ok: false, message: 'Lỗi server' });
  }
});

/**
 * PATCH /api/appointments/:id
 * Cập nhật lịch hẹn
 */
router.patch('/:id', validateAppointment, async (req, res) => {
  try {
    const { date, time, customerId, services, status, note } = req.body;

    // Lấy appointment hiện tại
    const current = db.findOne('appointments', a => a.id === req.params.id);
    if (!current) {
      return res.status(404).json({ ok: false, message: 'Không tìm thấy lịch hẹn' });
    }

    // Kiểm tra trùng khung giờ nếu có thay đổi thời gian
    if ((date || time || services) && (date !== current.date || time !== current.time || services)) {
      const checkDate = date || current.date;
      const checkTime = time || current.time;
      const checkCustomerId = customerId || current.customerId;
      const checkServices = services || current.services;

      const conflict = checkTimeConflict(checkDate, checkTime, checkCustomerId, checkServices, req.params.id);
      if (conflict.hasConflict) {
        return res.status(400).json({
          ok: false,
          message: 'Khung giờ bị trùng với lịch hẹn khác của khách hàng',
          conflicts: conflict.conflicts
        });
      }
    }

    const updates = {};
    if (date !== undefined) updates.date = date;
    if (time !== undefined) updates.time = time;
    if (customerId !== undefined) updates.customerId = customerId;
    if (services !== undefined) updates.services = services;
    if (status !== undefined) updates.status = status;
    if (note !== undefined) updates.note = note;
    updates.updatedAt = new Date().toISOString();

    const appointment = await db.patch('appointments', req.params.id, updates);

    // Populate customer và service info
    const customer = db.findOne('customers', c => c.id === appointment.customerId);
    const allServices = db.read().services || [];
    const serviceDetails = appointment.services.map(svcId => {
      return allServices.find(s => s.id === svcId);
    }).filter(Boolean);

    res.json({
      ok: true,
      appointment: {
        ...appointment,
        customer,
        serviceDetails
      }
    });
  } catch (error) {
    console.error('Update appointment error:', error);
    if (error.message.includes('not found')) {
      return res.status(404).json({ ok: false, message: 'Không tìm thấy lịch hẹn' });
    }
    res.status(500).json({ ok: false, message: 'Lỗi server' });
  }
});

/**
 * DELETE /api/appointments/:id
 * Xoá lịch hẹn
 */
router.delete('/:id', async (req, res) => {
  try {
    await db.remove('appointments', req.params.id);

    res.json({
      ok: true,
      message: 'Đã xoá lịch hẹn'
    });
  } catch (error) {
    console.error('Delete appointment error:', error);
    if (error.message.includes('not found')) {
      return res.status(404).json({ ok: false, message: 'Không tìm thấy lịch hẹn' });
    }
    res.status(500).json({ ok: false, message: 'Lỗi server' });
  }
});

/**
 * GET /api/appointments/export.csv
 * Xuất CSV theo filter
 */
router.get('/export.csv', (req, res) => {
  try {
    const { from, to, status } = req.query;
    let appointments = db.read().appointments || [];

    // Filter theo khoảng ngày
    if (from) {
      appointments = appointments.filter(a => a.date >= from);
    }
    if (to) {
      appointments = appointments.filter(a => a.date <= to);
    }

    // Filter theo trạng thái
    if (status && status !== 'Tất cả') {
      appointments = appointments.filter(a => a.status === status);
    }

    // Populate customer và service info
    const customers = db.read().customers || [];
    const allServices = db.read().services || [];

    // Tạo CSV
    const BOM = '\uFEFF'; // UTF-8 BOM cho Excel
    let csv = BOM + 'Ngày,Giờ,Khách hàng,Loại khách,Điện thoại,Dịch vụ,Trạng thái,Ghi chú\n';

    appointments.forEach(apt => {
      const customer = customers.find(c => c.id === apt.customerId);
      const serviceNames = apt.services.map(svcId => {
        const svc = allServices.find(s => s.id === svcId);
        return svc ? svc.name : '';
      }).join(' + ');

      csv += `${apt.date},${apt.time},${customer?.name || ''},${customer?.type || ''},${customer?.phone || ''},${serviceNames},${apt.status},"${apt.note}"\n`;
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=appointments_${new Date().toISOString().split('T')[0]}.csv`);
    res.send(csv);
  } catch (error) {
    console.error('Export CSV error:', error);
    res.status(500).json({ ok: false, message: 'Lỗi server' });
  }
});

module.exports = router;
