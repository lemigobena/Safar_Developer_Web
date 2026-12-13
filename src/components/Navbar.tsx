import type { Language } from '../types';

interface NavbarProps {
  devName: string;
  lang: Language;
  onLangChange: (lang: Language) => void;
  onLogout: () => void;
}

export function Navbar({ devName, lang, onLangChange, onLogout }: NavbarProps) {
  return (
    <header className="topbar">
      <div className="topbar-scope">
        <span>System Diagnostics (Read-Only Operational Data)</span>
        <span className="role-pill">Developer</span>
      </div>
      <div className="topbar-actions">
        <select aria-label="Language" className="lang-select" value={lang} onChange={(e) => onLangChange(e.target.value as Language)}>
          <option value="EN">EN</option>
          <option value="AM">አማርኛ (AM)</option>
          <option value="AO">Afaan Oromo (AO)</option>
        </select>
        <span>{devName}</span>
        <button type="button" className="btn-ghost-light" onClick={onLogout}>Sign out</button>
      </div>
    </header>
  );
}
