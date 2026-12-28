import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language, ThemeMode } from '../types';

export interface CommandItem {
  id: string;
  group: string;
  label: string;
  hint?: string;
  shortcut?: string;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  theme,
  onToggleTheme,
  lang,
  onLangChange,
  onLogout,
}: {
  open: boolean;
  onClose: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  lang: Language;
  onLangChange: (lang: Language) => void;
  onLogout: () => void;
}) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  if (!open) return null;

  const closeAndReset = () => {
    setQuery('');
    setSelectedIdx(0);
    onClose();
  };

  const t = TRANSLATIONS[lang];

  const commands: CommandItem[] = [
    { id: 'nav-diag', group: t.palette.navigateGroup, label: t.nav.diagnostics, hint: '/', shortcut: 'G O', run: () => navigate('/') },
    { id: 'nav-services', group: t.palette.navigateGroup, label: t.nav.services, hint: '/services', shortcut: 'G S', run: () => navigate('/services') },
    { id: 'nav-gw', group: t.palette.navigateGroup, label: t.nav.gateways, hint: '/gateways', shortcut: 'G G', run: () => navigate('/gateways') },
    { id: 'nav-audit', group: t.palette.navigateGroup, label: t.nav.audit, hint: '/audit', shortcut: 'G A', run: () => navigate('/audit') },
    { id: 'nav-users', group: t.palette.navigateGroup, label: t.nav.accounts, hint: '/users', shortcut: 'G U', run: () => navigate('/users') },
    { id: 'nav-cfg', group: t.palette.navigateGroup, label: t.nav.config, hint: '/config', shortcut: 'G C', run: () => navigate('/config') },
    { id: 'nav-profile', group: t.palette.navigateGroup, label: t.nav.profile, hint: '/profile', shortcut: 'G P', run: () => navigate('/profile') },
    {
      id: 'pref-theme',
      group: t.palette.preferencesGroup,
      label: theme === 'dark' ? t.palette.switchToLight : t.palette.switchToDark,
      run: onToggleTheme,
    },
    {
      id: 'pref-en',
      group: t.palette.preferencesGroup,
      label: t.palette.langEn,
      hint: lang === 'EN' ? '●' : undefined,
      run: () => onLangChange('EN'),
    },
    {
      id: 'pref-am',
      group: t.palette.preferencesGroup,
      label: t.palette.langAm,
      hint: lang === 'AM' ? '●' : undefined,
      run: () => onLangChange('AM'),
    },
    {
      id: 'pref-ao',
      group: t.palette.preferencesGroup,
      label: t.palette.langAo,
      hint: lang === 'AO' ? '●' : undefined,
      run: () => onLangChange('AO'),
    },
    {
      id: 'act-logout',
      group: t.palette.actionsGroup,
      label: t.palette.signOutAction,
      run: onLogout,
    },
  ];

  const q = query.trim().toLowerCase();
  const filtered = q
    ? commands.filter(
        (c) =>
          c.label.toLowerCase().includes(q) ||
          c.group.toLowerCase().includes(q) ||
          (c.hint?.toLowerCase().includes(q) ?? false),
      )
    : commands;

  const activeIdx = Math.min(selectedIdx, Math.max(0, filtered.length - 1));

  const execute = (item: CommandItem) => {
    item.run();
    closeAndReset();
  };

  return (
    <div
      className="cmd-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="System Admin Command Palette"
      onClick={closeAndReset}
    >
      <div className="cmd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="cmd-input-row">
          <span className="mono" style={{ color: 'var(--safar-teal-bright)', fontWeight: 700 }}>
            ❯
          </span>
          <input
            ref={inputRef}
            className="cmd-input"
            placeholder={t.palette.placeholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIdx(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                closeAndReset();
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIdx((i) => Math.min(filtered.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIdx((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && filtered[activeIdx]) {
                e.preventDefault();
                execute(filtered[activeIdx]);
              }
            }}
          />
          <span className="kbd">ESC</span>
        </div>

        <div className="cmd-list">
          {filtered.length === 0 ? (
            <div style={{ padding: 18, textAlign: 'center', color: 'var(--ink-muted)', fontSize: '0.84rem' }}>
              {t.palette.noMatches}
            </div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`cmd-item${idx === activeIdx ? ' selected' : ''}`}
                onMouseEnter={() => setSelectedIdx(idx)}
                onClick={() => execute(item)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="kbd">{item.group}</span>
                  <span>{item.label}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {item.hint && (
                    <span className="mono" style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                      {item.hint}
                    </span>
                  )}
                  {item.shortcut && <span className="kbd">{item.shortcut}</span>}
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
