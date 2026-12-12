// Input with icon, floating label and (for passwords) a show/hide button.
import { useId, useState } from 'react';

const icons = {
  user: <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />,
  lock: <path d="M6 11V8a6 6 0 0 1 12 0v3M5 11h14v10H5z" />,
};

export default function Field({ icon, label, type = 'text', id, ...props }) {
  const [show, setShow] = useState(false);
  const autoId = useId();
  const inputId = id || autoId; // links the label to the input
  const isPassword = type === 'password';

  return (
    <div className="field">
      <input
        id={inputId}
        className="field-input"
        placeholder=" "
        type={isPassword && show ? 'text' : type}
        {...props}
      />
      <label className="field-label" htmlFor={inputId}>{label}</label>
      <svg className="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {icons[icon]}
      </svg>

      {isPassword && (
        <button type="button" className="field-eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
            <circle cx="12" cy="12" r="3" />
            {show && <path d="M3 3l18 18" />}
          </svg>
        </button>
      )}
    </div>
  );
}
