// Pages > About Us: sections as tabs down the left. Each section has its own form and Save button.
import { useCallback, useEffect, useState } from 'react';
import { api } from '../../utils/api';
import { useAuth } from '../AuthContext';
import PageHead from '../components/PageHead';
import { useToast } from '../components/Toast';
import AboutHeroForm from './about/AboutHeroForm';
import AboutWhoForm from './about/AboutWhoForm';
import AboutVisionForm from './about/AboutVisionForm';
import AboutValuesForm from './about/AboutValuesForm';

// Add a line here (and a form below) for every new section. Keys match backend ABOUT_SECTIONS.
const SECTIONS = [
  { key: 'hero', label: 'Hero banner' },
  { key: 'who', label: 'Who We Are' },
  { key: 'vision', label: 'Vision & Mission' },
  { key: 'values', label: 'Professional Values' },
];
const label = (key) => SECTIONS.find((s) => s.key === key)?.label || key;

export default function AboutAdmin() {
  const { can } = useAuth();
  const toast = useToast();
  const canEdit = can('about', 'edit');

  const [active, setActive] = useState('hero');
  const [shown, setShown] = useState({}); // saved on/off state for the dots
  const [order, setOrder] = useState(null);
  const [draft, setDraft] = useState([]); // order being edited
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api('admin/about.php').then((res) => {
      setShown({ hero: res.data.hero.show, who: res.data.who.show, vision: res.data.vision.show, values: res.data.values.show });
      setOrder(res.data.order);
    }).catch(() => {});
  }, []);
  useEffect(load, [load]);

  const openOrder = () => { setDraft(order); setActive('__order'); };
  const move = (i, d) => setDraft((s) => { const o = [...s]; [o[i], o[i + d]] = [o[i + d], o[i]]; return o; });

  const saveOrder = async () => {
    setBusy(true);
    try {
      const res = await api('admin/about_order.php', { method: 'POST', body: { order: draft } });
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
      <PageHead title="About Us" subtitle="Pick a section on the left to edit it. Each section saves on its own." />
      <div className="side-tabs">
        <div className="side-list" role="tablist" aria-orientation="vertical" aria-label="About Us page sections">
          {tabs.map((key) => (
            <button key={key} type="button" role="tab" id={`atab-${key}`} aria-selected={active === key} aria-controls={`apanel-${key}`}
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
          <div role="tabpanel" id="apanel-hero" aria-labelledby="atab-hero" hidden={active !== 'hero'}><AboutHeroForm onSaved={load} /></div>
          <div role="tabpanel" id="apanel-who" aria-labelledby="atab-who" hidden={active !== 'who'}><AboutWhoForm onSaved={load} /></div>
          <div role="tabpanel" id="apanel-vision" aria-labelledby="atab-vision" hidden={active !== 'vision'}><AboutVisionForm onSaved={load} /></div>
          <div role="tabpanel" id="apanel-values" aria-labelledby="atab-values" hidden={active !== 'values'}><AboutValuesForm onSaved={load} /></div>

          {active === '__order' && (
            <section className="panel">
              <h2 className="panel-title">Section order</h2>
              <p className="f-hint">This is the order the sections appear on the About Us page, from top to bottom.</p>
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
