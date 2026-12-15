import { useState, type FormEvent } from 'react';
import { TRANSLATIONS } from '../i18n/translations';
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
  const [email, setEmail] = useState('lemi.dev@safar.gov.et');
  const [password, setPassword] = useState('SafarPass123');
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
          <select
            aria-label="Language"
            value={lang}
            onChange={(e) => onLangChange(e.target.value as Language)}
            style={{ padding: '4px 8px', fontSize: '0.8rem' }}
          >
            <option value="EN">EN</option>
            <option value="AM">አማርኛ (AM)</option>
            <option value="AO">AO</option>
          </select>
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
          style={{ width: '100%', justifyContent: 'center' }}
        >
          {submitting ? t.signingIn : t.signInButton}
        </button>
      </form>
    </div>
  );
}
