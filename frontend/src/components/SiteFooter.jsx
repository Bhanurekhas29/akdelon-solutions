// Website footer. Everything comes from Admin > Pages > Footer, Header and Brand & Credit.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import SocialIcon, { NETWORKS } from './SocialIcons';
import '../styles/site-footer.css';

const isExternal = (link) => /^https?:\/\//i.test(link);

function FooterLink({ link, children }) {
  if (isExternal(link)) return <a href={link} target="_blank" rel="noopener noreferrer">{children}</a>;
  return <Link to={link}>{children}</Link>;
}

export default function SiteFooter() {
  const [d, setD] = useState(null);

  useEffect(() => {
    api('public/footer.php').then((res) => setD(res.data.footer)).catch(() => {});
  }, []);

  if (!d) return <footer className="site-footer" aria-hidden="true" style={{ minHeight: 120 }} />;

  const phoneLink = d.phone ? `tel:${d.phone.replace(/[^\d+]/g, '')}` : '';

  return (
    <footer className="site-footer" id="footer">
      <div className="site-footer-inner">
        <div className="sf-brand">
          {d.logo && <img src={d.logo} alt={d.site_name} />}
          {d.tagline && <p className="sf-tagline">{d.tagline}</p>}
          {d.social?.length > 0 && (
            <ul className="sf-social" aria-label="Social media">
              {d.social.map((x, i) => {
                const label = NETWORKS.find((n) => n.key === x.network)?.label || x.network;
                return <li key={i}><a href={x.url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}><SocialIcon name={x.network} size={20} colored /></a></li>;
              })}
            </ul>
          )}
        </div>

        <nav className="sf-col" aria-label={d.nav_title}>
          <h2>{d.nav_title}</h2>
          <ul>{d.nav_items.map((it, i) => <li key={i}><FooterLink link={it.link}>{it.label}</FooterLink></li>)}</ul>
        </nav>

        <div className="sf-col">
          <h2>{d.services_title}</h2>
          <ul>{d.services.map((s, i) => <li key={i}>{s.link ? <FooterLink link={s.link}>{s.label}</FooterLink> : <span>{s.label}</span>}</li>)}</ul>
        </div>

        <div className="sf-col">
          <h2>{d.office_title}</h2>
          <ul>
            {d.leader && <li><span>{d.leader}</span></li>}
            {d.phone && <li><a href={phoneLink}>{d.phone}</a></li>}
            {d.email && <li><a href={`mailto:${d.email}`}>{d.email}</a></li>}
            {d.address && <li><span className="sf-address">{d.address}</span></li>}
          </ul>
        </div>
      </div>

      <div className="sf-bottom">
        <div className="sf-bottom-inner">
          <p>© {new Date().getFullYear()} {d.copyright}</p>
          {d.bottom_tagline && <p>{d.bottom_tagline}</p>}
        </div>
        {d.show_credit && (
          <p className="sf-credit">Designed &amp; Developed by <a href={d.credit_url} target="_blank" rel="noopener noreferrer">Vetri IT Systems</a></p>
        )}
      </div>
    </footer>
  );
}
