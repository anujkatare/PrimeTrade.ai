import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmModal({ isOpen, onClose, onConfirm, title, message, confirmText = 'Delete' }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <AlertTriangle color="var(--color-error)" size={24} style={{ marginRight: '12px' }} />
          <h3 style={styles.title}>{title}</h3>
        </div>
        <div style={styles.body}>
          <p style={styles.message}>{message}</p>
        </div>
        <div style={styles.footer}>
          <button className="btn-secondary" onClick={onClose} style={styles.cancelBtn}>
            Cancel
          </button>
          <button className="btn-primary" onClick={onConfirm} style={styles.confirmBtn}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  modal: {
    maxWidth: '440px',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    padding: '24px 24px 12px 24px',
  },
  title: {
    fontSize: '18px',
    fontWeight: '600',
    color: 'var(--color-ink)',
  },
  body: {
    padding: '0 24px 20px 24px',
  },
  message: {
    fontSize: '15px',
    color: 'var(--color-muted)',
    lineHeight: '1.5',
  },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    padding: '16px 24px 24px 24px',
    borderTop: '1px solid var(--color-hairline-soft)',
  },
  cancelBtn: {
    padding: '10px 16px',
    height: '40px',
  },
  confirmBtn: {
    padding: '10px 16px',
    height: '40px',
    backgroundColor: 'var(--color-error)',
    ':active': {
      backgroundColor: 'var(--color-error-hover)',
    },
  },
};
