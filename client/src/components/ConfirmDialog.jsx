import React from 'react';
import { Modal } from './Modal';
import '../ui/form.css';

export function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmText = 'Xác nhận', cancelText = 'Huỷ' }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <p style={{ marginBottom: 'var(--space-6)' }}>{message}</p>
      <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
        <button className="btn btn-secondary" onClick={onClose}>
          {cancelText}
        </button>
        <button className="btn btn-primary" onClick={onConfirm}>
          {confirmText}
        </button>
      </div>
    </Modal>
  );
}
