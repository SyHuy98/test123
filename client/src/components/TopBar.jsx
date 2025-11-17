import React from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth';
import './TopBar.css';

export function TopBar({ user, onAddCustomer, onRefresh, onExportCSV }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    authApi.logout();
    navigate('/login');
  };

  return (
    <div className="topbar">
      <div className="topbar-brand">
        <h1 className="topbar-title">NT Beauty Spa</h1>
        <p className="topbar-subtitle">Quản lý khách hàng & đặt lịch</p>
      </div>

      <div className="topbar-actions">
        {onAddCustomer && (
          <button className="btn btn-primary" onClick={onAddCustomer}>
            + Khách hàng mới
          </button>
        )}
        {onRefresh && (
          <button className="btn btn-secondary btn-sm" onClick={onRefresh}>
            ↻ Làm mới
          </button>
        )}
        {onExportCSV && (
          <button className="btn btn-secondary btn-sm" onClick={onExportCSV}>
            ⬇ Xuất CSV
          </button>
        )}

        <div className="topbar-user">
          <span className="topbar-user-name">{user?.name || 'User'}</span>
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
            Đăng xuất
          </button>
        </div>
      </div>
    </div>
  );
}
