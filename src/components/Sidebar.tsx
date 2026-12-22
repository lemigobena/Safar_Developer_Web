import { NavLink } from 'react-router-dom';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language } from '../types';

function NavIcon({ kind }: { kind: 'diag' | 'term' | 'users' | 'gw' | 'audit' | 'cfg' }) {
  const props = {
    width: 16,
    height: 16,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  if (kind === 'diag') {
    return (
      <svg {...props}>
        <path d="M3 12h4l3-8 4 16 3-8h4" />
      </svg>
    );
  }
  if (kind === 'term') {
    return (
      <svg {...props}>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <polyline points="7 10 10 13 7 16" />
        <line x1="12" y1="16" x2="17" y2="16" />
      </svg>
    );
  }
  if (kind === 'users') {
    return (
      <svg {...props}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    );
  }
  if (kind === 'gw') {
    return (
      <svg {...props}>
        <rect x="2" y="3" width="20" height="8" rx="2" />
        <rect x="2" y="13" width="20" height="8" rx="2" />
        <path d="M6 7h.01M6 17h.01" />
      </svg>
    );
  }
  if (kind === 'audit') {
    return (
      <svg {...props}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6M8 13h8M8 17h5" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

export function Sidebar({
  lang,
  mobileOpen,
  onCloseMobile,
}: {
  lang: Language;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const t = TRANSLATIONS[lang];

  const observeItems: Array<{
    to: string;
    label: string;
    icon: 'diag' | 'gw' | 'audit';
  }> = [
    { to: '/', label: t.nav.diagnostics, icon: 'diag' },
    { to: '/gateways', label: t.nav.gateways, icon: 'gw' },
    { to: '/audit', label: t.nav.audit, icon: 'audit' },
  ];

  const toolItems: Array<{
    to: string;
    label: string;
    icon: 'term' | 'users' | 'cfg';
  }> = [
    { to: '/terminal', label: t.nav.terminal, icon: 'term' },
    { to: '/users', label: t.nav.accounts, icon: 'users' },
    { to: '/config', label: t.nav.config, icon: 'cfg' },
  ];

  return (
    <>
      <div
        className={`sidebar-backdrop${mobileOpen ? ' open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside className={`sidebar${mobileOpen ? ' open' : ''}`} aria-label="Primary navigation">
        <div className="brand">
          <div className="brand-mark">S</div>
          <div>
            <div className="brand-name">SAFAR</div>
            <div className="brand-role">{t.consoleRole}</div>
          </div>
        </div>

        <div className="nav-section-label">{t.nav.observability}</div>
        {observeItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={onCloseMobile}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <span className="nav-link-inner">
              <NavIcon kind={item.icon} />
              <span>{item.label}</span>
            </span>
          </NavLink>
        ))}

        <div className="nav-section-label">{t.nav.developerTools}</div>
        {toolItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onCloseMobile}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <span className="nav-link-inner">
              <NavIcon kind={item.icon} />
              <span>{item.label}</span>
            </span>
          </NavLink>
        ))}

        <div className="sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <strong className="mono" style={{ color: 'var(--ink)' }}>
              {t.roleLabel}
            </strong>
            <span className="pulse-dot" />
          </div>
        </div>
      </aside>
    </>
  );
}
