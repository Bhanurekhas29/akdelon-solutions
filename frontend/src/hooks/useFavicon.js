// Puts the favicon saved in Admin > Brand & Credit into the browser tab (admin and website).
import { useEffect } from 'react';
import { api } from '../utils/api';

export function setFavicon(href) {
  if (!href) return;
  let link = document.querySelector('link[rel="icon"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.href = href;
}

export default function useFavicon() {
  useEffect(() => {
    api('public/brand.php').then((res) => setFavicon(res.data.brand.favicon)).catch(() => {});
  }, []);
}
