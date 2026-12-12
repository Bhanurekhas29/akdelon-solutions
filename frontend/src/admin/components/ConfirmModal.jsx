// "Are you sure?" popup. onConfirm can be async; an error is shown inside the popup.
import { useState } from 'react';
import Modal from '../layout/topbar/Modal';

export default function ConfirmModal({ title, text, confirmLabel = 'Confirm', danger = false, onConfirm, onClose, returnFocusRef }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async () => {
    setBusy(true);
    setError('');
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(err.message || 'Something went wrong');
      setBusy(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose} busy={busy} returnFocusRef={returnFocusRef}>
      <p className="adm-modal-text">{text}</p>
      {error && <p className="form-alert" role="alert">{error}</p>}
      <div className="adm-actions">
        <button type="button" className="adm-btn ghost" onClick={onClose} disabled={busy} data-autofocus>Cancel</button>
        <button type="button" className={`adm-btn ${danger ? 'danger' : 'primary'}`} onClick={run} disabled={busy}>
          {busy ? 'Please wait...' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
