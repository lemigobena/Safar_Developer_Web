import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchServicesHealth } from '../api/services.api';
import type { Language, ServiceHealthInfo } from '../types';
import './ServicesPage.css';

function ServiceIcon({ kind }: { kind: ServiceHealthInfo['kind'] }) {
  const common = {
    width: 16,
    height: 16,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  if (kind === 'Backend') {
    return (
      <svg {...common}>
        <rect x="2" y="3" width="20" height="8" rx="2" />
        <rect x="2" y="13" width="20" height="8" rx="2" />
        <path d="M6 7h.01M6 17h.01" />
      </svg>
    );
  }
  if (kind === 'Database') {
    return (
      <svg {...common}>
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
      </svg>
    );
  }
  if (kind === 'Mobile App') {
    return (
      <svg {...common}>
        <rect x="6" y="2" width="12" height="20" rx="2.5" />
        <path d="M12 18h.01" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

export function ServicesPage(_props: { lang: Language }) {
  const { data, isError } = useQuery({
    queryKey: ['services-health'],
    queryFn: fetchServicesHealth,
    refetchInterval: 1000,
    placeholderData: keepPreviousData,
  });

  const services: ServiceHealthInfo[] = data?.services ?? [];
  const total = data?.summary.total ?? services.length;
  const healthyCount = data?.summary.healthy ?? 0;
  const downCount = data?.summary.down ?? 0;

  return (
    <div className="svc-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Services</h1>
          <p className="page-subtitle">
            Live health status of the backend, database, web frontends, and mobile clients
          </p>
        </div>
        <div className="svc-header-badges">
          <span className={`badge ${!isError && downCount === 0 ? 'badge-approved' : 'badge-flagged'}`}>
            {healthyCount}/{total} Healthy
          </span>
          <span className="badge badge-approved">
            <span className="pulse-dot" />
            Live · 1s
          </span>
        </div>
      </div>

      {isError && (
        <div className="alert-banner alert-error" role="alert">
          <span>Unable to reach the backend service health endpoint. Backend may be down.</span>
        </div>
      )}

      <div className="svc-cards-grid">
        {services.length === 0 ? (
          <div className="card" style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--ink-muted)' }}>
            Checking services...
          </div>
        ) : (
          services.map((svc) => {
            const isUp = svc.status === 'Healthy';
            return (
              <article
                key={svc.id}
                className={`card svc-card${isUp ? '' : ' is-down'}`}
              >
                <div className="svc-card-top">
                  <div className="svc-card-title-group">
                    <span className="svc-icon">
                      <ServiceIcon kind={svc.kind} />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <h2 className="svc-name">{svc.name}</h2>
                      <div className="svc-kind">{svc.kind}</div>
                    </div>
                  </div>
                  <span className={`svc-status-pill ${isUp ? 'up' : 'down'}`}>
                    <span className="svc-dot" aria-hidden="true" />
                    {isUp ? 'Healthy' : 'Down'}
                  </span>
                </div>

                <div className="svc-rows">
                  <div className="svc-row">
                    <span className="svc-row-k">Port</span>
                    <span className="svc-row-v mono">{svc.port ?? 'Client'}</span>
                  </div>
                  <div className="svc-row">
                    <span className="svc-row-k">Latency</span>
                    <span className="svc-row-v mono">
                      {svc.latencyMs !== null ? `${svc.latencyMs} ms` : '—'}
                    </span>
                  </div>
                  <div className="svc-row">
                    <span className="svc-row-k">Status Code</span>
                    <span className="svc-row-v mono">
                      {svc.httpStatus !== null ? svc.httpStatus : isUp ? 'TCP' : 'ERR'}
                    </span>
                  </div>
                  <div className="svc-row">
                    <span className="svc-row-k">Checked</span>
                    <span className="svc-row-v mono">
                      {new Date(svc.lastCheckedAt).toLocaleTimeString()}
                    </span>
                  </div>
                </div>

                {isUp ? (
                  svc.note && <div className="svc-note">{svc.note}</div>
                ) : (
                  <div className="svc-error">
                    Down{svc.error ? ` — ${svc.error}` : ''}
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
