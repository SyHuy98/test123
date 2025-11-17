import React from 'react';

const STATUS_COLORS = {
  'Đặt lịch': 'primary',
  'Đã check-in': 'info',
  'Đang làm': 'warning',
  'Hoàn thành': 'success',
  'Hủy': 'gray',
  'Không đến': 'error'
};

export function StatusBadge({ status }) {
  const color = STATUS_COLORS[status] || 'gray';

  return (
    <span className={`badge badge-${color}`}>
      {status}
    </span>
  );
}
