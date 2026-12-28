import { NavLink } from 'react-router-dom';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language, ThemeMode } from '../types';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SA';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase();
}

function NavIcon({ kind }: { kind: 'diag' | 'services' | 'users' | 'gw' | 'audit' | 'cfg' | 'profile' }) {
  const props = {
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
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
  if (kind === 'services') {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="9" />
        <path d="M9 12l2 2 4-4" />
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
  if (kind === 'profile') {
    return (
      <svg {...props}>
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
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
  theme,
  adminName,
  adminEmail,
  onLogout,
  mobileOpen,
  onCloseMobile,
}: {
  lang: Language;
  theme: ThemeMode;
  adminName: string;
  adminEmail: string;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const t = TRANSLATIONS[lang];

  const observeItems: Array<{
    to: string;
    label: string;
    icon: 'diag' | 'services' | 'gw' | 'audit';
  }> = [
    { to: '/', label: t.nav.diagnostics, icon: 'diag' },
    { to: '/services', label: t.nav.services, icon: 'services' },
    { to: '/gateways', label: t.nav.gateways, icon: 'gw' },
    { to: '/audit', label: t.nav.audit, icon: 'audit' },
  ];

  const adminItems: Array<{
    to: string;
    label: string;
    icon: 'users' | 'cfg' | 'profile';
  }> = [
    { to: '/users', label: t.nav.accounts, icon: 'users' },
    { to: '/config', label: t.nav.config, icon: 'cfg' },
    { to: '/profile', label: t.nav.profile, icon: 'profile' },
  ];

  const displayName = t.names[adminName] ?? adminName;

  return (
    <>
      <div
        className={`sf-sidebar-backdrop${mobileOpen ? ' open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside className={`sf-sidebar sf-sb-drawer${mobileOpen ? ' open' : ''}`} aria-label="Primary navigation">
        <div className="sf-sb-brand sf-sb-brand-vertical">
          <img
            src={theme === 'dark' ? '/safar-logo-vertical-dark.svg' : '/safar-logo-vertical-light.svg'}
            alt="Safar"
            className="sf-sb-logo-vertical"
          />
        </div>

        <nav className="sf-sb-nav">
          <div className="sf-sb-section">{t.nav.observability}</div>
          {observeItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onCloseMobile}
              className={({ isActive }) => `sf-sb-link${isActive ? ' active' : ''}`}
            >
              <span className="sf-sb-link-inner">
                <span className="sf-sb-icon">
                  <NavIcon kind={item.icon} />
                </span>
                <span>{item.label}</span>
              </span>
            </NavLink>
          ))}

          <div className="sf-sb-section">{t.nav.developerTools}</div>
          {adminItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onCloseMobile}
              className={({ isActive }) => `sf-sb-link${isActive ? ' active' : ''}`}
            >
              <span className="sf-sb-link-inner">
                <span className="sf-sb-icon">
                  <NavIcon kind={item.icon} />
                </span>
                <span>{item.label}</span>
              </span>
            </NavLink>
          ))}
        </nav>

        <div className="sf-sb-footer">
          <NavLink
            to="/profile"
            onClick={onCloseMobile}
            className={({ isActive }) => `sf-sb-account${isActive ? ' active' : ''}`}
          >
            <span className="sf-sb-avatar">{getInitials(adminName)}</span>
            <span className="sf-sb-account-meta">
              <span className="sf-sb-account-name">{displayName || 'System Admin'}</span>
              <span className="sf-sb-account-role">{adminEmail || t.roleLabel}</span>
            </span>
          </NavLink>

          <button
            type="button"
            className="sf-sb-signout"
            onClick={() => {
              onCloseMobile();
              onLogout();
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>{t.signOut}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
