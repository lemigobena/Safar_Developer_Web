import { useEffect, useState, type FormEvent } from 'react';
import {
  DEFAULT_CONFIG,
  fetchSystemConfig,
  updateSystemConfig,
} from '../api/system.api';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language, SystemRuntimeConfig } from '../types';

export function SystemConfigPage({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];
  const [config, setConfig] = useState<SystemRuntimeConfig>(DEFAULT_CONFIG);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetchSystemConfig().then((res) => {
      if (!cancelled) {
        setConfig(res.config);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedBanner(false);
    setError(null);
    try {
      const updated = await updateSystemConfig({
        seatLockTtlMinutes: config.seatLockTtlMinutes,
        seatLockSweepIntervalSeconds: config.seatLockSweepIntervalSeconds,
        authMaxFailedAttempts: config.authMaxFailedAttempts,
        authLockoutMinutes: config.authLockoutMinutes,
        ussdShortcode: config.ussdShortcode,
        maintenanceMode: config.maintenanceMode,
      });
      setConfig(updated);
      setSavedBanner(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save configuration');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t.config.title}</h1>
          <p className="page-subtitle">{t.config.subtitle}</p>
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

      <div className="alert-banner alert-warn">
        <span>{t.config.readOnlyNote}</span>
        <span className="badge badge-locked">readOnlyAccess = true</span>
      </div>

      <form className="card" onSubmit={handleSubmit} style={{ maxWidth: 680 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 14,
          }}
        >
          <div className="form-group">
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

          <div className="form-group">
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

          <div className="form-group">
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

          <div className="form-group">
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

          <div className="form-group">
            <label htmlFor="cfg-ussd">{t.config.ussdCode}</label>
            <input
              id="cfg-ussd"
              type="text"
              required
              pattern="\*\d+#"
              value={config.ussdShortcode}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, ussdShortcode: e.target.value }))
              }
            />
          </div>
        </div>

        <div className="toggle-row" style={{ marginBottom: 16 }}>
          <label htmlFor="cfg-maint" style={{ margin: 0 }}>
            {t.config.maintenanceMode}
          </label>
          <input
            id="cfg-maint"
            type="checkbox"
            checked={config.maintenanceMode}
            onChange={(e) =>
              setConfig((prev) => ({
                ...prev,
                maintenanceMode: e.target.checked,
              }))
            }
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <span style={{ fontSize: '0.78rem', color: '#64748B' }}>
            Updated: <span className="mono">{new Date(config.updatedAt).toLocaleString()}</span>
          </span>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? t.config.saving : t.config.saveBtn}
          </button>
        </div>
      </form>
    </div>
  );
}
