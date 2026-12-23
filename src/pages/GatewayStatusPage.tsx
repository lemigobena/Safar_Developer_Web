import { useEffect, useState } from 'react';
import { fetchGatewayHealth, GATEWAYS } from '../api/system.api';
import { readStorage, writeStorage } from '../utils/storage';
import { TRANSLATIONS } from '../i18n/translations';
import type { GatewayBucketStat, GatewayHealth, Language } from '../types';
import './GatewayStatusPage.css';

function GatewayIcon({ id, size = 18 }: { id: string; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  if (id === 'telebirr') {
    return (
      <svg {...common}>
        <rect x="6" y="2" width="12" height="20" rx="2.5" />
        <path d="M10 18h4" />
      </svg>
    );
  }
  if (id === 'cbe_birr') {
    return (
      <svg {...common}>
        <path d="M3 10h18" />
        <path d="M5 10v8" />
        <path d="M9.5 10v8" />
        <path d="M14.5 10v8" />
        <path d="M19 10v8" />
        <path d="M2 21h20" />
        <path d="M12 3L2 10h20L12 3z" />
      </svg>
    );
  }
  if (id === 'ussd_sms') {
    return (
      <svg {...common}>
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        <circle cx="8.5" cy="10" r="1" fill="currentColor" stroke="none" />
        <circle cx="12" cy="10" r="1" fill="currentColor" stroke="none" />
        <circle cx="15.5" cy="10" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
    </svg>
  );
}

function FailureTrendChart({
  history,
  failedLabel,
}: {
  history: GatewayBucketStat[];
  failedLabel: string;
}) {
  const w = 460;
  const h = 120;
  const padX = 16;
  const padY = 16;
  const innerW = w - padX * 2;
  const innerH = h - padY * 2;
  const maxFail = Math.max(1, ...history.map((b) => b.failed));

  const coords = history.map((b, idx) => {
    const x = padX + (idx / Math.max(1, history.length - 1)) * innerW;
    const y = padY + innerH - (b.failed / maxFail) * innerH;
    return { x, y, failed: b.failed, label: b.label };
  });

  const linePath = coords
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1]!.x.toFixed(1)} ${h - padY} L ${coords[0]!.x.toFixed(1)} ${h - padY} Z`
      : '';

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width="100%"
      height={h}
      style={{ display: 'block', flex: 1 }}
      role="img"
      aria-label={failedLabel}
    >
      <defs>
        <linearGradient id="gwp-fail-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F87171" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#F87171" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {[0, 0.5, 1].map((f) => {
        const y = padY + innerH * (1 - f);
        return (
          <line
            key={f}
            x1={padX}
            y1={y}
            x2={w - padX}
            y2={y}
            stroke="var(--border)"
            strokeDasharray="2 3"
            strokeWidth="1"
          />
        );
      })}
      {areaPath && <path d={areaPath} fill="url(#gwp-fail-grad)" />}
      {linePath && (
        <path
          d={linePath}
          fill="none"
          stroke="#F87171"
          strokeWidth="2.2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}
      {coords.map((pt) => (
        <circle
          key={pt.label}
          cx={pt.x}
          cy={pt.y}
          r={pt.failed > 0 ? 3.8 : 2.2}
          fill={pt.failed > 0 ? '#F87171' : 'var(--border-strong)'}
        >
          <title>{`${pt.label} — ${failedLabel}: ${pt.failed}`}</title>
        </circle>
      ))}
    </svg>
  );
}

function formatSuccessRate(succeeded: number, total: number): string {
  if (total <= 0) return '0.0%';
  const pct = (succeeded / total) * 100;
  return pct >= 99.9 && pct < 100 ? `${pct.toFixed(2)}%` : `${pct.toFixed(1)}%`;
}

const GATEWAYS_STATE_KEY = 'safar_dev_gateways_state';

export function GatewayStatusPage({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];
  const [initialGwState] = useState(() =>
    readStorage<{ selectedId?: string; simulateTimeout?: boolean }>(GATEWAYS_STATE_KEY, {}),
  );
  const [gateways, setGateways] = useState<GatewayHealth[]>(GATEWAYS);
  const [selectedId, setSelectedId] = useState<string>(initialGwState.selectedId ?? 'telebirr');
  const [simulateTimeout, setSimulateTimeout] = useState(
    Boolean(initialGwState.simulateTimeout),
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    writeStorage(GATEWAYS_STATE_KEY, { selectedId, simulateTimeout });
  }, [selectedId, simulateTimeout]);

  useEffect(() => {
    let cancelled = false;
    void fetchGatewayHealth(simulateTimeout).then((res) => {
      if (!cancelled) {
        setGateways(res.gateways);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [simulateTimeout]);

  const handleRefresh = async () => {
    setLoading(true);
    try {
      const res = await fetchGatewayHealth(simulateTimeout);
      setGateways(res.gateways);
    } finally {
      setLoading(false);
    }
  };

  const selectedGateway =
    gateways.find((g) => g.id === selectedId) ?? gateways[0];

  const healthyCount = gateways.filter((g) => g.status === 'Healthy').length;
  const totalRequestsAll = gateways.reduce(
    (sum, g) => sum + (g.stats?.totalRequests ?? 0),
    0,
  );
  const totalSucceededAll = gateways.reduce(
    (sum, g) => sum + (g.stats?.succeededRequests ?? 0),
    0,
  );
  const totalFailedAll = gateways.reduce(
    (sum, g) => sum + (g.stats?.failedRequests ?? 0),
    0,
  );
  const fleetSuccessRate =
    totalRequestsAll > 0
      ? `${((totalSucceededAll / totalRequestsAll) * 100).toFixed(2)}%`
      : '0.00%';

  const selectedStats = selectedGateway?.stats ?? {
    totalRequests: 0,
    succeededRequests: 0,
    failedRequests: 0,
    history: [],
  };
  const selectedIsDegraded = selectedGateway?.status === 'Degraded';
  const selectedSuccessPct =
    selectedStats.totalRequests > 0
      ? (selectedStats.succeededRequests / selectedStats.totalRequests) * 100
      : 0;
  const selectedFailPct = Math.max(0, 100 - selectedSuccessPct);

  const maxBarValue = Math.max(
    1,
    ...selectedStats.history.map((b) => b.succeeded),
  );
  const busiestHour = selectedStats.history.reduce(
    (best, cur) => (cur.succeeded > best.succeeded ? cur : best),
    selectedStats.history[0] ?? { label: '08:00', succeeded: 0, failed: 0 },
  );
  const peakFailureHour = selectedStats.history.reduce(
    (best, cur) => (cur.failed > best.failed ? cur : best),
    selectedStats.history[0] ?? { label: '01:00', succeeded: 0, failed: 0 },
  );

  return (
    <div className="gwp-page">
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div className="page-title-badge" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="3" width="20" height="8" rx="2" />
              <rect x="2" y="13" width="20" height="8" rx="2" />
              <path d="M6 7h.01M6 17h.01" />
            </svg>
          </div>
          <div>
            <h1 className="page-title">{t.gateways.title}</h1>
            <p className="page-subtitle">{t.gateways.subtitle}</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-outline"
            style={{
              borderColor: simulateTimeout ? 'var(--safar-amber)' : 'rgba(245, 158, 11, 0.45)',
              color: 'var(--safar-amber)',
            }}
            onClick={() => setSimulateTimeout((prev) => !prev)}
          >
            {simulateTimeout ? t.gateways.resetProbe : t.gateways.simulateTimeout}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={loading}
            onClick={() => void handleRefresh()}
          >
            {t.gateways.refresh}
          </button>
        </div>
      </div>

      {simulateTimeout && (
        <div className="alert-banner alert-warn" role="status">
          <span>{t.gateways.timeoutBanner}</span>
        </div>
      )}

      <div className="gwp-workbench">
        {/* LEFT SIDE: Spacious Clickable Gateway Button Cards */}
        <section className="card gwp-list-pane" aria-label={t.gateways.adaptersListTitle}>
          <div className="gwp-pane-head">
            <span className="gwp-pane-kicker">{t.gateways.adaptersListTitle}</span>
            <span className={`badge ${healthyCount === gateways.length ? 'badge-approved' : 'badge-flagged'}`}>
              {healthyCount}/{gateways.length} {t.gateways.healthy}
            </span>
          </div>

          <div className="gwp-btn-list" role="listbox" aria-label={t.gateways.adaptersListTitle}>
            {gateways.map((g) => {
              const isSelected = g.id === selectedGateway?.id;
              const isDegraded = g.status === 'Degraded';

              return (
                <button
                  key={g.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`gwp-card-btn${isSelected ? ' selected' : ''}${isDegraded ? ' degraded' : ''}`}
                  onClick={() => setSelectedId(g.id)}
                >
                  <div className="gwp-card-top">
                      <span className={`gwp-icon-tile gwp-tone-${g.id}`}>
                        <GatewayIcon id={g.id} size={18} />
                      </span>
                    <div className="gwp-card-body">
                      <div className="gwp-card-title">{t.gateways.names[g.id] ?? g.name}</div>
                      <span className="gwp-card-meta">
                        <span
                          className={`gwp-status-dot${isDegraded ? ' degraded' : ''}`}
                          title={isDegraded ? t.gateways.degraded : t.gateways.healthy}
                        />
                        <span className={`gwp-latency-pill${isDegraded ? ' degraded' : ''}`}>
                          {g.latencyMs} ms
                        </span>
                      </span>
                    </div>
                    <span className="gwp-chevron" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 18l6-6-6-6" />
                      </svg>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="gwp-footer">
            <div className="gwp-kv">
              <span className="gwp-k">{t.gateways.requestsLabel}</span>
              <span className="gwp-v">{totalRequestsAll.toLocaleString()}</span>
            </div>
            <div className="gwp-kv">
              <span className="gwp-k">{t.gateways.succeededLabel}</span>
              <span className="gwp-v ok">{totalSucceededAll.toLocaleString()}</span>
            </div>
            <div className="gwp-kv">
              <span className="gwp-k">{t.gateways.failedLabel}</span>
              <span className={`gwp-v${totalFailedAll > 0 ? ' err' : ''}`}>
                {totalFailedAll.toLocaleString()}
              </span>
            </div>
            <div className="gwp-kv end">
              <span className="gwp-k">{t.gateways.successRateLabel}</span>
              <span className="gwp-v">{fleetSuccessRate}</span>
            </div>
          </div>
        </section>

        {/* RIGHT SIDE: Full-Height Graphs & Telemetry for Selected Gateway */}
        {selectedGateway && (
          <section className="card gwp-graphs-pane" aria-label={t.gateways.names[selectedGateway.id] ?? selectedGateway.name}>
            <div className="gwp-inspector-head">
              <div className="gwp-inspector-title-row">
                <span
                  className="gwp-inline-icon"
                  style={selectedIsDegraded ? { color: '#F87171' } : undefined}
                >
                  <GatewayIcon id={selectedGateway.id} size={18} />
                </span>
                <h2 className="gwp-inspector-title">{t.gateways.names[selectedGateway.id] ?? selectedGateway.name}</h2>
                <span className={`badge ${selectedIsDegraded ? 'badge-flagged' : 'badge-approved'}`}>
                  {selectedIsDegraded ? t.gateways.degraded : t.gateways.healthy}
                </span>
              </div>

              <div className="gwp-inspector-specs">
                <span className="gwp-spec-item">
                  <span className="gwp-spec-k">{t.gateways.modeLabel}:</span>
                  <span className="gwp-spec-v">
                    {selectedGateway.mode === 'live' ? t.gateways.liveMode : t.gateways.simulatedMode}
                  </span>
                </span>
                {selectedGateway.webhookConfigured !== undefined && (
                  <span className="gwp-spec-item">
                    <span className="gwp-spec-k">{t.gateways.hmacLabel}:</span>
                    <span className="gwp-spec-v">
                      {selectedGateway.webhookConfigured ? t.gateways.configured : t.gateways.missing}
                    </span>
                  </span>
                )}
                {selectedGateway.supportedLanguages && (
                  <span className="gwp-spec-item">
                    <span className="gwp-spec-k">{t.gateways.languagesLabel}:</span>
                    <span className="gwp-spec-v mono">
                      {selectedGateway.supportedLanguages.join(' | ')}
                    </span>
                  </span>
                )}
                <span className="gwp-spec-item">
                  <span className="gwp-spec-k">{t.gateways.checkedLabel}:</span>
                  <span className="gwp-spec-v tabular">
                    {new Date(selectedGateway.lastCheckedAt).toLocaleString()}
                  </span>
                </span>
              </div>
            </div>

            <div className="gwp-charts-body">
              {/* Primary Graph: Explicit-height 12h Succeeded Bar Chart + Failed Badges */}
              <div className="gwp-chart-box primary">
                <div className="gwp-chart-head">
                  <span className="gwp-chart-title">{t.gateways.trafficTitle}</span>
                  <div className="gwp-chart-meta">
                    <span>
                      {t.gateways.requestsPerHourPrefix} {busiestHour.label}
                    </span>
                    <span className="gwp-legend-item">
                      <span
                        className="gwp-legend-swatch"
                        style={{ background: selectedIsDegraded ? '#F87171' : 'var(--safar-teal-bright)' }}
                      />
                      {t.gateways.succeededLabel}
                    </span>
                    <span className="gwp-legend-item">
                      <span className="gwp-legend-swatch" style={{ background: '#F87171' }} />
                      {t.gateways.failedLabel}
                    </span>
                  </div>
                </div>

                <div className="gwp-bar-scroll">
                  <div className="gwp-bar-matrix">
                    <div className="gwp-bar-stage">
                      <div className="gwp-gridline" style={{ top: '20%' }} />
                      <div className="gwp-gridline" style={{ top: '46%' }} />
                      <div className="gwp-gridline" style={{ top: '72%' }} />

                      <span className="gwp-axis-left">{t.gateways.succeededLabel}</span>
                      {selectedStats.history.map((bucket) => {
                        const barPx =
                          bucket.succeeded === 0
                            ? 2
                            : Math.max(
                                14,
                                Math.round((bucket.succeeded / maxBarValue) * 168),
                              );
                        return (
                          <div
                            key={bucket.label}
                            className="gwp-bar-col"
                            title={`${bucket.label} — ${t.gateways.succeededLabel}: ${bucket.succeeded}, ${t.gateways.failedLabel}: ${bucket.failed}`}
                          >
                            <span className="gwp-bar-value">{bucket.succeeded}</span>
                            <div
                              className={`gwp-bar-rect${selectedIsDegraded ? ' degraded' : ''}`}
                              style={{ height: `${barPx}px` }}
                            />
                          </div>
                        );
                      })}
                    </div>

                    <div className="gwp-meta-row">
                      <span>{t.gateways.hourLabel}</span>
                      {selectedStats.history.map((bucket) => (
                        <span key={bucket.label} className="gwp-hour-cell">
                          {bucket.label}
                        </span>
                      ))}
                    </div>

                    <div className="gwp-meta-row">
                      <span>{t.gateways.failedLabel}</span>
                      {selectedStats.history.map((bucket) => (
                        <span key={bucket.label} className="gwp-fail-cell">
                          {bucket.failed > 0 ? (
                            <span className="gwp-fail-pill">{bucket.failed}</span>
                          ) : (
                            <span className="gwp-fail-zero">0</span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Secondary Graphs: Failure Trend Line + Outcome Split Bar */}
              <div className="gwp-subgraphs">
                <div className="gwp-chart-box">
                  <div className="gwp-chart-head">
                    <span className="gwp-chart-title">{t.gateways.failureTrendTitle}</span>
                    <span className="gwp-chart-meta">
                      {t.gateways.peakLabel}: {peakFailureHour.failed} ({peakFailureHour.label})
                    </span>
                  </div>
                  <FailureTrendChart
                    history={selectedStats.history}
                    failedLabel={t.gateways.failedLabel}
                  />
                </div>

                <div className="gwp-chart-box">
                  <div className="gwp-chart-head">
                    <span className="gwp-chart-title">{t.gateways.outcomeSplitTitle}</span>
                    <span className="gwp-chart-meta mono">{selectedGateway.latencyMs} ms</span>
                  </div>

                  <div className="gwp-split-body">
                    <div className="gwp-split-bar" aria-hidden="true">
                      <div
                        className="gwp-ratio-ok"
                        style={{ width: `${selectedSuccessPct.toFixed(2)}%` }}
                      />
                      {selectedStats.failedRequests > 0 && (
                        <div
                          className="gwp-ratio-err"
                          style={{ width: `${Math.max(2, selectedFailPct).toFixed(2)}%` }}
                        />
                      )}
                    </div>

                    <div className="gwp-outcome-grid">
                      <div className="gwp-outcome-cell">
                        <span className="gwp-outcome-k">{t.gateways.requestsLabel}</span>
                        <strong className="gwp-outcome-v tabular">
                          {selectedStats.totalRequests.toLocaleString()}
                        </strong>
                      </div>
                      <div className="gwp-outcome-cell">
                        <span className="gwp-outcome-k">{t.gateways.successRateLabel}</span>
                        <strong className="gwp-outcome-v tabular">
                          {formatSuccessRate(selectedStats.succeededRequests, selectedStats.totalRequests)}
                        </strong>
                      </div>
                      <div className="gwp-outcome-cell">
                        <span className="gwp-outcome-k">{t.gateways.succeededLabel}</span>
                        <strong className="gwp-outcome-v ok tabular">
                          {selectedStats.succeededRequests.toLocaleString()}
                        </strong>
                      </div>
                      <div className="gwp-outcome-cell">
                        <span className="gwp-outcome-k">{t.gateways.failedLabel}</span>
                        <strong
                          className={`gwp-outcome-v tabular${selectedStats.failedRequests > 0 ? ' err' : ''}`}
                        >
                          {selectedStats.failedRequests.toLocaleString()}{' '}
                          <span className="gwp-outcome-pct">({selectedFailPct.toFixed(1)}%)</span>
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
