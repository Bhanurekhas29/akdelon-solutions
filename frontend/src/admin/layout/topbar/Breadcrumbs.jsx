// Admin / Group / Page / Sub page  (built from config/menu.js and the URL)
import { Link, useLocation } from 'react-router-dom';
import { getBreadcrumbs } from '../../config/menu';
import { useMediaQuery } from '../../../hooks/useMediaQuery';

export default function Breadcrumbs() {
  const { pathname } = useLocation();
  const small = useMediaQuery('(max-width: 639px)');
  let crumbs = getBreadcrumbs(pathname);

  // Small screens: keep the first and last crumb only
  if (small && crumbs.length > 2) {
    crumbs = [crumbs[0], { label: '…', hidden: true }, crumbs[crumbs.length - 1]];
  }

  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <li key={i}>
              {i > 0 && <span className="crumb-sep" aria-hidden="true">/</span>}
              {last ? (
                <span className="crumb-current" aria-current="page">{c.label}</span>
              ) : c.path && !c.hidden ? (
                <Link to={c.path}>{c.label}</Link>
              ) : (
                <span className="crumb-text" aria-label={c.hidden ? 'Some pages hidden' : undefined}>{c.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
