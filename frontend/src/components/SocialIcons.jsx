// Social network icons (simple shapes, take the text colour) and the list the admin can pick from.
export const NETWORKS = [
  { key: 'x', label: 'Twitter / X' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'youtube', label: 'YouTube' },
  { key: 'facebook', label: 'Facebook' },
  { key: 'linkedin', label: 'LinkedIn' },
];

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round' };

// colored = original brand colours (used on the website footer)
export default function SocialIcon({ name, size = 20, colored = false }) {
  const common = { viewBox: '0 0 24 24', width: size, height: size, 'aria-hidden': 'true', focusable: 'false' };
  if (colored) {
    switch (name) {
      case 'x':
        return <svg {...common} fill="#000"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>;
      case 'instagram':
        return (
          <svg {...common} fill="none" stroke="url(#ig-grad)" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <defs>
              <linearGradient id="ig-grad" x1="0" y1="24" x2="24" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#FEDA75" /><stop offset="0.3" stopColor="#FA7E1E" /><stop offset="0.55" stopColor="#D62976" /><stop offset="0.8" stopColor="#962FBF" /><stop offset="1" stopColor="#4F5BD5" />
              </linearGradient>
            </defs>
            <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r="0.6" fill="url(#ig-grad)" />
          </svg>
        );
      case 'youtube':
        return <svg {...common}><rect x="1.5" y="4.5" width="21" height="15" rx="4.5" fill="#FF0000" /><path d="M10 8.9v6.2l5.3-3.1z" fill="#fff" /></svg>;
      case 'facebook':
        return <svg {...common} fill="#1877F2"><path d="M9 8H6v4h3v12h5V12h3.642L18 8h-4V6.333C14 5.378 14.192 5 15.115 5H18V0h-3.808C10.596 0 9 1.583 9 4.615z" /></svg>;
      case 'linkedin':
        return <svg {...common}><rect x="2" y="2" width="20" height="20" rx="3.5" fill="#0A66C2" /><path d="M8 10.5V16M8 7.8v.1M12 16v-5.5M12 13c0-1.6 1-2.6 2.4-2.6S16.5 11.3 16.5 13v3" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>;
      default:
        return null;
    }
  }
  switch (name) {
    case 'x': // X logo
      return <svg {...common} fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>;
    case 'instagram':
      return <svg {...common} {...line}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" /></svg>;
    case 'youtube':
      return <svg {...common} {...line}><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="M10 9.5v5l4.5-2.5z" fill="currentColor" /></svg>;
    case 'facebook':
      return <svg {...common} fill="currentColor"><path d="M9 8H6v4h3v12h5V12h3.642L18 8h-4V6.333C14 5.378 14.192 5 15.115 5H18V0h-3.808C10.596 0 9 1.583 9 4.615z" /></svg>;
    case 'linkedin':
      return <svg {...common} {...line}><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 10.5V16M8 7.8v.1M12 16v-5.5M12 13c0-1.6 1-2.6 2.4-2.6S16.5 11.3 16.5 13v3" /></svg>;
    default:
      return null;
  }
}
