import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Diagnostics Overview' },
  { to: '/users', label: 'Federal & Regional Accounts' },
  { to: '/gateways', label: 'Gateway Adapters' },
  { to: '/audit', label: 'Audit Stream (RO)' },
  { to: '/config', label: 'System Config' },
];

export function Sidebar() {
  return (
    <aside className="sidebar" aria-label="Primary navigation">
      <div className="brand">
        <div className="brand-mark">S</div>
        <div><div className="brand-name">SAFAR</div><div className="brand-role">Developer Console</div></div>
      </div>
      {NAV_ITEMS.map((item) => (
        <NavLink key={item.to} to={item.to} end={item.to === '/'} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          {item.label}
        </NavLink>
      ))}
    </aside>
  );
}
