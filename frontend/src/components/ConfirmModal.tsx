/* ===== ConfirmModal — Admin confirmation dialog ===== */
import './ConfirmModal.css';

interface Props {
  title: string;
  message: string;
  details?: string;
  confirmLabel?: string;
  confirmVariant?: 'primary' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({ title, message, details, confirmLabel = 'Confirm', confirmVariant = 'primary', onConfirm, onCancel }: Props) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content confirm-modal" onClick={e => e.stopPropagation()}>
        <h3 className="cm-title">{title}</h3>
        <p className="cm-message">{message}</p>
        {details && (
          <div className="cm-details">
            <span className="cm-details-label">Action Summary:</span>
            <span className="cm-details-text">{details}</span>
          </div>
        )}
        <div className="cm-actions">
          <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          <button className={`btn ${confirmVariant === 'danger' ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
