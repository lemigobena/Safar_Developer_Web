import { useRef, useState, type FormEvent } from 'react';
import { LanguageDropdown } from '../components/LanguageDropdown';
import { MovingRoadScene, useDayNightCycle } from '../components/MovingRoadScene';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language } from '../types';
import './LoginPage.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const time = useDayNightCycle();
  const [submitting, setSubmitting] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    const nextEmailError = !trimmed
      ? 'Email address is required.'
      : !EMAIL_RE.test(trimmed)
        ? 'Enter a valid email address.'
        : null;
    const nextPasswordError = !password
      ? 'Password is required.'
      : password.length < 6
        ? 'Password must be at least 6 characters.'
        : null;

    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);

    if (nextEmailError) {
      emailRef.current?.focus();
      return;
    }
    if (nextPasswordError) {
      passwordRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await onLogin(trimmed, password);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="sf-login-shell" data-time={time}>
      <div className="sf-login-arc" aria-hidden="true" />

      <header className="sf-login-topbar">
        <div className="sf-login-brand-row">
          <img
            src={time === 'day' ? '/safar-logo-horizontal-light.svg' : '/safar-logo-horizontal-dark.svg'}
            alt="Safar"
            className="sf-login-logo-img"
          />
        </div>
        <div className="sf-hero-copy">
          <h2 className="sf-hero-headline">
            Platform control built to keep
            <br />
            Ethiopia{' '}
            <span className="sf-hero-headline-accent">always moving.</span>
          </h2>
          <p className="sf-hero-sub">
            Monitor gateways, manage role-based permissions, configure core transit rules,
            and inspect real-time audit logs from one unified developer console.
          </p>
        </div>
      </header>

      <div className="sf-login-lang">
        <LanguageDropdown value={lang} onChange={onLangChange} variant="standalone" colorMode={time} />
      </div>

      <MovingRoadScene />

      <div className="sf-login-grid">
        <main className="sf-login-card-wrap">
          <form className="sf-login-card" onSubmit={handleSubmit} noValidate>
            <div className="sf-login-card-logo">
              <img
                src={time === 'day' ? '/safar-logo-horizontal-light.svg' : '/safar-logo-horizontal-dark.svg'}
                alt="Safar"
                className="sf-login-card-logo-img"
              />
            </div>

            <h1 className="sf-login-card-title">{lang === 'EN' ? 'Welcome Back' : t.signInTitle}</h1>
            <p className="sf-login-card-subtitle">
              {lang === 'EN' ? `Sign in to Safar ${t.consoleRole}` : t.consoleRole}
            </p>

            {errorMessage && (
              <div className="sf-login-alert" role="alert">
                {errorMessage}
              </div>
            )}

            <div className="sf-login-field">
              <label htmlFor="dev-email" className="sf-login-label-sr">
                {t.emailLabel}
              </label>
              <div className="sf-login-input-wrap">
                <span className="sf-login-input-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="3" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </span>
                <input
                  ref={emailRef}
                  id="dev-email"
                  className="sf-login-input"
                  type="email"
                  autoComplete="username"
                  placeholder={lang === 'EN' ? 'Email address' : t.emailLabel}
                  value={email}
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={emailError ? 'dev-email-error' : undefined}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError(null);
                  }}
                />
              </div>
              {emailError && (
                <p id="dev-email-error" className="sf-login-field-error" role="alert">
                  {emailError}
                </p>
              )}
            </div>

            <div className="sf-login-field">
              <label htmlFor="dev-pass" className="sf-login-label-sr">
                {t.passwordLabel}
              </label>
              <div className="sf-login-input-wrap">
                <span className="sf-login-input-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="3" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  ref={passwordRef}
                  id="dev-pass"
                  className="sf-login-input has-toggle"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder={lang === 'EN' ? 'Password' : t.passwordLabel}
                  value={password}
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={passwordError ? 'dev-pass-error' : undefined}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError) setPasswordError(null);
                  }}
                />
                <button
                  type="button"
                  className="sf-login-eye"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                    <circle cx="12" cy="12" r="3" />
                    {showPassword && <path d="m4 4 16 16" />}
                  </svg>
                </button>
              </div>
              {passwordError && (
                <p id="dev-pass-error" className="sf-login-field-error" role="alert">
                  {passwordError}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="sf-login-submit"
              disabled={submitting}
              style={{ marginTop: 22 }}
            >
              {!submitting && (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14" />
                  <path d="m13 6 6 6-6 6" />
                </svg>
              )}
              <span>{submitting ? t.signingIn : t.signInButton}</span>
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}
