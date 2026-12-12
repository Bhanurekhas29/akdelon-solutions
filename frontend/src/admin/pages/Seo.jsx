// Access Control > SEO Settings: title, description and more for each website page.
// Title and meta description are required; the rest is optional.
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../../utils/api';
import { useAuth } from '../AuthContext';
import FormField from '../components/FormField';
import ImageField from '../components/ImageField';
import PageHead from '../components/PageHead';
import { useToast } from '../components/Toast';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_MB = 2;
const LIMITS = { title: 70, meta_description: 200 };
const TEXT_FIELDS = ['title', 'meta_description', 'primary_keywords', 'secondary_keywords', 'canonical_url', 'robots', 'og_title', 'og_description'];

// Small "12 / 70" counter under a field
const Count = ({ value, max }) => (
  <span className={`f-count ${value.length > max ? 'over' : ''}`}>{value.length} / {max}</span>
);

export default function Seo() {
  const { can } = useAuth();
  const toast = useToast();
  const canEdit = can('seo', 'edit');

  const [saved, setSaved] = useState(null); // pages from the server
  const [pages, setPages] = useState({}); // editable values
  const [files, setFiles] = useState({}); // { page: File }
  const [removed, setRemoved] = useState({}); // { page: true }
  const [errors, setErrors] = useState({}); // "page.field" => message
  const [active, setActive] = useState('');
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);

  const fill = (seo) => {
    setSaved(seo);
    setPages(Object.fromEntries(Object.entries(seo).map(([k, p]) => [k, Object.fromEntries(TEXT_FIELDS.map((f) => [f, p[f] || '']))])));
    setFiles({});
    setRemoved({});
    setActive((a) => a || Object.keys(seo)[0]);
  };

  useEffect(() => {
    api('admin/seo.php').then((res) => fill(res.data.seo)).catch((err) => setLoadError(err.message));
  }, []);

  const set = (page) => (e) => {
    const { name, value } = e.target;
    setPages((s) => ({ ...s, [page]: { ...s[page], [name]: value } }));
    setErrors((s) => ({ ...s, [`${page}.${name}`]: '' }));
  };

  const pickImage = (page, file) => {
    let msg = '';
    if (!IMAGE_TYPES.includes(file.type)) msg = 'Only JPG, PNG, WEBP or GIF images are allowed';
    else if (file.size > MAX_MB * 1024 * 1024) msg = `Image must be ${MAX_MB} MB or smaller`;
    setErrors((s) => ({ ...s, [`${page}.og_image`]: msg }));
    if (msg) return;
    setFiles((s) => ({ ...s, [page]: file }));
    setRemoved((s) => ({ ...s, [page]: false }));
  };

  const dropImage = (page) => {
    setFiles((s) => ({ ...s, [page]: null }));
    setRemoved((s) => ({ ...s, [page]: true }));
    setErrors((s) => ({ ...s, [`${page}.og_image`]: '' }));
  };

  // Same rules as the server
  const validate = () => {
    const e = {};
    Object.entries(pages).forEach(([k, p]) => {
      const t = p.title.trim();
      const d = p.meta_description.trim();
      if (!t) e[`${k}.title`] = 'Enter the page title';
      else if (t.length > LIMITS.title) e[`${k}.title`] = `Title must be ${LIMITS.title} characters or less`;
      if (!d) e[`${k}.meta_description`] = 'Enter the meta description';
      else if (d.length > LIMITS.meta_description) e[`${k}.meta_description`] = `Meta description must be ${LIMITS.meta_description} characters or less`;
      if (p.primary_keywords.length > 255) e[`${k}.primary_keywords`] = 'Keep this to 255 characters or less';
      if (p.secondary_keywords.length > 500) e[`${k}.secondary_keywords`] = 'Keep this to 500 characters or less';
      if (p.og_title.length > 100) e[`${k}.og_title`] = 'Keep this to 100 characters or less';
      if (p.og_description.length > 200) e[`${k}.og_description`] = 'Keep this to 200 characters or less';
      const u = p.canonical_url.trim();
      if (u && !/^https?:\/\/[^\s/$.?#][^\s]*$/i.test(u)) e[`${k}.canonical_url`] = 'Enter a valid link starting with http:// or https://';
      else if (u.length > 255) e[`${k}.canonical_url`] = 'Link must be 255 characters or less';
    });
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const found = { ...validate(), ...Object.fromEntries(Object.entries(errors).filter(([k, m]) => m && k.endsWith('.og_image'))) };
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      setActive(first.split('.')[0]); // jump to the tab with the first problem
      setTimeout(() => document.querySelector('.seo-form [aria-invalid="true"], .seo-form .field-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 50);
      return;
    }

    const data = new FormData();
    data.append('pages', JSON.stringify(pages));
    Object.entries(files).forEach(([k, f]) => f && data.append(`og_image_${k}`, f));
    Object.entries(removed).forEach(([k, r]) => r && !files[k] && data.append(`remove_og_image_${k}`, '1'));

    setBusy(true);
    try {
      const res = await api('admin/seo.php', { method: 'POST', body: data });
      fill(res.data.seo);
      toast('SEO settings saved');
    } catch (err) {
      if (err.errors) {
        setErrors(err.errors);
        setActive(Object.keys(err.errors)[0].split('.')[0]);
      } else toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const hasError = (page) => Object.entries(errors).some(([k, m]) => m && k.startsWith(`${page}.`));

  return (
    <>
      <PageHead title="SEO Settings" subtitle="How each page appears in Google and when shared. Title and description are required." />

      {loadError && <p className="form-alert" role="alert">{loadError}</p>}
      {!saved && !loadError && <div className="loading-block"><span className="spinner dark" /> Loading...</div>}

      {saved && (
        <motion.form className="seo-form" onSubmit={submit} noValidate initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <div className="tabs" role="tablist" aria-label="Website pages">
            {Object.entries(saved).map(([key, p]) => (
              <button key={key} type="button" role="tab" id={`tab-${key}`} aria-selected={active === key} aria-controls={`panel-${key}`}
                className={`tab ${active === key ? 'on' : ''}`} onClick={() => setActive(key)}>
                {p.label}
                {hasError(key) && <span className="tab-dot" aria-label="has errors" />}
              </button>
            ))}
          </div>

          {Object.entries(saved).map(([key, p]) => {
            const v = pages[key];
            const err = (f) => errors[`${key}.${f}`];
            return (
              <fieldset key={key} className="panel seo-panel" role="tabpanel" id={`panel-${key}`} aria-labelledby={`tab-${key}`} hidden={active !== key} disabled={!canEdit || busy}>
                <h2 className="panel-title">{p.label} page</h2>

                <div className="seo-block">
                  <FormField label="Page title" name="title" value={v.title} onChange={set(key)} error={err('title')} required autoComplete="off"
                    hint="Shown as the blue link in Google. About 50 to 60 characters works best." />
                  <Count value={v.title} max={LIMITS.title} />
                  <FormField label="Meta description" name="meta_description" as="textarea" rows={3} value={v.meta_description} onChange={set(key)} error={err('meta_description')} required
                    hint="The short text under the link in Google. About 150 to 160 characters works best." />
                  <Count value={v.meta_description} max={LIMITS.meta_description} />
                </div>

                <h3 className="seo-sub">Keywords <span>(optional)</span></h3>
                <div className="seo-block two">
                  <FormField label="Primary keywords" name="primary_keywords" value={v.primary_keywords} onChange={set(key)} error={err('primary_keywords')} hint="Main words people search, separated by commas." autoComplete="off" />
                  <FormField label="Secondary keywords" name="secondary_keywords" value={v.secondary_keywords} onChange={set(key)} error={err('secondary_keywords')} hint="Related words, separated by commas." autoComplete="off" />
                </div>

                <h3 className="seo-sub">Search engine settings <span>(optional)</span></h3>
                <div className="seo-block two">
                  <FormField label="Canonical URL" name="canonical_url" type="url" value={v.canonical_url} onChange={set(key)} error={err('canonical_url')} placeholder="https://" hint="The main address of this page." autoComplete="off" />
                  <FormField label="Search engine visibility" name="robots" as="select" value={v.robots} onChange={set(key)} error={err('robots')}>
                    <option value="index,follow">Show in search results (recommended)</option>
                    <option value="noindex,follow">Hide this page from search results</option>
                    <option value="noindex,nofollow">Hide the page and ignore its links</option>
                  </FormField>
                </div>

                <h3 className="seo-sub">Social sharing <span>(optional)</span></h3>
                <p className="f-hint">Used when the page is shared on WhatsApp, Facebook, LinkedIn and similar. Left empty, the page title and description are used.</p>
                <div className="seo-block two">
                  <FormField label="Share title" name="og_title" value={v.og_title} onChange={set(key)} error={err('og_title')} autoComplete="off" />
                  <FormField label="Share description" name="og_description" value={v.og_description} onChange={set(key)} error={err('og_description')} autoComplete="off" />
                </div>
                <div className="seo-image">
                  <ImageField label="Share image" hint="Best size 1200 x 630. JPG, PNG, WEBP or GIF, up to 2 MB."
                    current={p.og_image} file={files[key]} removed={removed[key]}
                    onPick={(f) => pickImage(key, f)} onRemove={() => dropImage(key)} error={err('og_image')} />
                </div>
              </fieldset>
            );
          })}

          {canEdit && (
            <div className="form-footer">
              <button type="submit" className="adm-btn primary" disabled={busy}>
                {busy ? <span className="spinner" aria-label="Saving" /> : 'Save changes'}
              </button>
            </div>
          )}
        </motion.form>
      )}
    </>
  );
}
