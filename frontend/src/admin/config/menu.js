// ONE place for the admin menus. The sidebar, breadcrumbs, routes and
// access checks all read this file.
//
// "key" must match the keys in backend/config/menus.php.
// An entry is one of:
//   { key, label, path, icon }                 a page
//   { group: 'Name', icon, items: [entry] }    a group of pages
export const menu = [
  { key: 'dashboard', label: 'Dashboard', path: '/admin', icon: 'dashboard' },
  { key: 'enquiries', label: 'Enquiries', path: '/admin/enquiries', icon: 'mail' },
  {
    group: 'Access Control',
    icon: 'shield',
    items: [
      { key: 'users', label: 'Users', path: '/admin/access-control/users', icon: 'users' },
      { key: 'brand', label: 'Brand & Credit', path: '/admin/access-control/brand', icon: 'image' },
      { key: 'seo', label: 'SEO Settings', path: '/admin/access-control/seo', icon: 'search' },
      { key: 'email', label: 'Email Settings', path: '/admin/access-control/email', icon: 'mail' },
    ],
  },
  {
    group: 'Pages',
    icon: 'image',
    items: [
      { key: 'header', label: 'Header', path: '/admin/pages/header', icon: 'menu' },
      { key: 'footer', label: 'Footer', path: '/admin/pages/footer', icon: 'menu' },
      { key: 'home', label: 'Home', path: '/admin/pages/home', icon: 'dashboard' },
      { key: 'about', label: 'About Us', path: '/admin/pages/about', icon: 'users' },
      { key: 'services', label: 'Services', path: '/admin/pages/services', icon: 'image' },
      { key: 'cta', label: 'Call to Action Banner', path: '/admin/pages/cta', icon: 'mail' },
      { key: 'floating', label: 'Floating Icons', path: '/admin/pages/floating', icon: 'users' },
    ],
  },
];

export const ENQUIRIES_PATH = '/admin/enquiries';

// Every page as a flat list: { key, label, path, group }
export function allPages(entries = menu, group = null, out = []) {
  for (const e of entries) {
    if (e.group) allPages(e.items, e.group, out);
    else out.push({ key: e.key, label: e.label, path: e.path, group });
  }
  return out;
}

// Name of a menu, e.g. "Users"
export const menuLabel = (key) => allPages().find((p) => p.key === key)?.label || key;

// Keep only the menus this role can View (empty groups disappear)
export function filterMenu(entries, can) {
  return entries
    .map((e) => (e.group ? { ...e, items: e.items.filter((i) => can(i.key, 'view')) } : e))
    .filter((e) => (e.group ? e.items.length > 0 : can(e.key, 'view')));
}

// First page this role may open (used after "Access denied")
export function firstAllowedPath(can) {
  return allPages().find((p) => can(p.key, 'view'))?.path || null;
}

// Does this URL belong to the page? ("/admin" only matches itself)
function matches(pathname, path) {
  return pathname === path || (path !== '/admin' && pathname.startsWith(path + '/'));
}

// Does this group contain the current URL?
export const groupIsActive = (group, pathname) => group.items.some((i) => matches(pathname, i.path));

// Turn a URL piece into a readable label: "my-page" -> "My page", "12" -> "Details"
function humanize(segment) {
  if (/^\d+$/.test(segment)) return 'Details';
  const text = decodeURIComponent(segment).replace(/[-_]/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Build: Admin / Group / Page / Sub page
export function getBreadcrumbs(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/admin';
  const crumbs = [{ label: 'Admin', path: '/admin' }];

  // Best match = the longest page path
  const best = allPages()
    .filter((p) => matches(clean, p.path))
    .sort((a, b) => b.path.length - a.path.length)[0];

  let basePath = '/admin';
  if (best) {
    if (best.group) crumbs.push({ label: best.group }); // group has no link of its own
    crumbs.push({ label: best.label, path: best.path });
    basePath = best.path;
  }

  // Extra URL pieces (like an id) become more crumbs
  const rest = clean.slice(basePath.length).split('/').filter(Boolean);
  let walked = basePath;
  for (const seg of rest) {
    walked += '/' + seg;
    crumbs.push({ label: humanize(seg), path: walked });
  }

  return crumbs;
}
