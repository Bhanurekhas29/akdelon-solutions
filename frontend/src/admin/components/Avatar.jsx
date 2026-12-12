// Round avatar with two-letter initials: "Rekha Sharma" -> RS, "Rekha" -> RE.
export function initials(name = '') {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '?';
  const letters = words.length > 1 ? words[0][0] + words[words.length - 1][0] : words[0].slice(0, 2);
  return letters.toUpperCase();
}

export default function Avatar({ name = '', size = 'md' }) {
  return <span className={`avatar ${size}`} aria-hidden="true">{initials(name)}</span>;
}
