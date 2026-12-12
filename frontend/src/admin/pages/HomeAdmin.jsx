// Pages > Home: sections as tabs down the left. Each section has its own form and Save button.
import { useCallback, useEffect, useState } from 'react';
import { api } from '../../utils/api';
import { useAuth } from '../AuthContext';
import PageHead from '../components/PageHead';
import { useToast } from '../components/Toast';
import HeroForm from './home/HeroForm';
import ServicesForm from './home/ServicesForm';
import AdvantageForm from './home/AdvantageForm';
import EngagementForm from './home/EngagementForm';
import ContactForm from './home/ContactForm';

// Add a line here (and a form below) for every new section. Keys match backend HOME_SECTIONS.
const SECTIONS = [
  { key: 'hero', label: 'Hero banner' },
  { key: 'services', label: 'Service Portfolio' },
  { key: 'advantage', label: 'The Akdelon Advantage' },
  { key: 'engagement', label: 'Our Business Engagement Model' },
  { key: 'contact', label: 'Get in Touch' },
];
const label = (key) => SECTIONS.find((s) => s.key === key)?.label || key;

export default function HomeAdmin() {
  const { can } = useAuth();
  const toast = useToast();
  const canEdit = can('home', 'edit');

  const [active, setActive] = useState('hero');
  const [shown, setShown] = useState({}); // { hero: true, ... } saved on/off state for the dots
  const [order, setOrder] = useState(null);
  const [draft, setDraft] = useState([]); // order being edited
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api('admin/home.php').then((res) => {
      setShown({ hero: res.data.hero.show, services: res.data.services.show, advantage: res.data.advantage.show, engagement: res.data.engagement.show, contact: res.data.contact.show });
      setOrder(res.data.order);
    }).catch(() => {});
  }, []);
  useEffect(load, [load]);

  const openOrder = () => { setDraft(order); setActive('__order'); };
  const move = (i, d) => setDraft((s) => { const o = [...s]; [o[i], o[i + d]] = [o[i + d], o[i]]; return o; });

  const saveOrder = async () => {
    setBusy(true);
    try {
      const res = await api('admin/home_order.php', { method: 'POST', body: { order: draft } });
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
      <PageHead title="Home" subtitle="Pick a section on the left to edit it. Each section saves on its own." />

      <div className="side-tabs">
        <div className="side-list" role="tablist" aria-orientation="vertical" aria-label="Home page sections">
          {tabs.map((key) => (
            <button key={key} type="button" role="tab" id={`stab-${key}`} aria-selected={active === key} aria-controls={`spanel-${key}`}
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
          <div role="tabpanel" id="spanel-hero" aria-labelledby="stab-hero" hidden={active !== 'hero'}><HeroForm onSaved={load} /></div>
          <div role="tabpanel" id="spanel-services" aria-labelledby="stab-services" hidden={active !== 'services'}><ServicesForm onSaved={load} /></div>
          <div role="tabpanel" id="spanel-advantage" aria-labelledby="stab-advantage" hidden={active !== 'advantage'}><AdvantageForm onSaved={load} /></div>
          <div role="tabpanel" id="spanel-engagement" aria-labelledby="stab-engagement" hidden={active !== 'engagement'}><EngagementForm onSaved={load} /></div>
          <div role="tabpanel" id="spanel-contact" aria-labelledby="stab-contact" hidden={active !== 'contact'}><ContactForm onSaved={load} /></div>

          {active === '__order' && (
            <section className="panel">
              <h2 className="panel-title">Section order</h2>
              <p className="f-hint">This is the order the sections appear on the Home page, from top to bottom.</p>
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
