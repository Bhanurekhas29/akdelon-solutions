// Label + input/select/textarea + error text, used in the admin forms.
//   <FormField label="Email" name="email" value={..} onChange={..} error={errors.email} />
//   as="select" with <option> children, as="textarea", type="password" (has a show/hide button)
import { useId, useState } from 'react';

export default function FormField({ label, name, as = 'input', type = 'text', error, hint, required, children, ...props }) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';
  const describedBy = [error && `${id}-err`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined;

  const shared = {
    id,
    name,
    className: 'f-control',
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': describedBy,
    ...props,
  };

  let control;
  if (as === 'select') control = <select {...shared}>{children}</select>;
  else if (as === 'textarea') control = <textarea rows={3} {...shared} />;
  else control = <input type={isPassword && show ? 'text' : type} {...shared} />;

  return (
    <div className="f-group">
      <label className="f-label" htmlFor={id}>
        {label}
        {required && <span className="f-req" aria-hidden="true"> *</span>}
      </label>
      <div className="f-wrap">
        {control}
        {isPassword && (
          <button type="button" className="f-eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
              <circle cx="12" cy="12" r="3" />
              {show && <path d="M3 3l18 18" />}
            </svg>
          </button>
        )}
      </div>
      {hint && !error && <p id={`${id}-hint`} className="f-hint">{hint}</p>}
      {error && <p id={`${id}-err`} className="field-error" role="alert">{error}</p>}
    </div>
  );
}
