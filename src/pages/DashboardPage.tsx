import { useEffect, useState } from 'react';
import {
  FALLBACK_DIAGNOSTICS,
  FALLBACK_RUNTIME,
  fetchDiagnosticsOverview,
  fetchRuntimeTelemetry,
} from '../api/system.api';
import { TRANSLATIONS } from '../i18n/translations';
import type {
  DiagnosticsOverview,
  Language,
  RuntimeTelemetry,
  TopLevelManager,
} from '../types';

interface DashboardPageProps {
  lang: Language;
  managers: TopLevelManager[];
}

const ROLE_COLORS: Record<string, string> = {
  DEVELOPER: '#6366F1',
  FEDERAL_MANAGER: '#A855F7',
  REGIONAL_MANAGER: '#10B981',
  STATION_MANAGER: '#3B82F6',
  STATION_OPERATOR: '#06B6D4',
  DRIVER: '#F59E0B',
  PASSENGER: '#2DD4BF',
};

function SparkArea({
  id,
  color,
  points,
}: {
  id: string;
  color: string;
  points: number[];
}) {
  const w = 132;
  const h = 44;
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const span = Math.max(1, max - min);

  const coords = points.map((val, idx) => {
    const x = (idx / Math.max(1, points.length - 1)) * w;
    const y = h - 5 - ((val - min) / span) * (h - 12);
    return { x, y };
  });

  const linePath = coords
    .map((pt, idx) => {
      if (idx === 0) return `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      const prev = coords[idx - 1]!;
      const cx = ((prev.x + pt.x) / 2).toFixed(1);
      return `C ${cx} ${prev.y.toFixed(1)}, ${cx} ${pt.y.toFixed(1)}, ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const areaPath = `${linePath} L ${w} ${h} L 0 ${h} Z`;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={w}
      height={h}
      className="kpi-spark-svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`grad-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.34" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#grad-${id})`} />
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function WaveSparkline({ color, seed }: { color: string; seed: number }) {
  const w = 136;
  const h = 24;
  const pts = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const wave = Math.sin(i * 1.35 + seed) * 0.4 + 0.5;
    const x = (i / 6) * w;
    const y = h - 4 - wave * (h - 8);
    return { x, y };
  });

  const d = pts
    .map((pt, idx) => {
      if (idx === 0) return `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      const prev = pts[idx - 1]!;
      const cx = ((prev.x + pt.x) / 2).toFixed(1);
      return `C ${cx} ${prev.y.toFixed(1)}, ${cx} ${pt.y.toFixed(1)}, ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true">
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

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
              stroke={ROLE_COLORS[roleKey] ?? '#2DD4BF'}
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
  const [overview, setOverview] = useState<DiagnosticsOverview>(FALLBACK_DIAGNOSTICS);
  const [telemetry, setTelemetry] = useState<RuntimeTelemetry>(FALLBACK_RUNTIME);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([fetchDiagnosticsOverview(), fetchRuntimeTelemetry()]).then(
      ([diagRes, rtRes]) => {
        if (!cancelled) {
          setOverview(diagRes.overview);
          setTelemetry(rtRes.telemetry);
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRefresh = async () => {
    setLoading(true);
    try {
      const [diagRes, rtRes] = await Promise.all([
        fetchDiagnosticsOverview(),
        fetchRuntimeTelemetry(),
      ]);
      setOverview(diagRes.overview);
      setTelemetry(rtRes.telemetry);
    } finally {
      setLoading(false);
    }
  };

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
        <button
          type="button"
          className="btn btn-outline"
          disabled={loading}
          onClick={() => void handleRefresh()}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="23 4 23 10 17 10" />
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
          </svg>
          {loading ? t.dashboard.refreshing : t.dashboard.refresh}
        </button>
      </div>

      {/* 4 Sparkline KPI Cards */}
      <div className="kpi-grid-4">
        <div className="card kpi-spark-card kpi-glow-emerald">
          <div className="kpi-top">
            <span className="kpi-label">{t.dashboard.apiStatus}</span>
            <span className="kpi-icon mono">API</span>
          </div>
          <div className="kpi-spark-body">
            <div>
              <div className="kpi-value" style={{ color: 'var(--status-ok)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>
                  {overview.serviceStatus === 'Healthy'
                    ? t.dashboard.healthyLabel
                    : t.dashboard.degradedLabel}
                </span>
              </div>
              <div className="kpi-hint mono">
                {overview.apiMetrics.totalRequests} {t.dashboard.reqLabel} ·{' '}
                {overview.apiMetrics.totalErrors} {t.dashboard.errLabel}
              </div>
            </div>
            <SparkArea id="status" color="#10B981" points={[22, 26, 24, 32, 30, 38, 42]} />
          </div>
        </div>

        <div className="card kpi-spark-card kpi-glow-cyan">
          <div className="kpi-top">
            <span className="kpi-label">{t.dashboard.activeUsers}</span>
            <span className="kpi-icon mono" style={{ color: '#38BDF8' }}>USR</span>
          </div>
          <div className="kpi-spark-body">
            <div>
              <div className="kpi-value tabular">{totalPlatformUsers.toLocaleString()}</div>
              <div className="kpi-hint mono">
                {activePassengers} {t.dashboard.passengersShort} · {staffCount} {t.dashboard.staffShort}
              </div>
            </div>
            <SparkArea id="users" color="#38BDF8" points={[18, 24, 22, 29, 34, 31, 44]} />
          </div>
        </div>

        <div className="card kpi-spark-card kpi-glow-amber">
          <div className="kpi-top">
            <span className="kpi-label">{t.dashboard.activeDrivers}</span>
            <span className="kpi-icon mono" style={{ color: '#F59E0B' }}>DRV</span>
          </div>
          <div className="kpi-spark-body">
            <div>
              <div className="kpi-value tabular">{activeDrivers.toLocaleString()}</div>
              <div className="kpi-hint mono">
                {t.dashboard.nidShare} · {driverSharePct}%
              </div>
            </div>
            <SparkArea id="drivers" color="#F59E0B" points={[14, 17, 15, 22, 26, 24, 33]} />
          </div>
        </div>

        <div className="card kpi-spark-card kpi-glow-violet">
          <div className="kpi-top">
            <span className="kpi-label">{t.dashboard.avgResponse}</span>
            <span className="kpi-icon mono" style={{ color: '#A78BFA' }}>LAT</span>
          </div>
          <div className="kpi-spark-body">
            <div>
              <div className="kpi-value tabular">{avgOverallLatency} ms</div>
              <div className="kpi-hint mono">
                {t.dashboard.uptime} {telemetry.uptimeSeconds}s
              </div>
            </div>
            <SparkArea id="latency" color="#A78BFA" points={[28, 22, 26, 21, 24, 19, 25]} />
          </div>
        </div>
      </div>

      {/* Runtime & DB + 7-Role Donut Chart */}
      <div className="two-col-grid">
        <div className="card">
          <div className="card-header-row">
            <h2 style={{ fontSize: '0.98rem' }}>{t.dashboard.runtimeTitle}</h2>
            <span className="badge badge-approved mono">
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
                const color = ROLE_COLORS[roleKey] ?? '#2DD4BF';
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

      {/* API Endpoint Latency */}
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
            {endpoints.map((ep, idx) => {
              const waveColors = ['#2DD4BF', '#38BDF8', '#A78BFA', '#10B981', '#F59E0B', '#60A5FA'];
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
                  <td>
                    <WaveSparkline
                      color={waveColors[idx % waveColors.length]!}
                      seed={idx * 1.4 + ep.avgLatencyMs * 0.05}
                    />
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
