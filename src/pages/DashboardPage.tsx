import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  FALLBACK_DIAGNOSTICS,
  FALLBACK_RUNTIME,
  fetchDiagnosticsOverview,
  fetchRuntimeTelemetry,
} from '../api/system.api';
import { TRANSLATIONS } from '../i18n/translations';
import type { DiagnosticsOverview, Language } from '../types';

interface DashboardPageProps {
  lang: Language;
}

const ROLE_COLORS: Record<string, string> = {
  DEVELOPER: '#ccf5e8',
  FEDERAL_MANAGER: '#147d70',
  REGIONAL_MANAGER: '#0f5c53',
  STATION_MANAGER: '#0a463f',
  STATION_OPERATOR: '#e6f7f2',
  DRIVER: '#94a3b8',
  PASSENGER: '#64748b',
};

function RoleDonutChart({
  roleCounts,
  total,
  totalLabel,
}: {
  roleCounts: DiagnosticsOverview['roleCounts'];
  total: number;
  totalLabel: string;
}) {
  const size = 176;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const safeTotal = Math.max(1, total);

  const entries = Object.entries(roleCounts).filter(([, v]) => v > 0);
  let cumulative = 0;

  return (
    <div className="donut-wrap">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`${totalLabel}: ${total}`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth={strokeWidth}
        />
        {entries.map(([roleKey, count]) => {
          const frac = count / safeTotal;
          const arcLen = Math.max(3, frac * circumference - 2.5);
          const offset = -(cumulative / safeTotal) * circumference;
          cumulative += count;
          return (
            <circle
              key={roleKey}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={ROLE_COLORS[roleKey] ?? '#147d70'}
              strokeWidth={strokeWidth}
              strokeDasharray={`${arcLen} ${circumference}`}
              strokeDashoffset={offset}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              strokeLinecap="butt"
            />
          );
        })}
      </svg>
      <div className="donut-center">
        <strong className="tabular">{total.toLocaleString()}</strong>
        <span>{totalLabel}</span>
      </div>
    </div>
  );
}

export function DashboardPage({ lang }: DashboardPageProps) {
  const t = TRANSLATIONS[lang];

  const { data: overview = FALLBACK_DIAGNOSTICS } = useQuery({
    queryKey: ['diagnostics-overview'],
    queryFn: fetchDiagnosticsOverview,
    refetchInterval: 1000,
    placeholderData: keepPreviousData,
  });

  const { data: telemetry = FALLBACK_RUNTIME } = useQuery({
    queryKey: ['runtime-telemetry'],
    queryFn: fetchRuntimeTelemetry,
    refetchInterval: 1000,
    placeholderData: keepPreviousData,
  });

  const totalPlatformUsers = Object.values(overview.roleCounts).reduce((a, b) => a + b, 0);
  const totalAccounts = totalPlatformUsers || 1;
  const activeDrivers = overview.roleCounts.DRIVER;
  const activePassengers = overview.roleCounts.PASSENGER;
  const staffCount = Math.max(0, totalPlatformUsers - activeDrivers - activePassengers);
  const driverSharePct = Math.round((activeDrivers / totalAccounts) * 100);
  const heapPct = Math.min(
    100,
    Math.round((telemetry.memory.heapUsedMb / Math.max(1, telemetry.memory.heapTotalMb)) * 100),
  );
  const endpoints = overview.apiMetrics.endpoints;
  const avgOverallLatency =
    endpoints.length > 0
      ? Math.round(
          (endpoints.reduce((acc, e) => acc + e.avgLatencyMs, 0) / endpoints.length) * 10,
        ) / 10
      : 0;
  const healthyGateways = overview.gateways.filter((g) => g.status === 'Healthy').length;
  const errorRate =
    overview.apiMetrics.totalRequests > 0
      ? ((overview.apiMetrics.totalErrors / overview.apiMetrics.totalRequests) * 100).toFixed(1)
      : '0.0';

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div className="page-title-badge" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M3 12h4l3-8 4 16 3-8h4" />
            </svg>
          </div>
          <div>
            <h1 className="page-title">{t.dashboard.title}</h1>
            <p className="page-subtitle">{t.dashboard.subtitle}</p>
          </div>
        </div>
        <span className="badge badge-approved">
          <span className="pulse-dot" />
          Live · 1s
        </span>
      </div>

      {/* 4 Clean Text-Only KPI Stat Cards (Unified Gradient) */}
      <div className="kpi-grid-4">
        <div className="card kpi-stat-card">
          <div className="kpi-stat-header">
            <span className="kpi-label">{t.dashboard.apiStatus}</span>
            <span className="kpi-icon mono">API</span>
          </div>
          <div
            className="kpi-stat-value"
            style={{
              color:
                overview.serviceStatus === 'Healthy'
                  ? 'var(--status-ok)'
                  : 'var(--status-err)',
            }}
          >
            {overview.serviceStatus === 'Healthy'
              ? t.dashboard.healthyLabel
              : t.dashboard.degradedLabel}
          </div>
          <div className="kpi-stat-meta">
            <span>
              {overview.apiMetrics.totalRequests.toLocaleString()} {t.dashboard.reqLabel} ·{' '}
              {overview.apiMetrics.totalErrors.toLocaleString()} {t.dashboard.errLabel}
            </span>
            <span className="mono">{errorRate}% err</span>
          </div>
        </div>

        <div className="card kpi-stat-card">
          <div className="kpi-stat-header">
            <span className="kpi-label">{t.dashboard.activeUsers}</span>
            <span className="kpi-icon mono">USR</span>
          </div>
          <div className="kpi-stat-value tabular">{totalPlatformUsers.toLocaleString()}</div>
          <div className="kpi-stat-meta">
            <span>
              {activePassengers.toLocaleString()} {t.dashboard.passengersShort} ·{' '}
              {staffCount.toLocaleString()} {t.dashboard.staffShort}
            </span>
            <span className="mono">7 roles</span>
          </div>
        </div>

        <div className="card kpi-stat-card">
          <div className="kpi-stat-header">
            <span className="kpi-label">{t.dashboard.activeDrivers}</span>
            <span className="kpi-icon mono">DRV</span>
          </div>
          <div className="kpi-stat-value tabular">{activeDrivers.toLocaleString()}</div>
          <div className="kpi-stat-meta">
            <span>{t.dashboard.nidShare}</span>
            <span className="mono">{driverSharePct}% share</span>
          </div>
        </div>

        <div className="card kpi-stat-card">
          <div className="kpi-stat-header">
            <span className="kpi-label">{t.dashboard.avgResponse}</span>
            <span className="kpi-icon mono">LAT</span>
          </div>
          <div className="kpi-stat-value tabular">{avgOverallLatency} ms</div>
          <div className="kpi-stat-meta">
            <span>
              {t.dashboard.uptime} {telemetry.uptimeSeconds.toLocaleString()}s
            </span>
            <span className="mono">
              {healthyGateways}/{overview.gateways.length} GW
            </span>
          </div>
        </div>
      </div>

      {/* Runtime & DB + 7-Role Donut Chart */}
      <div className="two-col-grid">
        <div className="card">
          <div className="card-header-row">
            <h2 style={{ fontSize: '0.98rem' }}>{t.dashboard.runtimeTitle}</h2>
            <span
              className={`badge ${
                telemetry.database.status === 'Healthy' ? 'badge-approved' : 'badge-flagged'
              } mono`}
            >
              <span className="pulse-dot" />
              {telemetry.database.status === 'Healthy'
                ? t.dashboard.healthyLabel
                : t.dashboard.degradedLabel}{' '}
              · {telemetry.database.latencyMs}ms
            </span>
          </div>
          <div style={{ display: 'grid', gap: 16, fontSize: '0.85rem' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ color: 'var(--ink-secondary)' }}>
                  {t.dashboard.heapMemory} ({telemetry.memory.heapUsedMb} /{' '}
                  {telemetry.memory.heapTotalMb} MB)
                </span>
                <strong className="mono">{heapPct}%</strong>
              </div>
              <div className="meter-track" style={{ height: 8 }}>
                <div
                  className={`meter-fill ${heapPct > 85 ? 'danger' : heapPct > 70 ? 'amber' : ''}`}
                  style={{ width: `${heapPct}%` }}
                />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div className="sub-tile">
                <div style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                  {t.dashboard.nodeRuntime}
                </div>
                <div className="mono" style={{ fontWeight: 700, marginTop: 4 }}>{telemetry.nodeVersion}</div>
              </div>
              <div className="sub-tile">
                <div style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                  {t.dashboard.processRss}
                </div>
                <div className="mono" style={{ fontWeight: 700, marginTop: 4 }}>{telemetry.memory.rssMb} MB</div>
              </div>
              <div className="sub-tile">
                <div style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                  {t.dashboard.activeSeatLocks}
                </div>
                <div className="mono" style={{ fontWeight: 700, marginTop: 4 }}>
                  {overview.activeSeatLocks} {t.dashboard.lockedLabel}
                </div>
              </div>
              <div className="sub-tile">
                <div style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                  {t.dashboard.uptime}
                </div>
                <div className="mono" style={{ fontWeight: 700, marginTop: 4 }}>{telemetry.uptimeSeconds}s</div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header-row">
            <h2 style={{ fontSize: '0.98rem' }}>{t.dashboard.roleDistributionTitle}</h2>
            <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
              {t.dashboard.totalLabel}: {totalPlatformUsers}
            </span>
          </div>

          <div className="donut-layout">
            <RoleDonutChart
              roleCounts={overview.roleCounts}
              total={totalPlatformUsers}
              totalLabel={t.dashboard.totalLabel}
            />

            <div className="donut-legend">
              {Object.entries(overview.roleCounts).map(([roleKey, count]) => {
                const pct = ((count / totalAccounts) * 100).toFixed(1);
                const color = ROLE_COLORS[roleKey] ?? '#147d70';
                return (
                  <div key={roleKey} className="donut-legend-row">
                    <span className="mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.78rem' }}>
                      <span style={{ width: 9, height: 9, borderRadius: 999, background: color, display: 'inline-block' }} />
                      {t.roles[roleKey] ?? roleKey}
                    </span>
                    <span className="mono tabular" style={{ display: 'inline-flex', gap: 12, fontSize: '0.79rem' }}>
                      <strong>{count}</strong>
                      <span style={{ color: 'var(--ink-muted)', minWidth: 42, textAlign: 'right' }}>
                        {pct}%
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* API Endpoint Latency (Numbers in Profile column instead of graphs) */}
      <div tabIndex={0} role="region" aria-labelledby="latency-cap" className="table-wrapper">
        <table>
          <caption
            id="latency-cap"
            style={{ textAlign: 'left', padding: '14px 16px', fontWeight: 700 }}
          >
            {t.dashboard.latencyTableTitle}
          </caption>
          <thead>
            <tr>
              <th>{t.dashboard.routeGroup}</th>
              <th>{t.dashboard.requests}</th>
              <th>{t.dashboard.avgLatency}</th>
              <th>{t.dashboard.profileCol}</th>
              <th>{t.dashboard.lastStatus}</th>
            </tr>
          </thead>
          <tbody>
            {endpoints.map((ep) => {
              const errPct =
                ep.requestCount > 0
                  ? ((ep.errorCount / ep.requestCount) * 100).toFixed(1)
                  : '0.0';
              return (
                <tr key={ep.routeGroup}>
                  <td className="mono">{ep.routeGroup}</td>
                  <td className="tabular mono">
                    {ep.requestCount}
                    {ep.errorCount > 0 && (
                      <span style={{ color: 'var(--status-err)', marginLeft: 6 }}>
                        ({ep.errorCount} {t.dashboard.errLabel})
                      </span>
                    )}
                  </td>
                  <td className="mono tabular">{ep.avgLatencyMs} ms</td>
                  <td className="mono tabular">
                    <span className="latency-profile-nums">
                      <span>
                        Max: <strong>{ep.maxLatencyMs} ms</strong>
                      </span>
                      <span style={{ color: 'var(--border-strong)' }}>·</span>
                      <span
                        style={{
                          color: ep.errorCount > 0 ? 'var(--status-err)' : 'var(--status-ok)',
                        }}
                      >
                        Err: <strong>{errPct}%</strong>
                      </span>
                    </span>
                  </td>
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
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
