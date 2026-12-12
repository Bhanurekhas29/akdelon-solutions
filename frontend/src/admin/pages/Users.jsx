// Access Control > Users: list, add, edit, activate / deactivate.
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { api, toQuery } from '../../utils/api';
import useDebounce from '../../hooks/useDebounce';
import { useAuth } from '../AuthContext';
import { menuLabel } from '../config/menu';
import Avatar from '../components/Avatar';
import FormField from '../components/FormField';
import PageHead from '../components/PageHead';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../components/Toast';
import Icon from '../layout/topbar/icons';
import Modal from '../layout/topbar/Modal';

const PER_PAGE = 10;

export default function Users() {
  const { admin, can, refresh } = useAuth();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState(null);
  const [meta, setMeta] = useState({ total: 0, pages: 1 });
  const [menus, setMenus] = useState({}); // { menu: [actions] } for the page access grid
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const [form, setForm] = useState(null); // null | { user } (user = null when adding)
  const addBtnRef = useRef(null);

  // Menus and their actions (for the page access grid)
  useEffect(() => {
    api('admin/users.php?meta=1').then((res) => setMenus(res.data.menus)).catch(() => {});
  }, []);

  // New search or filter starts at page 1
  useEffect(() => { setPage(1); }, [debounced, status]);

  // Load the list
  useEffect(() => {
    let ignore = false;
    setError('');
    api(`admin/users.php?${toQuery({ q: debounced.trim(), status, page, per_page: PER_PAGE })}`)
      .then((res) => {
        if (ignore) return;
        if (res.data.items.length === 0 && page > 1) { setPage(res.data.pages); return; }
        setRows(res.data.items);
        setMeta({ total: res.data.total, pages: res.data.pages });
      })
      .catch((err) => !ignore && (setError(err.message), setRows([])));
    return () => { ignore = true; };
  }, [debounced, status, page, reload]);

  // Rules for the buttons (the server checks them again)
  const isMe = (u) => u.id === admin.id;
  const locked = (u) => u.is_super && !admin.is_super; // only a Super Admin can touch these

  // Short text for the Access column
  const accessText = (u) => {
    if (u.is_super) return 'Super Admin';
    const pages = Object.entries(u.permissions || {}).filter(([, p]) => p.view).map(([k]) => menuLabel(k));
    return pages.length ? pages.join(', ') : admin.is_super ? 'No pages' : '-';
  };

  const toggleStatus = async (u) => {
    const next = u.status === 'active' ? 'inactive' : 'active';
    try {
      await api('admin/user_status.php', { method: 'POST', body: { id: u.id, status: next } });
      toast(next === 'active' ? `${u.name} is now active` : `${u.name} is now inactive`);
      setReload((n) => n + 1);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const hasFilters = search || status;

  return (
    <>
      <PageHead title="Users" subtitle="People who can log in to this admin panel.">
        {can('users', 'add') && (
          <button ref={addBtnRef} type="button" className="adm-btn primary" onClick={() => setForm({ user: null })}>
            <Icon name="plus" size={18} /> Add user
          </button>
        )}
      </PageHead>

      <section className="panel flush" aria-label="Users list" aria-busy={rows === null}>
        <form className="filters in-panel" onSubmit={(e) => e.preventDefault()} role="search" aria-label="Filter users">
        <div className="search filter-search">
          <Icon name="search" size={18} />
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, username, email, mobile..." aria-label="Search users" />
        </div>
        <label className="filter">
          <span>Status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
        {hasFilters && <button type="button" className="adm-btn ghost small" onClick={() => { setSearch(''); setStatus(''); }}>Clear</button>}
      </form>
        {error && <p className="form-alert" role="alert">{error}</p>}
        {rows === null ? (
          <div className="loading-block"><span className="spinner dark" /> Loading users...</div>
        ) : rows.length === 0 ? (
          <div className="empty">
            <Icon name="users" size={30} />
            <p>{hasFilters ? 'No users match your search.' : 'No users yet.'}</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="table rt wide">
              <thead>
                <tr><th>User</th><th>Email</th><th>Mobile</th><th>Page access</th><th>Status</th><th className="col-actions">Actions</th></tr>
              </thead>
              <tbody>
                {rows.map((u) => (
                  <tr key={u.id}>
                    <td data-label="User">
                      <div className="user-cell">
                        <Avatar name={u.name} />
                        <div>
                          <span className="cell-main">{u.name}{isMe(u) && <span className="you">You</span>}</span>
                          <span className="cell-sub">@{u.username}</span>
                        </div>
                      </div>
                    </td>
                    <td data-label="Email" className="nowrap">{u.email}</td>
                    <td data-label="Mobile">{u.mobile || '-'}</td>
                    <td data-label="Page access">{u.is_super ? <span className="you">Super Admin</span> : accessText(u)}</td>
                    <td data-label="Status"><StatusBadge status={u.status} /></td>
                    <td data-label="Actions" className="col-actions">
                      <div className="row-actions">
                        {can('users', 'edit') && (
                          <button type="button" className="icon-btn" onClick={() => setForm({ user: u })} disabled={locked(u)} aria-label={`Edit ${u.name}`} title="Edit">
                            <Icon name="edit" size={18} />
                          </button>
                        )}
                        {can('users', 'edit') && (
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => toggleStatus(u)}
                            disabled={isMe(u) || locked(u)}
                            aria-label={u.status === 'active' ? `Deactivate ${u.name}` : `Activate ${u.name}`}
                            title={isMe(u) ? 'You cannot change your own status' : u.status === 'active' ? 'Deactivate' : 'Activate'}
                          >
                            <Icon name="power" size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {rows && rows.length > 0 && <Pagination page={page} pages={meta.pages} total={meta.total} perPage={PER_PAGE} onChange={setPage} />}
      </section>

      <AnimatePresence>
        {form && (
          <UserForm
            user={form.user}
            menus={menus}
            me={admin}
            returnFocusRef={form.user ? undefined : addBtnRef}
            onClose={() => setForm(null)}
            onSaved={(wasMe) => {
              setForm(null);
              setReload((n) => n + 1);
              toast(form.user ? 'User updated' : 'User added');
              if (wasMe) refresh().catch(() => {}); // my own name may have changed
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
}

// ---------- Add / edit form ----------
const ACTIONS = ['view', 'add', 'edit', 'delete'];

// Small text under a field while its availability is checked
const availHint = (state, label) =>
  state === 'checking' ? <span className="avail">Checking availability...</span>
  : state === 'ok' ? <span className="avail ok">{label} is available</span>
  : undefined;

// Same rules as the server
const USERNAME_RE = /^[A-Za-z0-9._-]{3,30}$/;
const isEmail = (x) => /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(x) && !x.includes('..');
const isMobile = (x) => /^\+?[0-9 ()-]+$/.test(x) && x.replace(/\D/g, '').length >= 10 && x.replace(/\D/g, '').length <= 15;

// Asks the server (after a short pause) if a username / email is still free.
// Returns null | 'checking' | 'ok' | 'taken'
function useAvailability(field, raw, isValid, original, userId) {
  const value = raw.trim();
  const settled = useDebounce(value, 450);
  const [result, setResult] = useState(null); // { value, free }
  const same = original && value.toLowerCase() === original.toLowerCase(); // unchanged while editing

  useEffect(() => {
    if (!settled || !isValid(settled) || (original && settled.toLowerCase() === original.toLowerCase())) return;
    let ignore = false;
    api(`admin/user_check.php?${toQuery({ field, value: settled, id: userId || '' })}`)
      .then((res) => !ignore && setResult({ value: settled, free: res.data.available }))
      .catch(() => {});
    return () => { ignore = true; };
  }, [settled]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!value || !isValid(value) || same) return null;
  if (result && result.value === value) return result.free ? 'ok' : 'taken';
  return 'checking';
}

function UserForm({ user, menus, me, onClose, onSaved, returnFocusRef }) {
  const isEdit = !!user;
  const editingSelf = isEdit && user.id === me.id;
  // Only a Super Admin sets page access, and never for another Super Admin
  const showAccess = me.is_super && !user?.is_super;
  // Ticked boxes. A new user starts with the Dashboard only.
  const [perms, setPerms] = useState(() => user?.permissions && Object.keys(user.permissions).length ? user.permissions : { dashboard: { view: true } });
  const [v, setV] = useState({
    name: user?.name || '',
    username: user?.username || '',
    email: user?.email || '',
    mobile: user?.mobile || '',
    status: user?.status || 'active',
    password: '',
    confirm_password: '',
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const userAvail = useAvailability('username', v.username, (x) => USERNAME_RE.test(x), user?.username, user?.id);
  const emailAvail = useAvailability('email', v.email, isEmail, user?.email, user?.id);


  const set = (e) => {
    setV((s) => ({ ...s, [e.target.name]: e.target.value }));
    setErrors((s) => ({ ...s, [e.target.name]: '' }));
  };

  // Ticking rules: Add / Edit / Delete need View; removing View clears the rest
  const togglePerm = (key, action) => {
    setPerms((s) => {
      const row = { ...(s[key] || {}) };
      row[action] = !row[action];
      if (action === 'view' && !row.view) ACTIONS.forEach((a) => (row[a] = false));
      if (action !== 'view' && row[action]) row.view = true;
      return { ...s, [key]: row };
    });
  };

  // Same rules as the server
  const validate = () => {
    const e = {};
    const name = v.name.trim();
    if (!name) e.name = 'Enter the full name';
    else if (name.length < 2 || name.length > 100) e.name = 'Name must be 2 to 100 characters';

    if (!v.username.trim()) e.username = 'Enter a username';
    else if (!USERNAME_RE.test(v.username.trim())) e.username = 'Use 3 to 30 letters, numbers, dots, dashes or underscores';
    else if (userAvail === 'taken') e.username = 'This username is already taken';

    if (!v.email.trim()) e.email = 'Enter an email address';
    else if (!isEmail(v.email.trim())) e.email = 'Enter a valid email address';
    else if (emailAvail === 'taken') e.email = 'This email is already in use';

    if (v.mobile.trim() && !isMobile(v.mobile.trim())) e.mobile = 'Enter a valid mobile number (10 to 15 digits)';
    if (!v.status) e.status = 'Select a status';

    // Password: required for a new user, blank on edit keeps the old one
    if (!isEdit || v.password || v.confirm_password) {
      if (!v.password) e.password = 'Enter a password';
      else if (v.password.length < 8) e.password = 'Password must be at least 8 characters';
      else if (v.password.length > 72) e.password = 'Password must be 72 characters or less';
      if (!v.confirm_password) e.confirm_password = 'Confirm the password';
      else if (v.password !== v.confirm_password) e.confirm_password = 'Passwords do not match';
    }
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setFormError('');
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) {
      // Move to the first field with a problem
      setTimeout(() => ev.target.querySelector('[aria-invalid="true"]')?.focus(), 0);
      return;
    }

    const data = new FormData();
    if (isEdit) data.append('id', user.id);
    Object.entries(v).forEach(([k, val]) => data.append(k, typeof val === 'string' ? val.trim() : val));
    // Passwords are sent exactly as typed
    data.set('password', v.password);
    data.set('confirm_password', v.confirm_password);
    if (showAccess) data.append('permissions', JSON.stringify(perms));

    setBusy(true);
    try {
      await api('admin/user_save.php', { method: 'POST', body: data });
      onSaved(editingSelf);
    } catch (err) {
      if (err.errors) {
        setErrors(err.errors);
        setTimeout(() => document.querySelector('.adm-modal [aria-invalid="true"]')?.focus(), 0);
      } else {
        setFormError(err.message);
      }
      setBusy(false);
    }
  };

  return (
    <Modal title={isEdit ? 'Edit user' : 'Add user'} onClose={onClose} busy={busy} returnFocusRef={returnFocusRef} wide locked accent>
      <form className="adm-form" onSubmit={submit} noValidate>
        {formError && <p className="form-alert" role="alert">{formError}</p>}

        <div className="form-grid">
          <FormField label="Full name" name="name" value={v.name} onChange={set} error={errors.name} required autoComplete="off" maxLength={100} data-autofocus />
          <FormField label="Username" name="username" value={v.username} onChange={set} error={errors.username || (userAvail === 'taken' ? 'This username is already taken' : '')} hint={availHint(userAvail, 'Username')} required autoComplete="off" maxLength={30} />
          <FormField label="Email" name="email" type="email" value={v.email} onChange={set} error={errors.email || (emailAvail === 'taken' ? 'This email is already in use' : '')} hint={availHint(emailAvail, 'Email')} required autoComplete="off" maxLength={150} />
          <FormField label="Mobile number" name="mobile" type="tel" inputMode="tel" value={v.mobile} onChange={set} error={errors.mobile} autoComplete="off" maxLength={20} hint="10 to 15 digits, e.g. +91 98765 43210" />
          <FormField label="Password" name="password" type="password" value={v.password} onChange={set} error={errors.password} required={!isEdit} autoComplete="new-password" hint={isEdit ? 'Leave blank to keep the current password' : '8 to 72 characters'} />
          <FormField label="Confirm password" name="confirm_password" type="password" value={v.confirm_password} onChange={set} error={errors.confirm_password} required={!isEdit} autoComplete="new-password" />
          <FormField label="Status" name="status" as="select" value={v.status} onChange={set} error={errors.status} required disabled={editingSelf} hint={editingSelf ? 'You cannot deactivate your own account' : undefined}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </FormField>
        </div>

        {/* Page access: what this person can open and do */}
        {showAccess && (
          <fieldset className="access">
            <legend>Page access</legend>
            <p className="f-hint">Tick what this person can do on each page. Pages left empty are hidden from them.</p>
            {errors.permissions && <p className="field-error" role="alert">{errors.permissions}</p>}
            <div className="table-scroll">
              <table className="table matrix">
                <thead>
                  <tr>
                    <th scope="col">Page</th>
                    <th scope="col" className="center">View</th>
                    <th scope="col" className="center">Add</th>
                    <th scope="col" className="center">Edit</th>
                    <th scope="col" className="center">Delete</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(menus).map(([key, actions]) => (
                    <tr key={key}>
                      <th scope="row">{menuLabel(key)}</th>
                      {ACTIONS.map((a) => (
                        <td key={a} className="center">
                          {actions.includes(a) ? (
                            <input type="checkbox" checked={!!perms[key]?.[a]} onChange={() => togglePerm(key, a)} aria-label={`${a} ${menuLabel(key)}`} />
                          ) : (
                            <span className="na" aria-label="Not available">–</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </fieldset>
        )}
        {user?.is_super && <p className="notice"><Icon name="lock" size={16} /> Super Admin always has full access.</p>}

        <div className="adm-actions">
          <button type="button" className="adm-btn ghost" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" className="adm-btn primary" disabled={busy}>
            {busy ? <span className="spinner" aria-label="Saving" /> : isEdit ? 'Save changes' : 'Add user'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
