import { TRANSLATIONS } from '../i18n/translations';
import type { Language } from '../types';

interface NavbarProps {
  devName: string;
  mode: 'live' | 'fallback';
  lang: Language;
  onLangChange: (lang: Language) => void;
  onLogout: () => void;
}

export function Navbar({ devName, mode, lang, onLangChange, onLogout }: NavbarProps) {
  const t = TRANSLATIONS[lang];

  return (
    <header className="topbar">
      <div className="topbar-scope">
        <span>{t.readOnlyScope}</span>
        <span className="role-pill">Developer</span>
        <span
          className={`badge ${mode === 'live' ? 'badge-approved' : 'badge-pending'}`}
          title="Backend connectivity mode"
        >
          {mode === 'live' ? t.liveModeBadge : t.offlineModeBadge}
        </span>
      </div>
      <div className="topbar-actions">
        <select
          aria-label="Language"
          className="lang-select"
          value={lang}
          onChange={(e) => onLangChange(e.target.value as Language)}
        >
          <option value="EN">EN</option>
          <option value="AM">አማርኛ (AM)</option>
          <option value="AO">Afaan Oromo (AO)</option>
        </select>
        <span>{devName}</span>
        <button type="button" className="btn-ghost-light" onClick={onLogout}>
          {t.signOut}
        </button>
      </div>
    </header>
  );
}
