// Row of buttons that slides in under the menu once the visitor reaches Service 1: click one to scroll to that service.
import { useEffect, useState } from 'react';

export default function ServiceJumpBar({ services, onJump }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const check = () => {
      const first = document.getElementById('service-1');
      setShown(!!first && first.getBoundingClientRect().top <= 320);
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => { window.removeEventListener('scroll', check); window.removeEventListener('resize', check); };
  }, []);

  if (!services || services.length < 2) return null;
  return (
    <nav className={`sd-jump ${shown ? 'is-shown' : ''}`} aria-label="Jump to a service" aria-hidden={!shown}>
      <span className="sd-jump-label">Jump to:</span>
      {services.map((s, i) => (
        <button type="button" key={i} tabIndex={shown ? 0 : -1} onClick={() => onJump(i)}>
          <span>{String(i + 1).padStart(2, '0')}</span> {s.title}
        </button>
      ))}
    </nav>
  );
}
