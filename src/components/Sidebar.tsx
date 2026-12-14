import { NavLink } from 'react-router-dom';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language } from '../types';

export function Sidebar({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];

  const navItems = [
    { to: '/', label: t.nav.diagnostics },
    { to: '/users', label: t.nav.accounts },
    { to: '/gateways', label: t.nav.gateways },
    { to: '/audit', label: t.nav.audit },
    { to: '/config', label: t.nav.config },
  ];

  return (
    <aside className="sidebar" aria-label="Primary navigation">
      <div className="brand">
        <div className="brand-mark">S</div>
        <div>
          <div className="brand-name">SAFAR</div>
          <div className="brand-role">{t.consoleRole}</div>
        </div>
      </div>
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
        >
          {item.label}
        </NavLink>
      ))}
    </aside>
  );
}
