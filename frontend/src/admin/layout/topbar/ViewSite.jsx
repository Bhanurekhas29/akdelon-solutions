// Small globe icon that opens the public website in a new tab.
// It blinks slowly, and shows a "VIEW WEBSITE" tooltip on hover or focus.
import Icon from './icons';

export default function ViewSite() {
  return (
    <a
      href="/"
      target="_blank"
      rel="noopener noreferrer"
      className="site-btn"
      aria-label="View website (opens in a new tab)"
      aria-describedby="site-tip"
    >
      <span className="site-icon"><Icon name="globe" size={20} /></span>
      <span id="site-tip" role="tooltip" className="tip">VIEW WEBSITE</span>
    </a>
  );
}
