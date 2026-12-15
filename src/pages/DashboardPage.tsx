import { useCallback, useEffect, useState } from 'react';
import { FALLBACK_DIAGNOSTICS, fetchDiagnosticsOverview } from '../api/system.api';
import { TRANSLATIONS } from '../i18n/translations';
import type { DiagnosticsOverview, Language, TopLevelManager } from '../types';

interface DashboardPageProps {
  lang: Language;
  managers: TopLevelManager[];
}

export function DashboardPage({ lang, managers }: DashboardPageProps) {
  const t = TRANSLATIONS[lang];
  const [overview, setOverview] = useState<DiagnosticsOverview>(FALLBACK_DIAGNOSTICS);
  const [loading, setLoading] = useState(false);

  const loadDiagnostics = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchDiagnosticsOverview();
      setOverview(result.overview);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void fetchDiagnosticsOverview().then((result) => {
      if (!cancelled) {
        setOverview(result.overview);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const healthyGateways = overview.gateways.filter((g) => g.status === 'Healthy').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t.dashboard.title}</h1>
          <p className="page-subtitle">{t.dashboard.subtitle}</p>
        </div>
        <button
          type="button"
          className="btn btn-outline"
          disabled={loading}
          onClick={() => void loadDiagnostics()}
        >
          {t.dashboard.refresh}
        </button>
      </div>

      <div className="kpi-grid">
        <div className="card">
          <div className="kpi-label">{t.dashboard.apiStatus}</div>
          <div className="kpi-value">
            <span
              className={`badge ${
                overview.serviceStatus === 'Healthy' ? 'badge-approved' : 'badge-flagged'
              }`}
              style={{ fontSize: '0.95rem', padding: '4px 12px' }}
            >
              {overview.serviceStatus}
            </span>
          </div>
        </div>
        <div className="card">
          <div className="kpi-label">{t.dashboard.seatLockCron}</div>
          <div className="kpi-value tabular">{overview.config.seatLockTtlMinutes}m TTL</div>
        </div>
        <div className="card">
          <div className="kpi-label">{t.dashboard.activeGateways}</div>
          <div className="kpi-value tabular">
            {healthyGateways}/{overview.gateways.length}
          </div>
        </div>
        <div className="card">
          <div className="kpi-label">{t.dashboard.activeSeatLocks}</div>
          <div className="kpi-value tabular">{overview.activeSeatLocks}</div>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 16,
          marginBottom: 20,
        }}
      >
        <div className="card">
          <h2 style={{ fontSize: '1rem', marginBottom: 12 }}>
            {t.dashboard.roleDistributionTitle}
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
            {Object.entries(overview.roleCounts).map(([roleKey, count]) => (
              <div
                key={roleKey}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '6px 10px',
                  border: '1px solid var(--safar-border)',
                  borderRadius: 6,
                  fontSize: '0.84rem',
                }}
              >
                <span className="mono">{roleKey}</span>
                <strong className="tabular">{count}</strong>
              </div>
            ))}
          </div>
        </div>

        <div tabIndex={0} role="region" aria-labelledby="top-acc-cap" className="table-wrapper">
          <table>
            <caption
              id="top-acc-cap"
              style={{ textAlign: 'left', padding: '12px 14px', fontWeight: 700 }}
            >
              {t.dashboard.topAccountsTitle}
            </caption>
            <thead>
              <tr>
                <th>{t.accounts.name}</th>
                <th>{t.accounts.role}</th>
                <th>{t.accounts.region}</th>
              </tr>
            </thead>
            <tbody>
              {managers.slice(0, 5).map((m) => (
                <tr key={m.id}>
                  <td>
                    <strong>{m.name}</strong>
                    <div className="mono" style={{ fontSize: '0.76rem', color: '#475569' }}>
                      {m.email}
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-boarding">{m.role}</span>
                  </td>
                  <td>{m.scope}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div tabIndex={0} role="region" aria-labelledby="latency-cap" className="table-wrapper">
        <table>
          <caption
            id="latency-cap"
            style={{ textAlign: 'left', padding: '12px 14px', fontWeight: 700 }}
          >
            {t.dashboard.latencyTableTitle}
          </caption>
          <thead>
            <tr>
              <th>{t.dashboard.routeGroup}</th>
              <th>{t.dashboard.requests}</th>
              <th>{t.dashboard.errors}</th>
              <th>{t.dashboard.avgLatency}</th>
              <th>{t.dashboard.maxLatency}</th>
              <th>{t.dashboard.lastStatus}</th>
            </tr>
          </thead>
          <tbody>
            {overview.apiMetrics.endpoints.map((ep) => (
              <tr key={ep.routeGroup}>
                <td className="mono">{ep.routeGroup}</td>
                <td className="tabular">{ep.requestCount}</td>
                <td className="tabular">{ep.errorCount}</td>
                <td className="mono tabular">{ep.avgLatencyMs} ms</td>
                <td className="mono tabular">{ep.maxLatencyMs} ms</td>
                <td>
                  <span
                    className={`badge ${
                      ep.lastStatus < 400 ? 'badge-approved' : 'badge-flagged'
                    }`}
                  >
                    {ep.lastStatus}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
