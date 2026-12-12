// Image picker with a preview: choose, replace or remove.
// The file is only sent when the form is saved.
import { useEffect, useRef, useState } from 'react';
import Icon from '../layout/topbar/icons';

export default function ImageField({ label, hint, current, file, removed, onPick, onRemove, error, dark = false }) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState('');

  // Show the new file, or the saved image (unless it was removed)
  useEffect(() => {
    if (file) {
      const url = URL.createObjectURL(file);
      setPreview(url);
      return () => URL.revokeObjectURL(url);
    }
    setPreview(removed ? '' : current || '');
  }, [file, current, removed]);

  return (
    <div className="img-field">
      <span className="f-label">{label}</span>
      <div className={`img-box ${dark ? 'dark' : ''}`}>
        {preview ? <img src={preview} alt={`${label} preview`} /> : <span className="img-empty"><Icon name="image" size={26} /> No image</span>}
      </div>
      <div className="img-btns">
        <button type="button" className="adm-btn ghost small" onClick={() => inputRef.current?.click()}>
          <Icon name="camera" size={16} /> {preview ? 'Change' : 'Upload'}
        </button>
        {preview && <button type="button" className="adm-btn ghost small" onClick={onRemove}>Remove</button>}
      </div>
      {hint && !error && <p className="f-hint">{hint}</p>}
      {error && <p className="field-error" role="alert">{error}</p>}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        hidden
        aria-label={label}
        onChange={(e) => { if (e.target.files[0]) onPick(e.target.files[0]); e.target.value = ''; }}
      />
    </div>
  );
}
