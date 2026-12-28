import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { DEFAULT_CONFIG, fetchSystemConfig } from '../api/system.api';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language } from '../types';
import './SystemConfigPage.css';

function ReadOnlyField({
  label,
  value,
  mono = true,
}: {
  label: string;
  value: string | number;
  mono?: boolean;
}) {
  return (
    <div className="cfg-field">
      <span style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--ink-secondary)' }}>
        {label}
      </span>
      <div className={`cfg-readonly-value${mono ? ' mono' : ''}`}>{value}</div>
    </div>
  );
}

function ReadOnlyFlag({
  name,
  desc,
  enabled,
  warnWhenOn = false,
}: {
  name: string;
  desc: string;
  enabled: boolean;
  warnWhenOn?: boolean;
}) {
  const pillClass = enabled ? (warnWhenOn ? 'warn-on' : 'on') : 'off';
  return (
    <div className={`cfg-toggle-row${enabled && warnWhenOn ? ' danger-active' : ''}`} style={{ cursor: 'default' }}>
      <span className="cfg-toggle-info">
        <span className="cfg-toggle-name">{name}</span>
        <span className="cfg-toggle-desc">{desc}</span>
      </span>
      <span className={`cfg-bool-pill ${pillClass}`}>{enabled ? 'Enabled' : 'Disabled'}</span>
    </div>
  );
}

export function SystemConfigPage({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];

  // Strictly view-only: GET request only, polling every 1 second via TanStack Query.
  const { data: config = DEFAULT_CONFIG, isError } = useQuery({
    queryKey: ['system-config'],
    queryFn: fetchSystemConfig,
    refetchInterval: 1000,
    placeholderData: keepPreviousData,
  });

  const corsList = (config.corsOrigins ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="cfg-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">{t.config.title}</h1>
          <p className="page-subtitle">
            View-only snapshot of live backend runtime parameters (GET only)
          </p>
        </div>
        <div className="cfg-header-actions">
          <span className="cfg-readonly-pill">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            View Only · GET
          </span>
          <span className="badge badge-approved">
            <span className="pulse-dot" />
            Live · 1s
          </span>
        </div>
      </div>

      {isError && (
        <div className="alert-banner alert-error" role="alert">
          <span>Unable to read system configuration from the backend.</span>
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
              <ReadOnlyField label={t.config.lockTtl} value={`${config.seatLockTtlMinutes} min`} />
              <ReadOnlyField
                label={t.config.sweepInterval}
                value={`${config.seatLockSweepIntervalSeconds} s`}
              />
              <ReadOnlyField label={t.config.maxHolds} value={config.maxHoldsPerPassenger ?? 3} />
              <ReadOnlyField
                label={t.config.webhookGrace}
                value={`${config.webhookGraceSeconds ?? 120} s`}
              />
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
              <ReadOnlyField label={t.config.maxAttempts} value={config.authMaxFailedAttempts} />
              <ReadOnlyField
                label={t.config.lockoutMinutes}
                value={`${config.authLockoutMinutes} min`}
              />
              <ReadOnlyField
                label={t.config.jwtTtl}
                value={`${config.jwtAccessTtlMinutes ?? 30} min`}
              />
              <ReadOnlyField
                label={t.config.apiRateLimit}
                value={`${config.apiRateLimitPerMin ?? 120} / min`}
              />
              <ReadOnlyField
                label={t.config.authRateLimit}
                value={`${config.authRateLimitPer15m ?? 20} / 15m`}
              />

              <div className="cfg-field full">
                <span style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--ink-secondary)' }}>
                  {t.config.corsOrigins}
                </span>
                {corsList.length > 0 ? (
                  <div className="cfg-cors-chips">
                    {corsList.map((origin) => (
                      <span
                        key={origin}
                        className="cfg-cors-chip mono"
                        style={{ paddingRight: 10 }}
                      >
                        {origin}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="cfg-readonly-value mono">* (Any origin / default)</div>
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
              <ReadOnlyField label={t.config.ussdCode} value={config.ussdShortcode} />
              <ReadOnlyField label={t.config.defaultLang} value={config.defaultLanguage ?? 'EN'} />
              <ReadOnlyField
                label={t.config.gatewayMode}
                value={
                  (config.gatewayMode ?? 'simulated') === 'live'
                    ? t.config.liveOpt
                    : t.config.simulatedOpt
                }
                mono={false}
              />
              <ReadOnlyField label={t.config.smsRetries} value={config.smsRetryAttempts ?? 2} />
            </div>

            <div className="cfg-toggles">
              <ReadOnlyFlag
                name={t.config.maintenanceMode}
                desc={t.config.maintenanceDesc}
                enabled={config.maintenanceMode}
                warnWhenOn
              />
              <ReadOnlyFlag
                name={t.config.allowWalkIn}
                desc={t.config.allowWalkInDesc}
                enabled={config.allowWalkInBookings ?? true}
              />
              <ReadOnlyFlag
                name={t.config.enforceHmac}
                desc={t.config.enforceHmacDesc}
                enabled={config.enforceHmacSignatures ?? true}
              />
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
              <ReadOnlyField
                label={t.config.auditRetention}
                value={`${config.auditRetentionDays ?? 365} days`}
              />
              <ReadOnlyField
                label={t.config.logRetention}
                value={`${config.logRetentionDays ?? 30} days`}
              />
              <ReadOnlyField
                label={t.config.metricsInterval}
                value={`${config.metricsIntervalSeconds ?? 30} s`}
              />
              <ReadOnlyField
                label={t.config.slowQueryMs}
                value={`${config.slowQueryThresholdMs ?? 500} ms`}
              />
            </div>

            <div className="cfg-toggles">
              <ReadOnlyFlag
                name={t.config.verboseLogging}
                desc={t.config.verboseLoggingDesc}
                enabled={config.verboseRequestLogging ?? false}
              />
            </div>
          </div>
        </section>
      </div>

      {/* Read-only metadata footer */}
      <div className="card cfg-footer-bar">
        <div className="cfg-footer-meta">
          <span>
            {t.config.updatedLabel}:{' '}
            <span className="mono">{new Date(config.updatedAt).toLocaleString()}</span>
          </span>
          <span className="cfg-footer-hint">
            Configuration is strictly read-only in System Admin Console. No POST, PATCH, or DELETE requests are permitted.
          </span>
        </div>
        <span className="cfg-readonly-pill">Read-Only</span>
      </div>
    </div>
  );
}
