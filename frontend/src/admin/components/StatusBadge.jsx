// Coloured pill: new / read / active / inactive
const labels = { new: 'New', read: 'Read', active: 'Active', inactive: 'Inactive' };

export default function StatusBadge({ status }) {
  return <span className={`badge ${status}`}>{labels[status] || status}</span>;
}
