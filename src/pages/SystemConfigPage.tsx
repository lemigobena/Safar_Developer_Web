import { useEffect, useState, type FormEvent } from 'react';
import {
  DEFAULT_CONFIG,
  fetchSystemConfig,
  updateSystemConfig,
} from '../api/system.api';
import { TRANSLATIONS } from '../i18n/translations';
import { CustomSelect } from '../components/CustomSelect';
import type { Language, SystemRuntimeConfig } from '../types';
import './SystemConfigPage.css';

export function SystemConfigPage({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];
  const [config, setConfig] = useState<SystemRuntimeConfig>(DEFAULT_CONFIG);
  const [initialSnapshot, setInitialSnapshot] = useState<string>(() => JSON.stringify(DEFAULT_CONFIG));
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [corsDraft, setCorsDraft] = useState('');
  const [corsError, setCorsError] = useState<string | null>(null);

  const corsList = (config.corsOrigins ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const isValidOrigin = (val: string): boolean => {
    if (val === '*') return true;
    try {
      const parsed = new URL(val);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const handleAddCorsOrigin = () => {
    const candidates = corsDraft
      .split(',')
      .map((s) => s.trim().replace(/\/+$/, ''))
      .filter(Boolean);
    if (candidates.length === 0) return;

    const invalid = candidates.find((c) => !isValidOrigin(c));
    if (invalid) {
      setCorsError(t.config.corsInvalidHint);
      return;
    }

    const next = [...corsList];
    for (const origin of candidates) {
      if (!next.includes(origin)) next.push(origin);
    }
    setConfig((prev) => ({ ...prev, corsOrigins: next.join(', ') }));
    setCorsDraft('');
    setCorsError(null);
    setSavedBanner(false);
  };

  const handleRemoveCorsOrigin = (origin: string) => {
    const next = corsList.filter((item) => item !== origin);
    setConfig((prev) => ({ ...prev, corsOrigins: next.join(', ') }));
    setSavedBanner(false);
  };

  useEffect(() => {
    let cancelled = false;
    void fetchSystemConfig().then((res) => {
      if (!cancelled) {
        setConfig(res.config);
        setInitialSnapshot(JSON.stringify(res.config));
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const isDirty = JSON.stringify(config) !== initialSnapshot;

  const handleReset = () => {
    setConfig((prev) => ({
      ...DEFAULT_CONFIG,
      updatedAt: prev.updatedAt,
      updatedBy: prev.updatedBy,
    }));
    setSavedBanner(false);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedBanner(false);
    setError(null);
    try {
      const updated = await updateSystemConfig(config);
      setConfig(updated);
      setInitialSnapshot(JSON.stringify(updated));
      setSavedBanner(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save configuration');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="cfg-page" onSubmit={handleSubmit}>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t.config.title}</h1>
          <p className="page-subtitle">{t.config.subtitle}</p>
        </div>
        <div className="cfg-header-actions">
          {isDirty && <span className="cfg-unsaved-pill">{t.config.unsavedBadge}</span>}
          <button
            type="button"
            className="btn btn-outline"
            disabled={saving}
            onClick={handleReset}
          >
            {t.config.resetBtn}
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? t.config.saving : t.config.saveBtn}
          </button>
        </div>
      </div>

      {savedBanner && (
        <div className="alert-banner alert-success" role="status">
          <span>{t.config.savedBanner}</span>
        </div>
      )}

      {error && (
        <div className="alert-banner alert-error" role="alert">
          <span>{error}</span>
        </div>
      )}

      <div className="cfg-grid">
        {/* 1. Booking & Seat-Lock Engine */}
        <section className="card cfg-card">
          <div className="cfg-card-head">
            <span className="cfg-card-icon teal" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </span>
            <div>
              <h2 className="cfg-card-title">{t.config.secBooking}</h2>
              <p className="cfg-card-sub">{t.config.secBookingSub}</p>
            </div>
          </div>

          <div className="cfg-card-body">
            <div className="cfg-fields-2">
              <div className="cfg-field">
                <label htmlFor="cfg-ttl">{t.config.lockTtl}</label>
                <input
                  id="cfg-ttl"
                  type="number"
                  min={1}
                  max={60}
                  required
                  value={config.seatLockTtlMinutes}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      seatLockTtlMinutes: Number(e.target.value),
                    }))
                  }
                />
              </div>

              <div className="cfg-field">
                <label htmlFor="cfg-sweep">{t.config.sweepInterval}</label>
                <input
                  id="cfg-sweep"
                  type="number"
                  min={5}
                  max={300}
                  required
                  value={config.seatLockSweepIntervalSeconds}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      seatLockSweepIntervalSeconds: Number(e.target.value),
                    }))
                  }
                />
              </div>

              <div className="cfg-field">
                <label htmlFor="cfg-max-holds">{t.config.maxHolds}</label>
                <input
                  id="cfg-max-holds"
                  type="number"
                  min={1}
                  max={10}
                  required
                  value={config.maxHoldsPerPassenger ?? 3}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      maxHoldsPerPassenger: Number(e.target.value),
                    }))
                  }
                />
              </div>

              <div className="cfg-field">
                <label htmlFor="cfg-webhook-grace">{t.config.webhookGrace}</label>
                <input
                  id="cfg-webhook-grace"
                  type="number"
                  min={30}
                  max={600}
                  required
                  value={config.webhookGraceSeconds ?? 120}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      webhookGraceSeconds: Number(e.target.value),
                    }))
                  }
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Authentication & API Security */}
        <section className="card cfg-card">
          <div className="cfg-card-head">
            <span className="cfg-card-icon blue" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </span>
            <div>
              <h2 className="cfg-card-title">{t.config.secSecurity}</h2>
              <p className="cfg-card-sub">{t.config.secSecuritySub}</p>
            </div>
          </div>

          <div className="cfg-card-body">
            <div className="cfg-fields-2">
              <div className="cfg-field">
                <label htmlFor="cfg-attempts">{t.config.maxAttempts}</label>
                <input
                  id="cfg-attempts"
                  type="number"
                  min={3}
                  max={15}
                  required
                  value={config.authMaxFailedAttempts}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      authMaxFailedAttempts: Number(e.target.value),
                    }))
                  }
                />
              </div>

              <div className="cfg-field">
                <label htmlFor="cfg-lockout">{t.config.lockoutMinutes}</label>
                <input
                  id="cfg-lockout"
                  type="number"
                  min={1}
                  max={120}
                  required
                  value={config.authLockoutMinutes}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      authLockoutMinutes: Number(e.target.value),
                    }))
                  }
                />
              </div>

              <div className="cfg-field">
                <label htmlFor="cfg-jwt-ttl">{t.config.jwtTtl}</label>
                <input
                  id="cfg-jwt-ttl"
                  type="number"
                  min={5}
                  max={240}
                  required
                  value={config.jwtAccessTtlMinutes ?? 30}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      jwtAccessTtlMinutes: Number(e.target.value),
                    }))
                  }
                />
              </div>

              <div className="cfg-field">
                <label htmlFor="cfg-api-rate">{t.config.apiRateLimit}</label>
                <input
                  id="cfg-api-rate"
                  type="number"
                  min={30}
                  max={2000}
                  required
                  value={config.apiRateLimitPerMin ?? 120}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      apiRateLimitPerMin: Number(e.target.value),
                    }))
                  }
                />
              </div>

              <div className="cfg-field">
                <label htmlFor="cfg-auth-rate">{t.config.authRateLimit}</label>
                <input
                  id="cfg-auth-rate"
                  type="number"
                  min={5}
                  max={200}
                  required
                  value={config.authRateLimitPer15m ?? 20}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      authRateLimitPer15m: Number(e.target.value),
                    }))
                  }
                />
              </div>

              <div className="cfg-field full">
                <label htmlFor="cfg-cors">{t.config.corsOrigins}</label>
                <div className="cfg-cors-row">
                  <input
                    id="cfg-cors"
                    type="text"
                    className="mono"
                    placeholder="https://admin.safar.gov.et"
                    value={corsDraft}
                    onChange={(e) => {
                      setCorsDraft(e.target.value);
                      if (corsError) setCorsError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCorsOrigin();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="cfg-cors-add-btn"
                    disabled={!corsDraft.trim()}
                    onClick={handleAddCorsOrigin}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    <span>{t.config.addOriginBtn}</span>
                  </button>
                </div>
                {corsError && <span className="cfg-cors-error">{corsError}</span>}
                {corsList.length > 0 ? (
                  <div className="cfg-cors-chips">
                    {corsList.map((origin) => (
                      <span key={origin} className="cfg-cors-chip mono">
                        <span>{origin}</span>
                        <button
                          type="button"
                          aria-label={`${t.config.removeOriginLabel}: ${origin}`}
                          onClick={() => handleRemoveCorsOrigin(origin)}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="cfg-cors-empty">{t.config.corsEmptyHint}</span>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 3. Telecom, Messaging & Feature Flags */}
        <section className="card cfg-card">
          <div className="cfg-card-head">
            <span className="cfg-card-icon violet" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="6" y="2" width="12" height="20" rx="2" />
                <line x1="12" y1="18" x2="12.01" y2="18" />
              </svg>
            </span>
            <div>
              <h2 className="cfg-card-title">{t.config.secTelecom}</h2>
              <p className="cfg-card-sub">{t.config.secTelecomSub}</p>
            </div>
          </div>

          <div className="cfg-card-body">
            <div className="cfg-fields-2">
              <div className="cfg-field">
                <label htmlFor="cfg-ussd">{t.config.ussdCode}</label>
                <input
                  id="cfg-ussd"
                  type="text"
                  className="mono"
                  required
                  pattern="\*\d+#"
                  value={config.ussdShortcode}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, ussdShortcode: e.target.value }))
                  }
                />
              </div>

              <div className="cfg-field">
                <label htmlFor="cfg-default-lang">{t.config.defaultLang}</label>
                <CustomSelect
                  id="cfg-default-lang"
                  ariaLabel={t.config.defaultLang}
                  value={config.defaultLanguage ?? 'EN'}
                  onChange={(val) =>
                    setConfig((prev) => ({
                      ...prev,
                      defaultLanguage: val as Language,
                    }))
                  }
                  options={[
                    { value: 'EN', badge: 'EN', label: 'English' },
                    { value: 'AM', badge: 'AM', label: 'አማርኛ' },
                    { value: 'AO', badge: 'AO', label: 'Afaan Oromoo' },
                  ]}
                />
              </div>

              <div className="cfg-field">
                <label htmlFor="cfg-gw-mode">{t.config.gatewayMode}</label>
                <CustomSelect
                  id="cfg-gw-mode"
                  ariaLabel={t.config.gatewayMode}
                  value={config.gatewayMode ?? 'simulated'}
                  onChange={(val) =>
                    setConfig((prev) => ({
                      ...prev,
                      gatewayMode: val as 'simulated' | 'live',
                    }))
                  }
                  options={[
                    { value: 'simulated', label: t.config.simulatedOpt },
                    { value: 'live', label: t.config.liveOpt },
                  ]}
                />
              </div>

              <div className="cfg-field">
                <label htmlFor="cfg-sms-retries">{t.config.smsRetries}</label>
                <input
                  id="cfg-sms-retries"
                  type="number"
                  min={0}
                  max={5}
                  required
                  value={config.smsRetryAttempts ?? 2}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      smsRetryAttempts: Number(e.target.value),
                    }))
                  }
                />
              </div>
            </div>

            <div className="cfg-toggles">
              <label
                htmlFor="cfg-maint"
                className={`cfg-toggle-row${config.maintenanceMode ? ' danger-active' : ''}`}
              >
                <span className="cfg-toggle-info">
                  <span className="cfg-toggle-name">{t.config.maintenanceMode}</span>
                  <span className="cfg-toggle-desc">{t.config.maintenanceDesc}</span>
                </span>
                <input
                  id="cfg-maint"
                  type="checkbox"
                  className="cfg-switch warn"
                  checked={config.maintenanceMode}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      maintenanceMode: e.target.checked,
                    }))
                  }
                />
              </label>

              <label htmlFor="cfg-walkin" className="cfg-toggle-row">
                <span className="cfg-toggle-info">
                  <span className="cfg-toggle-name">{t.config.allowWalkIn}</span>
                  <span className="cfg-toggle-desc">{t.config.allowWalkInDesc}</span>
                </span>
                <input
                  id="cfg-walkin"
                  type="checkbox"
                  className="cfg-switch"
                  checked={config.allowWalkInBookings ?? true}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      allowWalkInBookings: e.target.checked,
                    }))
                  }
                />
              </label>

              <label htmlFor="cfg-hmac" className="cfg-toggle-row">
                <span className="cfg-toggle-info">
                  <span className="cfg-toggle-name">{t.config.enforceHmac}</span>
                  <span className="cfg-toggle-desc">{t.config.enforceHmacDesc}</span>
                </span>
                <input
                  id="cfg-hmac"
                  type="checkbox"
                  className="cfg-switch"
                  checked={config.enforceHmacSignatures ?? true}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      enforceHmacSignatures: e.target.checked,
                    }))
                  }
                />
              </label>
            </div>
          </div>
        </section>

        {/* 4. Retention & Observability */}
        <section className="card cfg-card">
          <div className="cfg-card-head">
            <span className="cfg-card-icon amber" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <ellipse cx="12" cy="5" rx="9" ry="3" />
                <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
                <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
              </svg>
            </span>
            <div>
              <h2 className="cfg-card-title">{t.config.secObservability}</h2>
              <p className="cfg-card-sub">{t.config.secObservabilitySub}</p>
            </div>
          </div>

          <div className="cfg-card-body">
            <div className="cfg-fields-2">
              <div className="cfg-field">
                <label htmlFor="cfg-audit-ret">{t.config.auditRetention}</label>
                <input
                  id="cfg-audit-ret"
                  type="number"
                  min={30}
                  max={3650}
                  required
                  value={config.auditRetentionDays ?? 365}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      auditRetentionDays: Number(e.target.value),
                    }))
                  }
                />
              </div>

              <div className="cfg-field">
                <label htmlFor="cfg-log-ret">{t.config.logRetention}</label>
                <input
                  id="cfg-log-ret"
                  type="number"
                  min={7}
                  max={365}
                  required
                  value={config.logRetentionDays ?? 30}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      logRetentionDays: Number(e.target.value),
                    }))
                  }
                />
              </div>

              <div className="cfg-field">
                <label htmlFor="cfg-metrics-poll">{t.config.metricsInterval}</label>
                <input
                  id="cfg-metrics-poll"
                  type="number"
                  min={10}
                  max={300}
                  required
                  value={config.metricsIntervalSeconds ?? 30}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      metricsIntervalSeconds: Number(e.target.value),
                    }))
                  }
                />
              </div>

              <div className="cfg-field">
                <label htmlFor="cfg-slow-query">{t.config.slowQueryMs}</label>
                <input
                  id="cfg-slow-query"
                  type="number"
                  min={50}
                  max={5000}
                  required
                  value={config.slowQueryThresholdMs ?? 500}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      slowQueryThresholdMs: Number(e.target.value),
                    }))
                  }
                />
              </div>
            </div>

            <div className="cfg-toggles">
              <label htmlFor="cfg-verbose" className="cfg-toggle-row">
                <span className="cfg-toggle-info">
                  <span className="cfg-toggle-name">{t.config.verboseLogging}</span>
                  <span className="cfg-toggle-desc">{t.config.verboseLoggingDesc}</span>
                </span>
                <input
                  id="cfg-verbose"
                  type="checkbox"
                  className="cfg-switch"
                  checked={config.verboseRequestLogging ?? false}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      verboseRequestLogging: e.target.checked,
                    }))
                  }
                />
              </label>
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Save & Meta Bar */}
      <div className="card cfg-footer-bar">
        <div className="cfg-footer-meta">
          <span>
            {t.config.updatedLabel}:{' '}
            <span className="mono">{new Date(config.updatedAt).toLocaleString()}</span>
          </span>
          <span className="cfg-footer-hint">{t.config.extPersistHint}</span>
        </div>

        <div className="cfg-header-actions">
          <button
            type="button"
            className="btn btn-outline"
            disabled={saving}
            onClick={handleReset}
          >
            {t.config.resetBtn}
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? t.config.saving : t.config.saveBtn}
          </button>
        </div>
      </div>
    </form>
  );
}
