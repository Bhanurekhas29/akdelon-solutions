// Pages > Services: sections as tabs down the left. Each section has its own form and Save button.
import { useCallback, useEffect, useState } from 'react';
import { api } from '../../utils/api';
import { useAuth } from '../AuthContext';
import PageHead from '../components/PageHead';
import { useToast } from '../components/Toast';
import ServicesHeroForm from './services/ServicesHeroForm';
import ServicesDetailsForm from './services/ServicesDetailsForm';

// Add a line here (and a form below) for every new section. Keys match backend SERVICES_SECTIONS.
const SECTIONS = [
  { key: 'hero', label: 'Hero banner' },
  { key: 'details', label: 'Service Details' },
];
const label = (key) => SECTIONS.find((s) => s.key === key)?.label || key;

export default function ServicesAdmin() {
  const { can } = useAuth();
  const toast = useToast();
  const canEdit = can('services', 'edit');

  const [active, setActive] = useState('hero');
  const [shown, setShown] = useState({}); // saved on/off state for the dots
  const [order, setOrder] = useState(null);
  const [draft, setDraft] = useState([]); // order being edited
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api('admin/services_page.php').then((res) => {
      setShown({ hero: res.data.hero.show, details: res.data.details.show });
      setOrder(res.data.order);
    }).catch(() => {});
  }, []);
  useEffect(load, [load]);

  const openOrder = () => { setDraft(order); setActive('__order'); };
  const move = (i, d) => setDraft((s) => { const o = [...s]; [o[i], o[i + d]] = [o[i + d], o[i]]; return o; });

  const saveOrder = async () => {
    setBusy(true);
    try {
      const res = await api('admin/services_order.php', { method: 'POST', body: { order: draft } });
      setOrder(res.data.order);
      toast('Section order saved');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const tabs = order || SECTIONS.map((s) => s.key);

  return (
    <>
      <PageHead title="Services" subtitle="Pick a section on the left to edit it. Each section saves on its own." />
      <div className="side-tabs">
        <div className="side-list" role="tablist" aria-orientation="vertical" aria-label="Services page sections">
          {tabs.map((key) => (
            <button key={key} type="button" role="tab" id={`vtab-${key}`} aria-selected={active === key} aria-controls={`vpanel-${key}`}
              className={`side-tab ${active === key ? 'on' : ''}`} onClick={() => setActive(key)}>
              <i className={shown[key] === false ? 'dot off' : 'dot'} aria-hidden="true" />
              {label(key)}
              <span className="sr-only">{shown[key] === false ? ' (hidden on the website)' : ' (showing on the website)'}</span>
            </button>
          ))}
          {canEdit && (
            <button type="button" role="tab" aria-selected={active === '__order'} className={`side-tab order ${active === '__order' ? 'on' : ''}`} onClick={openOrder}>
              Change order
            </button>
          )}
        </div>

        <div className="side-body">
          <div role="tabpanel" id="vpanel-hero" aria-labelledby="vtab-hero" hidden={active !== 'hero'}><ServicesHeroForm onSaved={load} /></div>
          <div role="tabpanel" id="vpanel-details" aria-labelledby="vtab-details" hidden={active !== 'details'}><ServicesDetailsForm onSaved={load} /></div>

          {active === '__order' && (
            <section className="panel">
              <h2 className="panel-title">Section order</h2>
              <p className="f-hint">This is the order the sections appear on the Services page, from top to bottom.</p>
              {draft.map((key, i) => (
                <div className="menu-row order-row" key={key}>
                  <span className="menu-no">{i + 1}</span>
                  <strong>{label(key)}</strong>
                  <div className="menu-btns" style={{ marginLeft: 'auto', marginTop: 0 }}>
                    <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${label(key)} up`} title="Move up"><span aria-hidden="true">↑</span></button>
                    <button type="button" className="icon-btn" onClick={() => move(i, 1)} disabled={i === draft.length - 1} aria-label={`Move ${label(key)} down`} title="Move down"><span aria-hidden="true">↓</span></button>
                  </div>
                </div>
              ))}
              <div className="form-footer" style={{ justifyContent: 'flex-start' }}>
                <button type="button" className="adm-btn primary" onClick={saveOrder} disabled={busy}>
                  {busy ? <span className="spinner" aria-label="Saving" /> : 'Save order'}
                </button>
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
