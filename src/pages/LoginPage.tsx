import { useState, type FormEvent } from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import { LanguageDropdown } from '../components/LanguageDropdown';
import type { Language } from '../types';

interface LoginPageProps {
  lang: Language;
  onLangChange: (lang: Language) => void;
  onLogin: (email: string, password: string) => Promise<void>;
  errorMessage?: string | null;
}

export function LoginPage({
  lang,
  onLangChange,
  onLogin,
  errorMessage,
}: LoginPageProps) {
  const t = TRANSLATIONS[lang];
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onLogin(email, password);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={handleSubmit}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 14,
          }}
        >
          <div className="brand" style={{ padding: 0, borderBottom: 'none', marginBottom: 0 }}>
            <div className="brand-mark">S</div>
            <div>
              <div className="brand-name">SAFAR</div>
              <div className="brand-role">{t.consoleRole}</div>
            </div>
          </div>
          <LanguageDropdown value={lang} onChange={onLangChange} variant="standalone" />
        </div>

        <h1 style={{ fontSize: '1.25rem', marginBottom: 14 }}>{t.signInTitle}</h1>

        {errorMessage && (
          <div className="alert-banner alert-error" role="alert">
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="form-group">
          <label htmlFor="dev-email">{t.emailLabel}</label>
          <input
            id="dev-email"
            type="email"
            autoComplete="username"
            placeholder="developer@safar.gov.et"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="dev-pass">{t.passwordLabel}</label>
          <input
            id="dev-pass"
            type="password"
            autoComplete="current-password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting}
          style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}
        >
          {submitting ? t.signingIn : t.signInButton}
        </button>
        <div
          className="mono"
          style={{
            marginTop: 14,
            paddingTop: 12,
            borderTop: '1px solid var(--border)',
            fontSize: '0.73rem',
            color: 'var(--ink-muted)',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>{t.roleLabel}</span>
          <span>{t.shortcutsHint}</span>
        </div>
      </form>
    </div>
  );
}
