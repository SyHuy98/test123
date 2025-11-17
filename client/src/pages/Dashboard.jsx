import React, { useState, useEffect, useCallback } from 'react';
import { TopBar } from '../components/TopBar';
import { Modal } from '../components/Modal';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { appointmentsApi } from '../api/appointments';
import { customersApi } from '../api/customers';
import { servicesApi } from '../api/services';
import '../ui/form.css';
import '../ui/table.css';
import './Dashboard.css';

const STATUSES = ['Tất cả', 'Đặt lịch', 'Đã check-in', 'Đang làm', 'Hoàn thành', 'Hủy', 'Không đến'];
const CUSTOMER_TYPES = ['Tất cả', 'Mới', 'Cũ'];

export function Dashboard({ user, toast }) {
  // State
  const [appointments, setAppointments] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('Tất cả');
  const [filterDate, setFilterDate] = useState('');
  const [filterStatus, setFilterStatus] = useState('Tất cả');
  const [filterService, setFilterService] = useState('Tất cả');

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    customerId: '',
    customerName: '',
    customerType: 'Mới',
    customerPhone: '',
    services: [],
    status: 'Đặt lịch',
    note: ''
  });

  // Load data
  const loadAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterDate) params.date = filterDate;
      if (filterStatus !== 'Tất cả') params.status = filterStatus;
      if (filterService !== 'Tất cả') params.serviceId = filterService;

      const data = await appointmentsApi.getAll(params);
      if (data.ok) {
        let filtered = data.appointments;

        // Filter by customer type
        if (filterType !== 'Tất cả') {
          filtered = filtered.filter(apt => apt.customer?.type === filterType);
        }

        // Search by customer name/phone
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          filtered = filtered.filter(apt => {
            const name = apt.customer?.name?.toLowerCase() || '';
            const phone = apt.customer?.phone?.toLowerCase() || '';
            return name.includes(query) || phone.includes(query);
          });
        }

        setAppointments(filtered);
      }
    } catch (error) {
      toast.error('Lỗi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  }, [filterDate, filterStatus, filterService, filterType, searchQuery, toast]);

  const loadCustomers = async () => {
    try {
      const data = await customersApi.getAll();
      if (data.ok) setCustomers(data.customers);
    } catch (error) {
      console.error('Load customers error:', error);
    }
  };

  const loadServices = async () => {
    try {
      const data = await servicesApi.getAll();
      if (data.ok) setServices(data.services);
    } catch (error) {
      console.error('Load services error:', error);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  useEffect(() => {
    loadCustomers();
    loadServices();
  }, []);

  // Handlers
  const handleOpenModal = (appointment = null) => {
    if (appointment) {
      setEditingId(appointment.id);
      setFormData({
        date: appointment.date,
        time: appointment.time,
        customerId: appointment.customerId,
        customerName: appointment.customer?.name || '',
        customerType: appointment.customer?.type || 'Mới',
        customerPhone: appointment.customer?.phone || '',
        services: appointment.services,
        status: appointment.status,
        note: appointment.note || ''
      });
    } else {
      setEditingId(null);
      const today = new Date().toISOString().split('T')[0];
      setFormData({
        date: today,
        time: '10:00',
        customerId: '',
        customerName: '',
        customerType: 'Mới',
        customerPhone: '',
        services: [],
        status: 'Đặt lịch',
        note: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // Create/update customer if needed
      let customerId = formData.customerId;

      if (!customerId && formData.customerName.trim()) {
        const customerData = {
          name: formData.customerName.trim(),
          type: formData.customerType,
          phone: formData.customerPhone,
          note: ''
        };
        const result = await customersApi.create(customerData);
        if (result.ok) {
          customerId = result.customer.id;
          await loadCustomers();
        }
      }

      const appointmentData = {
        date: formData.date,
        time: formData.time,
        customerId,
        services: formData.services,
        status: formData.status,
        note: formData.note
      };

      if (editingId) {
        const data = await appointmentsApi.update(editingId, appointmentData);
        if (data.ok) {
          toast.success('Cập nhật lịch hẹn thành công');
          handleCloseModal();
          loadAppointments();
        }
      } else {
        const data = await appointmentsApi.create(appointmentData);
        if (data.ok) {
          toast.success('Tạo lịch hẹn thành công');
          handleCloseModal();
          loadAppointments();
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi lưu lịch hẹn');
    }
  };

  const handleDelete = async () => {
    try {
      const data = await appointmentsApi.delete(deleteId);
      if (data.ok) {
        toast.success('Xoá lịch hẹn thành công');
        setDeleteId(null);
        loadAppointments();
      }
    } catch (error) {
      toast.error('Lỗi xoá lịch hẹn');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const data = await appointmentsApi.update(id, { status: newStatus });
      if (data.ok) {
        toast.success('Cập nhật trạng thái thành công');
        loadAppointments();
      }
    } catch (error) {
      toast.error('Lỗi cập nhật trạng thái');
    }
  };

  const handleExportCSV = async () => {
    try {
      const params = {};
      if (filterDate) {
        params.from = filterDate;
        params.to = filterDate;
      }
      if (filterStatus !== 'Tất cả') params.status = filterStatus;

      const blob = await appointmentsApi.exportCSV(params);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `appointments_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      toast.success('Xuất CSV thành công');
    } catch (error) {
      toast.error('Lỗi xuất CSV');
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setFilterType('Tất cả');
    setFilterDate('');
    setFilterStatus('Tất cả');
    setFilterService('Tất cả');
  };

  const handleCustomerSelect = (customerId) => {
    const customer = customers.find(c => c.id === customerId);
    if (customer) {
      setFormData(prev => ({
        ...prev,
        customerId: customer.id,
        customerName: customer.name,
        customerType: customer.type,
        customerPhone: customer.phone
      }));
    }
  };

  return (
    <div className="dashboard">
      <TopBar
        user={user}
        onAddCustomer={() => handleOpenModal()}
        onRefresh={loadAppointments}
        onExportCSV={handleExportCSV}
      />

      <div className="dashboard-content">
        {/* Filters */}
        <div className="dashboard-filters">
          <input
            type="text"
            className="form-input"
            placeholder="Tìm kiếm khách hàng..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          <select
            className="form-select"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            {CUSTOMER_TYPES.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>

          <input
            type="date"
            className="form-input"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
          />

          <select
            className="form-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            {STATUSES.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>

          <select
            className="form-select"
            value={filterService}
            onChange={(e) => setFilterService(e.target.value)}
          >
            <option value="Tất cả">Tất cả dịch vụ</option>
            {services.map(svc => (
              <option key={svc.id} value={svc.id}>{svc.name}</option>
            ))}
          </select>

          <button className="btn btn-secondary btn-sm" onClick={handleResetFilters}>
            Xoá filter
          </button>
        </div>

        {/* Table */}
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Ngày</th>
                <th>Khung giờ</th>
                <th>Tên khách</th>
                <th>Loại</th>
                <th>Dịch vụ</th>
                <th>Trạng thái</th>
                <th>Ghi chú</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="table-empty">Đang tải...</td>
                </tr>
              ) : appointments.length === 0 ? (
                <tr>
                  <td colSpan="8" className="table-empty">Không có lịch hẹn</td>
                </tr>
              ) : (
                appointments.map(apt => (
                  <tr key={apt.id}>
                    <td>{apt.date}</td>
                    <td>{apt.time}</td>
                    <td>{apt.customer?.name}</td>
                    <td>
                      <span className={`badge ${apt.customer?.type === 'Mới' ? 'badge-info' : 'badge-gray'}`}>
                        {apt.customer?.type}
                      </span>
                    </td>
                    <td>
                      {apt.serviceDetails?.map(svc => svc.name).join(', ')}
                    </td>
                    <td>
                      <select
                        className="form-select"
                        value={apt.status}
                        onChange={(e) => handleStatusChange(apt.id, e.target.value)}
                        style={{ minWidth: '140px', fontSize: 'var(--font-size-xs)' }}
                      >
                        {STATUSES.filter(s => s !== 'Tất cả').map(status => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </td>
                    <td className="truncate" style={{ maxWidth: '150px' }}>{apt.note}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleOpenModal(apt)}
                        >
                          Sửa
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => setDeleteId(apt.id)}
                        >
                          Xoá
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <Modal
        isOpen={showModal}
        onClose={handleCloseModal}
        title={editingId ? 'Sửa lịch hẹn' : 'Đặt lịch mới'}
        size="lg"
      >
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
            <div className="form-group">
              <label className="form-label required">Ngày</label>
              <input
                type="date"
                className="form-input"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label required">Giờ</label>
              <input
                type="time"
                className="form-input"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Chọn khách hàng có sẵn</label>
            <select
              className="form-select"
              value={formData.customerId}
              onChange={(e) => handleCustomerSelect(e.target.value)}
            >
              <option value="">-- Hoặc thêm khách hàng mới --</option>
              {customers.map(customer => (
                <option key={customer.id} value={customer.id}>
                  {customer.name} - {customer.phone}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label required">Tên khách hàng</label>
            <input
              type="text"
              className="form-input"
              value={formData.customerName}
              onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
            <div className="form-group">
              <label className="form-label">Loại khách</label>
              <div style={{ display: 'flex', gap: 'var(--space-4)' }}>
                <label className="form-check">
                  <input
                    type="radio"
                    className="form-check-input"
                    checked={formData.customerType === 'Mới'}
                    onChange={() => setFormData({ ...formData, customerType: 'Mới' })}
                  />
                  <span className="form-check-label">Mới</span>
                </label>
                <label className="form-check">
                  <input
                    type="radio"
                    className="form-check-input"
                    checked={formData.customerType === 'Cũ'}
                    onChange={() => setFormData({ ...formData, customerType: 'Cũ' })}
                  />
                  <span className="form-check-label">Cũ</span>
                </label>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Số điện thoại</label>
              <input
                type="tel"
                className="form-input"
                value={formData.customerPhone}
                onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label required">Dịch vụ</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-2)' }}>
              {services.map(svc => (
                <label key={svc.id} className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={formData.services.includes(svc.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData({ ...formData, services: [...formData.services, svc.id] });
                      } else {
                        setFormData({ ...formData, services: formData.services.filter(id => id !== svc.id) });
                      }
                    }}
                  />
                  <span className="form-check-label">{svc.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Trạng thái</label>
            <select
              className="form-select"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              {STATUSES.filter(s => s !== 'Tất cả').map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Ghi chú</label>
            <textarea
              className="form-textarea"
              value={formData.note}
              onChange={(e) => setFormData({ ...formData, note: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', marginTop: 'var(--space-6)' }}>
            <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
              Huỷ
            </button>
            <button type="submit" className="btn btn-primary">
              Lưu
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Xác nhận xoá"
        message="Bạn có chắc chắn muốn xoá lịch hẹn này?"
        confirmText="Xoá"
      />
    </div>
  );
}
