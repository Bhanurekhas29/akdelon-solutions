// Optional "own icon" picture for a card. It replaces the icon chosen in the list. The file is sent only when the form is saved.
import { useEffect, useRef, useState } from 'react';

const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export default function IconUpload({ saved, file, removed, onPick, onRemove, error }) {
  const input = useRef(null);
  const [url, setUrl] = useState('');
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (file) {
      const u = URL.createObjectURL(file);
      setUrl(u);
      return () => URL.revokeObjectURL(u);
    }
    setUrl(removed ? '' : saved || '');
    return undefined;
  }, [file, saved, removed]);

  const choose = (f) => {
    if (!f) return;
    if (!TYPES.includes(f.type)) { setLocalError('Only JPG, PNG, WEBP or GIF images are allowed'); return; }
    if (f.size > 1024 * 1024) { setLocalError('Icon must be 1 MB or smaller'); return; }
    setLocalError('');
    onPick(f);
  };

  const msg = localError || error;
  return (
    <div className="icon-up">
      <span className="f-label">Your own icon (optional)</span>
      <div className="icon-up-row">
        <span className="icon-up-box">{url ? <img src={url} alt="Icon preview" /> : <span>None</span>}</span>
        <button type="button" className="adm-btn ghost small" onClick={() => input.current?.click()}>{url ? 'Change icon' : 'Upload icon'}</button>
        {url && <button type="button" className="adm-btn ghost small" onClick={() => { setLocalError(''); onRemove(); }}>Remove</button>}
      </div>
      {msg ? <p className="field-error" role="alert">{msg}</p> : <p className="f-hint">Square picture, PNG with a transparent background works best, up to 1 MB. It replaces the icon chosen above.</p>}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden aria-label="Upload your own icon" onChange={(e) => { choose(e.target.files[0]); e.target.value = ''; }} />
    </div>
  );
}
