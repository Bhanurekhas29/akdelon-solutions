// "Showing 1-10 of 42" with previous / next and page numbers.
import Icon from '../layout/topbar/icons';

// Page numbers to show: 1 ... 4 5 6 ... 9
function pageList(page, pages) {
  const set = new Set([1, pages, page - 1, page, page + 1]);
  const list = [...set].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const out = [];
  list.forEach((n, i) => {
    if (i && n - list[i - 1] > 1) out.push('gap' + n);
    out.push(n);
  });
  return out;
}

export default function Pagination({ page, pages, total, perPage, onChange }) {
  if (!total) return null;
  const from = (page - 1) * perPage + 1;
  const to = Math.min(total, page * perPage);

  return (
    <div className="pager">
      <p className="pager-info">Showing {from}-{to} of {total}</p>
      {pages > 1 && (
        <nav aria-label="Pagination">
          <ul className="pager-list">
            <li>
              <button type="button" className="pager-btn" onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
                <Icon name="chevronLeft" size={16} />
              </button>
            </li>
            {pageList(page, pages).map((n) =>
              typeof n === 'string' ? (
                <li key={n} className="pager-gap" aria-hidden="true">…</li>
              ) : (
                <li key={n}>
                  <button
                    type="button"
                    className={`pager-btn ${n === page ? 'current' : ''}`}
                    onClick={() => onChange(n)}
                    aria-label={`Page ${n}`}
                    aria-current={n === page ? 'page' : undefined}
                  >
                    {n}
                  </button>
                </li>
              )
            )}
            <li>
              <button type="button" className="pager-btn" onClick={() => onChange(page + 1)} disabled={page >= pages} aria-label="Next page">
                <Icon name="chevronRight" size={16} />
              </button>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
