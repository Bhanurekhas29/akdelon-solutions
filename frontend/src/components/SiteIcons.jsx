// Small icons used on the website. Names match the icon choices in the admin panel.
const paths = {
  team: <><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2.4" /><path d="M3 20v-1.5A4.5 4.5 0 0 1 7.5 14h3A4.5 4.5 0 0 1 15 18.5V20M16 14.2a4 4 0 0 1 5 3.8V20" /></>,
  building: <><path d="M5 21V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v17M15 9h3a1 1 0 0 1 1 1v11M3 21h18M8 7h4M8 11h4M8 15h4" /></>,
  handshake: <><path d="M3 12l4-4 4 1 3-2 5 5-7 7-3-1-2 1zM8 16l2 1M13 8l2 3" /></>,
  award: <><circle cx="12" cy="9" r="5" /><path d="M9 14l-2 7 5-3 5 3-2-7" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18" /></>,
  wallet: <><path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 7l2-3h10l2 3M15 14h5" /></>,
  clipboard: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4h6v3H9zM9 12h6M9 16h4" /></>,
  shield: <><path d="M12 3l8 3v6c0 5-3.6 8.4-8 9-4.4-.6-8-4-8-9V6zM9 12l2 2 4-4" /></>,
  cap: <><path d="M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" /></>,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" /></>,
  network: <><circle cx="12" cy="12" r="2.5" /><circle cx="12" cy="4" r="1.6" /><circle cx="19" cy="9" r="1.6" /><circle cx="19" cy="16" r="1.6" /><circle cx="12" cy="20" r="1.6" /><circle cx="5" cy="16" r="1.6" /><circle cx="5" cy="9" r="1.6" /><path d="M12 9.5V5.6M14.3 10.7l3.3-1M14.3 13.3l3.3 1M12 14.5v4M9.7 13.3l-3.3 1M9.7 10.7l-3.3-1" /></>,
  factory: <><path d="M3 21V9l6 4V9l6 4V5h3v16zM7 17h2M12 17h2" /></>,
  hardhat: <><path d="M4 16a8 8 0 0 1 16 0zM3 16h18v3H3zM12 6v5M9 8l1 2M15 8l-1 2" /></>,
  truck: <><path d="M2 6h11v10H2zM13 9h4l3 3v4h-7zM6 19a1.5 1.5 0 1 0 0-.01M16 19a1.5 1.5 0 1 0 0-.01" /></>,
  store: <><path d="M4 10V20h16V10M3 10l2-6h14l2 6zM9 20v-6h6v6" /></>,
  laptop: <><rect x="5" y="5" width="14" height="10" rx="1" /><path d="M2 19h20" /></>,
  book: <><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M9 7h6" /></>,
  chart: <><path d="m3 17 6-6 4 4 8-8M15 7h6v6" /></>,
  bulb: <><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" /></>,
  search: <><path d="M3 6h6M3 12h4M3 18h6" /><circle cx="15" cy="12" r="4" /><path d="m18 15 3 3" /></>,
  tools: <><path d="m4 20 9-9M14 4l6 6M4 4l16 16M13 3l3 3-2 2-3-3z" /></>,
  headset: <><path d="M4 15v-3a8 8 0 0 1 16 0v3" /><rect x="3" y="14" width="4" height="6" rx="1" /><rect x="17" y="14" width="4" height="6" rx="1" /></>,
  pin: <><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  phone: <><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  check: <><circle cx="12" cy="12" r="9" /><path d="m8 12.5 3 3 5-6" /></>,
  arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
  checklist: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="m8 9 1.5 1.5L12 8M8 16h8M14 10h2" /></>,
  voice: <><circle cx="9" cy="8" r="3.5" /><path d="M2 20a7 7 0 0 1 14 0M16.5 6.5a4 4 0 0 1 0 5M19 4.5a7 7 0 0 1 0 9" /></>,
  file: <><path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" /></>,
  userplus: <><circle cx="9" cy="8" r="3.5" /><path d="M2 20a7 7 0 0 1 14 0M19 8v6M16 11h6" /></>,
  folder: <><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></>,
  gavel: <><path d="m14 13-8.5 8.5a2 2 0 0 1-3-3L11 10M16 16l6-6M8 8l6-6M9 7l8 8M21 11l-8-8" /></>,
  calculator: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18m-11 5 2 2 4-4" /></>,
  receipt: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" /></>,
  chat: <><path d="M4 4h12v8H8l-4 3zM18 9h2v9l-3-2h-6v-2" /></>,
  presenter: <><rect x="3" y="3" width="18" height="12" rx="2" /><circle cx="9" cy="9" r="2" /><path d="M14 8h4M14 11h3M8 21a4 4 0 0 1 8 0" /></>,
  whatsapp: <><path d="M3 21l1.65-4.9A9 9 0 1 1 8 19.4zM9 9c0 3.2 2.8 6 6 6l1.4-1.4-2-1-1 .8a4 4 0 0 1-2-2l.8-1-1-2z" /></>,
  eye: <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" /></>,
  rocket: <><path d="M5 19c0-3 1.5-4.5 3-5M14 4c4 0 6 2 6 6-2 4-5 6-9 7l-4-4c1-4 3-7 7-9zM9 15l-4 4M15 9h.01" /></>,
};

// Detailed two-tone versions (blue + white) used when the icon is shown filled
const LIGHT = '#dbe8ff';
const duo = {
  factory: <>
    <path d="M2 21V10.5l5 3.2v-3.2l5 3.2v-3.2l5 3.2V8.5h5V21z" fill="currentColor" stroke="none" />
    <rect x="15.2" y="2.5" width="2.6" height="6.5" rx=".6" fill="currentColor" stroke="none" />
    <rect x="4" y="16.5" width="2.2" height="2.4" fill={LIGHT} stroke="none" />
    <rect x="8.6" y="16.5" width="2.2" height="2.4" fill={LIGHT} stroke="none" />
    <circle cx="17.5" cy="16.5" r="5.2" fill="#fff" stroke="none" />
    <circle cx="17.5" cy="16.5" r="3.4" fill="currentColor" stroke="none" />
    <circle cx="17.5" cy="16.5" r="4.9" fill="none" stroke="currentColor" strokeWidth="1.7" strokeDasharray="1.9 1.9" />
    <circle cx="17.5" cy="16.5" r="1.3" fill={LIGHT} stroke="none" />
  </>,
  hardhat: <>
    <path d="M13 21c0-3.3 2.2-5.6 5-5.6s5 2.3 5 5.6z" fill="currentColor" stroke="none" />
    <path d="M15.2 9.6a3 3 0 0 1 5.6 0z" fill="currentColor" stroke="none" />
    <circle cx="18" cy="11.8" r="2.2" fill={LIGHT} stroke="none" />
    <path d="M1 21c0-4 2.8-6.6 6.2-6.6h3.6c3.4 0 6.2 2.6 6.2 6.6z" fill="currentColor" stroke="#fff" strokeWidth="1.2" />
    <path d="M4.6 8.4a4.4 4.4 0 0 1 8.8 0z" fill="currentColor" stroke="#fff" strokeWidth="1.1" />
    <rect x="3.6" y="8.2" width="10.8" height="1.6" rx=".8" fill="currentColor" stroke="#fff" strokeWidth="1" />
    <circle cx="9" cy="11.9" r="2.7" fill={LIGHT} stroke="none" />
    <path d="M9 14.6v2.2" stroke={LIGHT} strokeWidth="2" />
  </>,
  truck: <>
    <path d="M7 8.5h8.5V17H7z" fill="currentColor" stroke="none" />
    <path d="M15.5 10.8h3.6l2.9 3v3.2h-6.5z" fill="currentColor" stroke="none" />
    <path d="M17 12.1h1.7l1.7 1.9H17z" fill={LIGHT} stroke="none" />
    <path d="M1 9.5h4.5M2.5 12.5h3M1 15.5h4.5" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="10.5" cy="17.8" r="2.2" fill="currentColor" stroke="#fff" strokeWidth="1.1" />
    <circle cx="18.6" cy="17.8" r="2.2" fill="currentColor" stroke="#fff" strokeWidth="1.1" />
  </>,
};

// filled: solid icon with light inner lines (used on the service and industry cards)
export default function SiteIcon({ name, size = 22, filled = false }) {
  if (filled && duo[name]) {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{duo[name]}</svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill={filled ? 'currentColor' : 'none'} stroke={filled ? '#dbe8ff' : 'currentColor'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name] || paths.award}
    </svg>
  );
}

// Icon of a card: the picture the client uploaded, or the icon chosen from the list
export function ItemIcon({ name, image, size = 22, filled = false }) {
  if (image) return <img className="custom-icon" src={image} alt="" width={size} height={size} loading="lazy" />;
  return <SiteIcon name={name} size={size} filled={filled} />;
}
