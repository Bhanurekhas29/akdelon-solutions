// Popup: "Are you sure you want to log out?"
import { useState } from 'react';
import Modal from './Modal';

export default function LogoutModal({ onClose, onConfirm, returnFocusRef }) {
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    await onConfirm();
  };

  return (
    <Modal title="Log out" onClose={onClose} busy={busy} returnFocusRef={returnFocusRef}>
      <p className="adm-modal-text">Are you sure you want to log out?</p>
      <div className="adm-actions">
        <button type="button" className="adm-btn ghost" onClick={onClose} disabled={busy} data-autofocus>Cancel</button>
        <button type="button" className="adm-btn primary" onClick={confirm} disabled={busy}>
          {busy ? <span className="spinner" aria-label="Logging out" /> : 'Log out'}
        </button>
      </div>
    </Modal>
  );
}
