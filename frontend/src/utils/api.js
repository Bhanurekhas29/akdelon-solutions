// Small fetch helper for the PHP API (proxied by Vite)
export async function api(path, options = {}) {
  const isForm = options.body instanceof FormData; // forms with a file are sent as they are
  const res = await fetch(`/api/${path}`, {
    credentials: 'include',
    ...options,
    headers: isForm ? {} : { 'Content-Type': 'application/json' },
    body: isForm ? options.body : options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || 'Request failed');
    err.status = res.status;
    err.errors = data.errors || null; // field errors, if the server sent any
    // Session ended: let the admin app send the user to the login page
    if (res.status === 401) window.dispatchEvent(new Event('admin-unauthorized'));
    throw err;
  }
  return data;
}

// Downloads a file from the API (used for the Excel export)
export async function download(path, fallbackName = 'download') {
  const res = await fetch(`/api/${path}`, { credentials: 'include' });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const err = new Error(data.message || 'Download failed');
    err.status = res.status;
    if (res.status === 401) window.dispatchEvent(new Event('admin-unauthorized'));
    throw err;
  }
  const blob = await res.blob();
  const name = /filename="?([^";]+)"?/.exec(res.headers.get('Content-Disposition') || '')?.[1] || fallbackName;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Turns { a: 1, b: '' } into "a=1" (empty values are skipped)
export function toQuery(values) {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([k, v]) => {
    if (v !== '' && v !== null && v !== undefined) params.set(k, v);
  });
  return params.toString();
}
