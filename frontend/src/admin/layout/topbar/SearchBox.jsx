// Search box. Enter opens Enquiries with ?q=<text>.
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ENQUIRIES_PATH } from '../../config/menu';
import Icon from './icons';

// Keeps the text in sync with the URL
export function useSearch(onDone) {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [value, setValue] = useState('');
  const onEnquiries = pathname === ENQUIRIES_PATH || pathname.startsWith(ENQUIRIES_PATH + '/');

  // On Enquiries show the current search text, elsewhere keep it empty
  useEffect(() => {
    setValue(onEnquiries ? new URLSearchParams(search).get('q') || '' : '');
  }, [onEnquiries, search]);

  const submit = (e) => {
    e.preventDefault();
    const q = value.trim();
    // Empty text opens Enquiries without a filter
    navigate(q ? `${ENQUIRIES_PATH}?q=${encodeURIComponent(q)}` : ENQUIRIES_PATH);
    onDone?.();
  };

  return { value, setValue, submit };
}

export function SearchForm({ search, className = '', autoFocus = false }) {
  return (
    <form className={`search ${className}`} role="search" onSubmit={search.submit}>
      <Icon name="search" size={18} />
      <input
        type="search"
        value={search.value}
        onChange={(e) => search.setValue(e.target.value)}
        placeholder="Search enquiries..."
        aria-label="Search enquiries"
        autoFocus={autoFocus}
        enterKeyHint="search"
      />
    </form>
  );
}
