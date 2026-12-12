// Small ring: share of New and Read enquiries.
export default function StatusRing({ news, read }) {
  const total = news + read;
  const r = 15.9;
  const newPct = total ? (news / total) * 100 : 0;
  const readPct = total ? (read / total) * 100 : 0;
  return (
    <div className="ring">
      <svg viewBox="0 0 42 42" className="ring-svg" role="img" aria-label={`${news} new and ${read} read enquiries`}>
        <circle cx="21" cy="21" r={r} className="ring-bg" />
        {readPct > 0 && <circle cx="21" cy="21" r={r} className="ring-read" strokeDasharray={`${readPct} ${100 - readPct}`} strokeDashoffset={-newPct} transform="rotate(-90 21 21)" />}
        {newPct > 0 && <circle cx="21" cy="21" r={r} className="ring-new" strokeDasharray={`${newPct} ${100 - newPct}`} transform="rotate(-90 21 21)" />}
        <text x="21" y="23.6" textAnchor="middle" className="ring-total">{total}</text>
      </svg>
      <ul className="ring-legend">
        <li><i className="dot new" />New <strong>{total ? Math.round(newPct) : 0}%</strong></li>
        <li><i className="dot read" />Read <strong>{total ? Math.round(readPct) : 0}%</strong></li>
      </ul>
    </div>
  );
}
