// Services page > Service details: each service has a picture and a list of process steps.
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../../../utils/api';
import { useAuth } from '../../AuthContext';
import FormField from '../../components/FormField';
import { useToast } from '../../components/Toast';
import Icon from '../../layout/topbar/icons';
import { ICONS } from '../../config/icons';
import IconUpload from '../../components/IconUpload';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_MB = 3;
const MAX_SERVICES = 8;
const MAX_STEPS = 12;
let nextKey = 1; // keeps each item's picture with it when items are moved
const iconOptions = Object.entries(ICONS).map(([k, l]) => <option key={k} value={k}>{l}</option>);

const withKeys = (details) => ({
  show: details.show,
  services: details.services.map((s) => ({
    ...s, key: nextKey++, file: null, preview: s.image || '',
    steps: s.steps.map((t) => ({ ...t, key: nextKey++, file: null, preview: t.image || '' })),
  })),
});

export default function ServicesDetailsForm({ onSaved }) {
  const { can } = useAuth();
  const toast = useToast();
  const canEdit = can('services', 'edit');

  const [v, setV] = useState(null);
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileInputs = useRef({});

  useEffect(() => {
    api('admin/services_page.php').then((res) => setV(withKeys(res.data.details))).catch((err) => setLoadError(err.message));
  }, []);

  const clear = (k) => setErrors((s) => ({ ...s, [k]: '' }));
  const setService = (si, field, value) => {
    setV((s) => ({ ...s, services: s.services.map((x, n) => (n === si ? { ...x, [field]: value } : x)) }));
    clear(`services.${si}.${field}`);
  };
  const setStep = (si, ti, field, value) => {
    setV((s) => ({ ...s, services: s.services.map((x, n) => (n !== si ? x : { ...x, steps: x.steps.map((t, m) => (m === ti ? { ...t, [field]: value } : t)) })) }));
    clear(`services.${si}.steps.${ti}.${field}`);
  };
  const swap = (arr, i, d) => { const a = [...arr]; [a[i], a[i + d]] = [a[i + d], a[i]]; return a; };
  const moveService = (si, d) => { setErrors({}); setV((s) => ({ ...s, services: swap(s.services, si, d) })); };
  const moveStep = (si, ti, d) => { setErrors({}); setV((s) => ({ ...s, services: s.services.map((x, n) => (n === si ? { ...x, steps: swap(x.steps, ti, d) } : x)) })); };

  // Picks a picture for a service (ti = null) or one of its steps
  const pickImage = (si, ti, f) => {
    const key = `services.${si}.${ti === null ? '' : `steps.${ti}.`}image`;
    let msg = '';
    if (!IMAGE_TYPES.includes(f.type)) msg = 'Only JPG, PNG, WEBP or GIF images are allowed';
    else if (f.size > MAX_MB * 1024 * 1024) msg = `Image must be ${MAX_MB} MB or smaller`;
    setErrors((s) => ({ ...s, [key]: msg }));
    if (msg) return;
    const patch = { file: f, preview: URL.createObjectURL(f) };
    if (ti === null) setV((s) => ({ ...s, services: s.services.map((x, n) => (n === si ? { ...x, ...patch } : x)) }));
    else setV((s) => ({ ...s, services: s.services.map((x, n) => (n !== si ? x : { ...x, steps: x.steps.map((t, m) => (m === ti ? { ...t, ...patch } : t)) })) }));
  };
  const removeImage = (si, ti) => {
    const patch = { file: null, preview: '', image: '' };
    if (ti === null) setV((s) => ({ ...s, services: s.services.map((x, n) => (n === si ? { ...x, ...patch } : x)) }));
    else setV((s) => ({ ...s, services: s.services.map((x, n) => (n !== si ? x : { ...x, steps: x.steps.map((t, m) => (m === ti ? { ...t, ...patch } : t)) })) }));
  };

  // Same rules as the server
  const validate = () => {
    const e = {};
    v.services.forEach((s, si) => {
      if (!s.title.trim()) e[`services.${si}.title`] = 'Enter the service name';
      else if (s.title.length > 80) e[`services.${si}.title`] = 'Keep this to 80 characters or less';
      if (s.tag.length > 40) e[`services.${si}.tag`] = 'Keep this to 40 characters or less';
      if (!s.description.trim()) e[`services.${si}.description`] = 'Enter the description';
      else if (s.description.length > 600) e[`services.${si}.description`] = 'Keep this to 600 characters or less';
      if (s.steps_title.length > 60) e[`services.${si}.steps_title`] = 'Keep this to 60 characters or less';
      s.steps.forEach((t, ti) => {
        if (!t.title.trim()) e[`services.${si}.steps.${ti}.title`] = 'Enter the step name';
        else if (t.title.length > 60) e[`services.${si}.steps.${ti}.title`] = 'Keep this to 60 characters or less';
        if (!t.description.trim()) e[`services.${si}.steps.${ti}.description`] = 'Enter the description';
        else if (t.description.length > 250) e[`services.${si}.steps.${ti}.description`] = 'Keep this to 250 characters or less';
      });
    });
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!v.services.length || v.services.some((s) => !s.steps.length)) { toast('Each service needs at least one step', 'error'); return; }
    const imageErrors = Object.fromEntries(Object.entries(errors).filter(([k, m]) => m && k.endsWith('.image')));
    const found = { ...validate(), ...imageErrors };
    setErrors(found);
    if (Object.keys(found).length) {
      setTimeout(() => document.querySelector('.details-form .field-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 0);
      return;
    }
    const data = new FormData();
    data.append('data', JSON.stringify({
      show: v.show,
      services: v.services.map((s) => ({
        icon: s.icon, icon_image: s.iconRemoved ? '' : s.icon_image || '', tag: s.tag, title: s.title, description: s.description, steps_title: s.steps_title, image: s.image || '',
        steps: s.steps.map((t) => ({ icon: t.icon, icon_image: t.iconRemoved ? '' : t.icon_image || '', title: t.title, description: t.description, image: t.image || '' })),
      })),
    }));
    v.services.forEach((s, si) => {
      if (s.file) data.append(`service_image_${si}`, s.file);
      if (s.iconFile) data.append(`service_icon_${si}`, s.iconFile);
      s.steps.forEach((t, ti) => t.file && data.append(`step_image_${si}_${ti}`, t.file));
      s.steps.forEach((t, ti) => t.iconFile && data.append(`step_icon_${si}_${ti}`, t.iconFile));
    });

    setBusy(true);
    try {
      const res = await api('admin/services_details.php', { method: 'POST', body: data });
      setV(withKeys(res.data.details));
      toast('Service Details saved');
      onSaved?.();
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      else toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  if (loadError) return <p className="form-alert" role="alert">{loadError}</p>;
  if (!v) return <div className="loading-block"><span className="spinner dark" /> Loading...</div>;

  const addService = () => setV((x) => ({ ...x, services: [...x.services, { icon: 'briefcase', tag: '', title: '', description: '', image: null, file: null, preview: '', steps_title: 'Our Process', key: nextKey++, steps: [{ icon: 'search', title: '', description: '', image: null, file: null, preview: '', key: nextKey++ }] }] }));
  const addButton = canEdit && v.services.length < MAX_SERVICES && (
    <button type="button" className="adm-btn orange" style={{ justifySelf: 'start' }} onClick={addService}><Icon name="plus" size={16} /> Add service</button>
  );

  const arrows = (i, count, move, remove, name, canRemove) => (
    <div className="menu-btns" style={{ marginTop: 0 }}>
      <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${name} up`} title="Move up"><span aria-hidden="true">↑</span></button>
      <button type="button" className="icon-btn" onClick={() => move(i, 1)} disabled={i === count - 1} aria-label={`Move ${name} down`} title="Move down"><span aria-hidden="true">↓</span></button>
      <button type="button" className="icon-btn danger" onClick={() => remove(i)} disabled={!canRemove} aria-label={`Remove ${name}`} title="Remove"><Icon name="trash" size={18} /></button>
    </div>
  );

  const picture = (item, inputId, si, ti, label) => (
    <div className="card-edit-pic">
      <div className="img-box">{item.preview ? <img src={item.preview} alt="" /> : <span className="img-empty"><Icon name="image" size={26} /> No image</span>}</div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="adm-btn ghost small" onClick={() => fileInputs.current[inputId]?.click()}><Icon name="camera" size={16} /> {item.preview ? 'Change' : 'Upload'}</button>
        {item.preview && <button type="button" className="adm-btn ghost small" onClick={() => removeImage(si, ti)}>Remove</button>}
      </div>
      <input ref={(el) => { fileInputs.current[inputId] = el; }} type="file" accept={IMAGE_TYPES.join(',')} hidden aria-label={label} onChange={(e) => { if (e.target.files[0]) pickImage(si, ti, e.target.files[0]); e.target.value = ''; }} />
      {errors[`services.${si}.${ti === null ? '' : `steps.${ti}.`}image`]
        ? <p className="field-error" role="alert">{errors[`services.${si}.${ti === null ? '' : `steps.${ti}.`}image`]}</p>
        : <p className="f-hint">Up to {MAX_MB} MB.</p>}
    </div>
  );

  return (
    <motion.form className="details-form header-form" onSubmit={submit} noValidate initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <fieldset className="panel" disabled={!canEdit || busy}>
        <h2 className="panel-title">Service Details</h2>
        <label className="check-row">
          <input type="checkbox" checked={v.show} onChange={(e) => setV((s) => ({ ...s, show: e.target.checked }))} />
          <span>Show this section on the website</span>
        </label>
        <p className="f-hint" style={{ margin: 0 }}>Services (1 to {MAX_SERVICES}). The numbers (Service 01, "1." in the heading, Step 1...) are added automatically.</p>
      </fieldset>

      {addButton}

      {v.services.map((s, si) => (
        <fieldset className="panel" key={s.key} disabled={!canEdit || busy}>
          <div className="card-edit-head service-head">
            <span className="menu-no">{si + 1}</span>
            <h3 className="panel-title" style={{ margin: 0 }}>Service {si + 1}{s.tag.trim() && ` · ${s.tag.trim()}`}</h3>
            <div style={{ marginLeft: 'auto' }}>{arrows(si, v.services.length, moveService, (i) => { setErrors({}); setV((x) => ({ ...x, services: x.services.filter((_, n) => n !== i) })); }, s.title || 'service', v.services.length > 1)}</div>
          </div>

          <div className="card-edit-body">
            {picture(s, `s${s.key}`, si, null, `Picture for ${s.title || 'service'}`)}
            <div className="card-edit-fields">
              <div className="email-grid">
                <FormField label="Icon" name={`si${s.key}`} as="select" value={s.icon} onChange={(e) => setService(si, 'icon', e.target.value)}>{iconOptions}</FormField>
                <FormField label="Small tag" name={`sg${s.key}`} value={s.tag} onChange={(e) => setService(si, 'tag', e.target.value)} error={errors[`services.${si}.tag`]} maxLength={40} autoComplete="off" hint={`Shows as SERVICE 0${si + 1} · TAG`} />
              </div>
              <IconUpload saved={s.icon_image} file={s.iconFile} removed={s.iconRemoved} error={errors[`services.${si}.icon_image`]}
                onPick={(f) => { setService(si, 'iconFile', f); setService(si, 'iconRemoved', false); }} onRemove={() => { setService(si, 'iconFile', null); setService(si, 'iconRemoved', true); }} />
              <FormField label="Service name" name={`sn${s.key}`} value={s.title} onChange={(e) => setService(si, 'title', e.target.value)} error={errors[`services.${si}.title`]} required maxLength={80} autoComplete="off" />
            </div>
          </div>
          <FormField label="Description" name={`sd${s.key}`} as="textarea" rows={4} value={s.description} onChange={(e) => setService(si, 'description', e.target.value)} error={errors[`services.${si}.description`]} required maxLength={600} hint={`${s.description.length} / 600`} />
          <FormField label="Process heading" name={`sp${s.key}`} value={s.steps_title} onChange={(e) => setService(si, 'steps_title', e.target.value)} error={errors[`services.${si}.steps_title`]} maxLength={60} autoComplete="off" hint="Optional, e.g. Our Process. The number of steps is shown next to it." />

          <h3 className="seo-sub">Steps <span>(1 to {MAX_STEPS}. Point at a card on the website to read its description.)</span></h3>
          {s.steps.map((t, ti) => (
            <div className="card-edit" key={t.key}>
              <div className="card-edit-head">
                <span className="menu-no">{ti + 1}</span>
                <strong>{t.title || 'New step'}</strong>
                <div style={{ marginLeft: 'auto' }}>{arrows(ti, s.steps.length, (i, d) => moveStep(si, i, d), (i) => { setErrors({}); setV((x) => ({ ...x, services: x.services.map((y, n) => (n === si ? { ...y, steps: y.steps.filter((_, m) => m !== i) } : y)) })); }, t.title || 'step', s.steps.length > 1)}</div>
              </div>
              <div className="card-edit-body">
                {picture(t, `t${t.key}`, si, ti, `Background picture for ${t.title || 'step'}`)}
                <div className="card-edit-fields">
                  <div className="email-grid">
                    <FormField label="Icon" name={`ti${t.key}`} as="select" value={t.icon} onChange={(e) => setStep(si, ti, 'icon', e.target.value)}>{iconOptions}</FormField>
                    <FormField label="Step name" name={`tn${t.key}`} value={t.title} onChange={(e) => setStep(si, ti, 'title', e.target.value)} error={errors[`services.${si}.steps.${ti}.title`]} required maxLength={60} autoComplete="off" />
                  </div>
                  <IconUpload saved={t.icon_image} file={t.iconFile} removed={t.iconRemoved} error={errors[`services.${si}.steps.${ti}.icon_image`]}
                    onPick={(f) => { setStep(si, ti, 'iconFile', f); setStep(si, ti, 'iconRemoved', false); }} onRemove={() => { setStep(si, ti, 'iconFile', null); setStep(si, ti, 'iconRemoved', true); }} />
                  <FormField label="Description (shown when pointed at)" name={`tx${t.key}`} as="textarea" rows={3} value={t.description} onChange={(e) => setStep(si, ti, 'description', e.target.value)} error={errors[`services.${si}.steps.${ti}.description`]} required maxLength={250} hint={`${t.description.length} / 250`} />
                </div>
              </div>
            </div>
          ))}
          {s.steps.length < MAX_STEPS && (
            <button type="button" className="adm-btn ghost small" style={{ justifySelf: 'start' }} onClick={() => setV((x) => ({ ...x, services: x.services.map((y, n) => (n === si ? { ...y, steps: [...y.steps, { icon: 'briefcase', title: '', description: '', image: null, file: null, preview: '', key: nextKey++ }] } : y)) }))}><Icon name="plus" size={16} /> Add step</button>
          )}
        </fieldset>
      ))}

      {addButton}

      {canEdit && (
        <div className="form-footer">
          <button type="submit" className="adm-btn primary" disabled={busy}>
            {busy ? <span className="spinner" aria-label="Saving" /> : 'Save changes'}
          </button>
        </div>
      )}
    </motion.form>
  );
}
