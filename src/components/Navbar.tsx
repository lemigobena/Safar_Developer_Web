import { useLocation } from 'react-router-dom';
import { TRANSLATIONS } from '../i18n/translations';
import { LanguageDropdown } from './LanguageDropdown';
import type { Language, ThemeMode } from '../types';

interface NavbarProps {
  devName: string;
  mode: 'live' | 'fallback';
  lang: Language;
  onLangChange: (lang: Language) => void;
  onLogout: () => void;
  onOpenPalette: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DV';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase();
}

export function Navbar({
  devName,
  mode,
  lang,
  onLangChange,
  onLogout,
  onOpenPalette,
  theme,
  onToggleTheme,
  onOpenMobileMenu,
}: NavbarProps) {
  const t = TRANSLATIONS[lang];
  const { pathname } = useLocation();

  const routeTitles: Record<string, string> = {
    '/': t.nav.diagnostics,
    '/terminal': t.nav.terminal,
    '/gateways': t.nav.gateways,
    '/audit': t.nav.audit,
    '/users': t.nav.accounts,
    '/config': t.nav.config,
    '/workbench': t.nav.workbench,
  };
  const currentTitle = routeTitles[pathname] ?? t.consoleRole;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={t.topbar.menuLabel}
          onClick={onOpenMobileMenu}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div className="topbar-crumb">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--ink-muted)', flexShrink: 0 }} aria-hidden="true">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          <span style={{ color: 'var(--ink-muted)', fontWeight: 500 }}>safar</span>
          <span style={{ color: 'var(--border-strong)' }}>/</span>
          <span>{currentTitle}</span>
        </div>

        <span
          className={`badge ${mode === 'live' ? 'badge-approved' : 'badge-pending'}`}
          title={mode === 'live' ? t.liveModeBadge : t.offlineModeBadge}
        >
          {mode === 'live' && <span className="pulse-dot" />}
          {mode === 'live' ? t.liveModeBadge : t.offlineModeBadge}
        </span>
      </div>

      <div className="topbar-right">
        <button
          type="button"
          className="cmd-trigger"
          onClick={onOpenPalette}
          title="Ctrl+K"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <span className="cmd-trigger-text">{t.topbar.searchPlaceholder}</span>
          <span className="kbd">Ctrl+K</span>
        </button>

        <div className="topbar-group">
          <button
            type="button"
            className="topbar-group-btn"
            onClick={onToggleTheme}
            title={theme === 'dark' ? t.topbar.themeLight : t.topbar.themeDark}
          >
            {theme === 'dark' ? '☀' : '☾'} {theme === 'dark' ? t.topbar.themeLight : t.topbar.themeDark}
          </button>

          <LanguageDropdown value={lang} onChange={onLangChange} variant="topbar" />
        </div>

        <div className="avatar-chip">
          <span className="avatar-circle">{getInitials(devName)}</span>
          <span className="avatar-name">{t.names[devName] ?? devName}</span>
        </div>

        <button type="button" className="btn-ghost-light" onClick={onLogout}>
          {t.signOut}
        </button>
      </div>
    </header>
  );
}
