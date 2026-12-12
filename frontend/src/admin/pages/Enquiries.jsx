// Enquiries: list with search, filters, pagination, details drawer, delete and Excel export.
// Filters live in the URL (?q=&status=&from=&to=&page=&open=) so links and the topbar search work.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { api, download, toQuery } from '../../utils/api';
import { formatDate, formatDateTime } from '../../utils/format';
import useDebounce from '../../hooks/useDebounce';
import { useAuth } from '../AuthContext';
import ConfirmModal from '../components/ConfirmModal';
import PageHead from '../components/PageHead';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../components/Toast';
import Icon from '../layout/topbar/icons';
import Modal from '../layout/topbar/Modal';

const PER_PAGE = 10;

export default function Enquiries() {
  const { can } = useAuth();
  const toast = useToast();
  const [params, setParams] = useSearchParams();

  // Filters come from the URL
  const q = params.get('q') || '';
  const status = params.get('status') || '';
  const from = params.get('from') || '';
  const to = params.get('to') || '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const openId = Number(params.get('open')) || 0;

  const [search, setSearch] = useState(q); // what is typed in the box
  const debounced = useDebounce(search);

  const [rows, setRows] = useState(null); // null = loading
  const [meta, setMeta] = useState({ total: 0, pages: 1 });
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const [selected, setSelected] = useState([]);
  const [confirm, setConfirm] = useState(null); // { ids }
  const [exporting, setExporting] = useState(false);
  const allRef = useRef(null);

  const rangeError = from && to && from > to ? 'The "From" date must be before the "To" date' : '';

  // Change URL values. Anything except "page" and "open" goes back to page 1.
  const update = useCallback((changes) => {
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
      if (!('page' in changes) && !('open' in changes)) next.delete('page');
      return next;
    }, { replace: !('open' in changes) });
  }, [setParams]);

  // Always the latest "update", so effects do not re-run when the URL changes
  const updateRef = useRef(update);
  updateRef.current = update;

  // Typing in the search box updates the URL after a short pause
  useEffect(() => {
    if (debounced.trim() !== q) update({ q: debounced.trim() });
  }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps

  // Topbar search (or a link) changed ?q= : show it in the box
  useEffect(() => { setSearch(q); }, [q]);

  // Load the list
  useEffect(() => {
    if (rangeError) { setRows([]); setMeta({ total: 0, pages: 1 }); return; }
    let ignore = false;
    setError('');
    api(`admin/enquiries.php?${toQuery({ q, status, from, to, page, per_page: PER_PAGE })}`)
      .then((res) => {
        if (ignore) return;
        // Last page became empty (after deleting): go back one page
        if (res.data.items.length === 0 && page > 1) { updateRef.current({ page: String(res.data.pages) }); return; }
        setRows(res.data.items);
        setMeta({ total: res.data.total, pages: res.data.pages });
        setSelected([]);
      })
      .catch((err) => !ignore && (setError(err.message), setRows([])));
    return () => { ignore = true; };
  }, [q, status, from, to, page, reload, rangeError]);

  // "Select all" box shows a dash when only some rows are ticked
  useEffect(() => {
    if (allRef.current) allRef.current.indeterminate = selected.length > 0 && selected.length < (rows?.length || 0);
  }, [selected, rows]);

  const toggleOne = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const toggleAll = () => setSelected(selected.length === rows.length ? [] : rows.map((r) => r.id));

  const hasFilters = q || status || from || to;
  const clearFilters = () => { setSearch(''); setParams({}, { replace: true }); };

  // Keep the row in the list in sync when the drawer changes the status
  const setRowStatus = (id, next) => setRows((list) => list?.map((r) => (r.id === id ? { ...r, status: next } : r)));

  const doExport = async () => {
    setExporting(true);
    try {
      await download(`admin/enquiries_export.php?${toQuery({ q, status, from, to })}`, 'enquiries.xlsx');
      toast('Excel file downloaded');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setExporting(false);
    }
  };

  const deleteIds = async (ids) => {
    await api('admin/enquiry_delete.php', { method: 'POST', body: { ids } });
    toast(ids.length > 1 ? `${ids.length} enquiries deleted` : 'Enquiry deleted');
    if (ids.includes(openId)) update({ open: '' });
    setReload((n) => n + 1);
  };

  return (
    <>
      <PageHead title="Enquiries" subtitle="Messages sent from the website contact form.">
        <button type="button" className="adm-btn primary" onClick={doExport} disabled={exporting || !meta.total}>
          <Icon name="download" size={18} /> {exporting ? 'Preparing...' : 'Export to Excel'}
        </button>
      </PageHead>

      <section className="panel flush" aria-label="Enquiries list" aria-busy={rows === null}>
      {/* Search + filters */}
      <form className="filters in-panel" onSubmit={(e) => e.preventDefault()} role="search" aria-label="Filter enquiries">
        <div className="search filter-search">
          <Icon name="search" size={18} />
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email, phone, subject..." aria-label="Search enquiries" />
        </div>
        <label className="filter">
          <span>Status</span>
          <select value={status} onChange={(e) => update({ status: e.target.value })}>
            <option value="">All</option>
            <option value="new">New</option>
            <option value="read">Read</option>
          </select>
        </label>
        <label className="filter">
          <span>From</span>
          <input type="date" value={from} max={to || undefined} onChange={(e) => update({ from: e.target.value })} />
        </label>
        <label className="filter">
          <span>To</span>
          <input type="date" value={to} min={from || undefined} onChange={(e) => update({ to: e.target.value })} />
        </label>
        {hasFilters && <button type="button" className="adm-btn ghost small" onClick={clearFilters}>Clear</button>}
      </form>
      {rangeError && <p className="field-error toolbar-err" role="alert">{rangeError}</p>}

      {/* Bulk bar */}
      <AnimatePresence>
        {selected.length > 0 && can('enquiries', 'delete') && (
          <motion.div className="bulk in-panel" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <span>{selected.length} selected</span>
            <button type="button" className="adm-btn danger small" onClick={() => setConfirm({ ids: selected })}>
              <Icon name="trash" size={16} /> Delete selected
            </button>
          </motion.div>
        )}
      </AnimatePresence>

        {error && <p className="form-alert" role="alert">{error}</p>}
        {rows === null ? (
          <div className="loading-block"><span className="spinner dark" /> Loading enquiries...</div>
        ) : rows.length === 0 ? (
          <div className="empty">
            <Icon name="mail" size={30} />
            <p>{hasFilters ? 'No enquiries match your search.' : 'No enquiries yet.'}</p>
            {hasFilters && <button type="button" className="adm-btn ghost small" onClick={clearFilters}>Clear filters</button>}
          </div>
        ) : (
          <div className="table-scroll">
            {/* On phones the table header is hidden, so "select all" lives here */}
            {can('enquiries', 'delete') && (
              <label className="select-all-m">
                <input type="checkbox" checked={selected.length === rows.length} onChange={toggleAll} /> Select all on this page
              </label>
            )}
            <table className="table rt wide enq">
              <thead>
                <tr>
                  {can('enquiries', 'delete') && (
                    <th className="col-check">
                      <input ref={allRef} type="checkbox" checked={selected.length === rows.length} onChange={toggleAll} aria-label="Select all enquiries on this page" />
                    </th>
                  )}
                  <th>Name</th><th>Email</th><th>Phone</th><th>Subject</th><th>Message</th><th>Date</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className={`row-click ${r.status === 'new' ? 'is-new' : ''}`} onClick={() => update({ open: String(r.id) })}>
                    {can('enquiries', 'delete') && (
                      <td className="col-check" onClick={(e) => e.stopPropagation()}>
                        <input type="checkbox" checked={selected.includes(r.id)} onChange={() => toggleOne(r.id)} aria-label={`Select enquiry from ${r.name}`} />
                      </td>
                    )}
                    <td data-label="Name">
                      <button type="button" className="cell-main link-btn" onClick={(e) => { e.stopPropagation(); update({ open: String(r.id) }); }}>{r.name}</button>
                    </td>
                    <td data-label="Email" className="nowrap">{r.email}</td>
                    <td data-label="Phone" className="nowrap">{r.phone || '-'}</td>
                    <td data-label="Subject" className="subject">{r.subject || '-'}</td>
                    <td data-label="Message" className="preview"><span className="clamp">{r.message_preview}{r.message_long ? '…' : ''}</span></td>
                    <td data-label="Date" className="nowrap">{formatDate(r.created_at)}</td>
                    <td data-label="Status"><StatusBadge status={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {rows && rows.length > 0 && (
          <Pagination page={page} pages={meta.pages} total={meta.total} perPage={PER_PAGE} onChange={(n) => update({ page: String(n) })} />
        )}
      </section>

      {/* Details drawer */}
      <AnimatePresence>
        {openId > 0 && (
          <EnquiryDrawer
            key={openId}
            id={openId}
            onClose={() => update({ open: '' })}
            onStatus={setRowStatus}
            onDelete={(id) => setConfirm({ ids: [id] })}
          />
        )}
      </AnimatePresence>

      {/* Delete confirm */}
      <AnimatePresence>
        {confirm && (
          <ConfirmModal
            title={confirm.ids.length > 1 ? 'Delete enquiries?' : 'Delete enquiry?'}
            text={confirm.ids.length > 1 ? `${confirm.ids.length} enquiries will be deleted. This cannot be undone.` : 'This enquiry will be deleted. This cannot be undone.'}
            confirmLabel="Delete"
            danger
            onConfirm={() => deleteIds(confirm.ids)}
            onClose={() => setConfirm(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

// Full message. Opening it marks the enquiry as Read.
function EnquiryDrawer({ id, onClose, onStatus, onDelete }) {
  const { can } = useAuth();
  const toast = useToast();
  const [item, setItem] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let ignore = false;
    api(`admin/enquiries.php?id=${id}`)
      .then(async (res) => {
        if (ignore) return;
        let e = res.data.enquiry;
        setItem(e);
        // Opening marks it as read
        if (e.status === 'new' && can('enquiries', 'edit')) {
          await api('admin/enquiry_status.php', { method: 'POST', body: { id, status: 'read' } });
          if (ignore) return;
          e = { ...e, status: 'read' };
          setItem(e);
          onStatus(id, 'read');
        }
      })
      .catch((err) => !ignore && setError(err.message));
    return () => { ignore = true; };
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const setStatus = async (next) => {
    setBusy(true);
    try {
      await api('admin/enquiry_status.php', { method: 'POST', body: { id, status: next } });
      setItem((e) => ({ ...e, status: next }));
      onStatus(id, next);
      toast(next === 'new' ? 'Marked as New' : 'Marked as Read');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Enquiry details" onClose={onClose} side>
      {error && <p className="form-alert" role="alert">{error}</p>}
      {!item && !error && <div className="loading-block"><span className="spinner dark" /> Loading...</div>}
      {item && (
        <div className="detail">
          <div className="detail-top">
            <h3>{item.subject || 'No subject'}</h3>
            <StatusBadge status={item.status} />
          </div>
          <dl className="detail-list">
            <div><dt>Name</dt><dd>{item.name}</dd></div>
            <div><dt>Email</dt><dd className="break">{item.email ? <a href={`mailto:${item.email}`}>{item.email}</a> : '-'}</dd></div>
            {item.company && <div><dt>Company</dt><dd>{item.company}</dd></div>}
            <div><dt>Phone</dt><dd>{item.phone ? <a href={`tel:${item.phone.replace(/[^\d+]/g, '')}`}>{item.phone}</a> : '-'}</dd></div>
            <div><dt>Received</dt><dd>{formatDateTime(item.created_at)}</dd></div>
          </dl>
          <h4 className="detail-label">Message</h4>
          <p className="detail-message">{item.message}</p>

          <div className="detail-actions">
            {can('enquiries', 'edit') && (
              <button type="button" className="adm-btn ghost" disabled={busy} onClick={() => setStatus(item.status === 'new' ? 'read' : 'new')}>
                <Icon name={item.status === 'new' ? 'mailOpen' : 'bell'} size={18} />
                {item.status === 'new' ? 'Mark as Read' : 'Mark as New'}
              </button>
            )}
            {can('enquiries', 'delete') && (
              <button type="button" className="adm-btn danger" onClick={() => onDelete(item.id)}>
                <Icon name="trash" size={18} /> Delete
              </button>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
