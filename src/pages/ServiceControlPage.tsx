import { useEffect, useState } from 'react';
import {
  fetchManagedServices,
  startManagedService,
  stopManagedService,
} from '../api/operations.api';
import type {
  Language,
  ManagedServiceId,
  ManagedServiceView,
  ServiceStatusValue,
} from '../types';

function statusBadgeClass(status: ServiceStatusValue): string {
  if (status === 'Running') return 'badge-approved';
  if (status === 'API Paused') return 'badge-locked';
  return 'badge-flagged';
}

export function ServiceControlPage({ lang: _lang }: { lang: Language }) {
  const [services, setServices] = useState<ManagedServiceView[]>([]);
  const [operationalApiPaused, setOperationalApiPaused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ kind: 'success' | 'error' | 'warn'; text: string } | null>(
    null,
  );
  const [pendingConfirm, setPendingConfirm] = useState<{
    service: ManagedServiceView;
    mode: 'process' | 'api-gate';
  } | null>(null);

  const loadServices = async () => {
    setLoading(true);
    try {
      const data = await fetchManagedServices();
      setServices(data.services);
      setOperationalApiPaused(data.operationalApiPaused);
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to reach Backend Service Control API.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    void fetchManagedServices()
      .then((data) => {
        if (!cancelled) {
          setServices(data.services);
          setOperationalApiPaused(data.operationalApiPaused);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setBanner({
            kind: 'error',
            text:
              err instanceof Error
                ? err.message
                : 'Unable to reach Backend Service Control API.',
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const executeStop = async (service: ManagedServiceView, mode: 'process' | 'api-gate') => {
    setPendingConfirm(null);
    setBusyId(service.id);
    setBanner(null);
    try {
      const res = await stopManagedService(service.id, mode);
      setBanner({
        kind: res.status === 'Stopping' ? 'warn' : 'success',
        text: res.message,
      });
      if (service.id !== 'Safar_Backend' || mode === 'api-gate') {
        await loadServices();
      } else {
        setServices((prev) =>
          prev.map((s) =>
            s.id === 'Safar_Backend'
              ? { ...s, status: 'Stopped', running: false, canStopFromUi: false }
              : s,
          ),
        );
      }
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : `Failed to stop ${service.name}`,
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleStopClick = (service: ManagedServiceView, mode: 'process' | 'api-gate' = 'process') => {
    if (
      (service.id === 'Safar_Backend' && mode === 'process') ||
      service.id === 'PostgreSQL' ||
      service.id === 'Safar_Developer_Web'
    ) {
      setPendingConfirm({ service, mode });
      return;
    }
    void executeStop(service, mode);
  };

  const handleStart = async (serviceId: ManagedServiceId) => {
    setBusyId(serviceId);
    setBanner(null);
    try {
      const res = await startManagedService(serviceId);
      setBanner({ kind: 'success', text: res.message });
      await loadServices();
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : `Failed to start ${serviceId}`,
      });
    } finally {
      setBusyId(null);
    }
  };

  const infraServices = services.filter((s) => s.category !== 'frontend');
  const frontendServices = services.filter((s) => s.category === 'frontend');

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Service &amp; Infrastructure Control</h1>
          <p className="page-subtitle">
            Stop or start running Web frontends, Backend APIs, and the PostgreSQL 18 database
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline"
          disabled={loading}
          onClick={() => void loadServices()}
        >
          {loading ? 'Refreshing...' : 'Refresh Services'}
        </button>
      </div>

      {banner && (
        <div className={`alert-banner alert-${banner.kind}`} role="status">
          <span>{banner.text}</span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setBanner(null)}
          >
            ×
          </button>
        </div>
      )}

      {operationalApiPaused && (
        <div className="alert-banner alert-warn" role="status">
          <span>
            Operational Backend APIs are paused (503 SERVICE_STOPPED). Developer Console &amp;
            Database controls remain active.
          </span>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={busyId === 'Safar_Backend'}
            onClick={() => void handleStart('Safar_Backend')}
          >
            Resume Operational APIs
          </button>
        </div>
      )}

      {pendingConfirm && (
        <div className="alert-banner alert-warn" role="alert">
          <div>
            <strong>Confirm Stop: {pendingConfirm.service.name}</strong>
            <div style={{ fontSize: '0.82rem', marginTop: 2 }}>
              {pendingConfirm.service.id === 'Safar_Backend'
                ? 'This shuts down the Safar_Backend Express process gracefully. You will need to start it again from the terminal (`npm run dev`).'
                : pendingConfirm.service.id === 'PostgreSQL'
                  ? 'This stops the PostgreSQL Docker container (`db`). Operational queries will degrade until you click Start PostgreSQL.'
                  : 'This stops the Developer Web Vite server you are currently viewing.'}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setPendingConfirm(null)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => void executeStop(pendingConfirm.service, pendingConfirm.mode)}
            >
              Confirm Stop
            </button>
          </div>
        </div>
      )}

      <h2 style={{ fontSize: '1rem', marginBottom: 12 }}>Backend &amp; PostgreSQL Database</h2>
      <div className="kpi-grid" style={{ marginBottom: 24 }}>
        {infraServices.map((svc) => (
          <div
            key={svc.id}
            className={`card kpi-card ${svc.status === 'Running' ? '' : 'amber'}`}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className={`badge ${statusBadgeClass(svc.status)}`}>{svc.status}</span>
              <span className="mono" style={{ fontSize: '0.78rem', color: '#64748B' }}>
                Port {svc.ports[0] ?? svc.defaultPort}
              </span>
            </div>
            <h3 style={{ fontSize: '1rem', marginBottom: 4 }}>{svc.name}</h3>
            <p style={{ fontSize: '0.8rem', color: '#475569', marginBottom: 10 }}>
              {svc.note ?? svc.id}
            </p>
            {svc.pids.length > 0 && (
              <div className="mono" style={{ fontSize: '0.75rem', color: '#64748B', marginBottom: 10 }}>
                PID: {svc.pids.join(', ')}
              </div>
            )}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {svc.id === 'Safar_Backend' && (
                <>
                  {operationalApiPaused ? (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={busyId === svc.id}
                      onClick={() => void handleStart(svc.id)}
                    >
                      Resume APIs
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-amber btn-sm"
                      disabled={busyId === svc.id}
                      onClick={() => handleStopClick(svc, 'api-gate')}
                    >
                      Pause Operational APIs
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled={busyId === svc.id || !svc.running}
                    onClick={() => handleStopClick(svc, 'process')}
                  >
                    Stop Backend
                  </button>
                </>
              )}

              {svc.id === 'PostgreSQL' && (
                <>
                  {svc.running ? (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      disabled={busyId === svc.id}
                      onClick={() => handleStopClick(svc, 'process')}
                    >
                      {busyId === svc.id ? 'Stopping...' : 'Stop PostgreSQL'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={busyId === svc.id}
                      onClick={() => void handleStart(svc.id)}
                    >
                      {busyId === svc.id ? 'Starting...' : 'Start PostgreSQL'}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      <h2 style={{ fontSize: '1rem', marginBottom: 12 }}>Running Frontends (5 SAFAR Web Portals)</h2>
      <div tabIndex={0} role="region" aria-labelledby="fe-ctrl-cap" className="table-wrapper">
        <table>
          <caption id="fe-ctrl-cap" style={{ textAlign: 'left', padding: '12px 14px', fontWeight: 700 }}>
            Frontend Processes &amp; Portal API Gates ({frontendServices.length})
          </caption>
          <thead>
            <tr>
              <th>Frontend</th>
              <th>Status</th>
              <th>Port &amp; PID</th>
              <th>Details</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {frontendServices.map((svc) => (
              <tr key={svc.id}>
                <td>
                  <strong>{svc.name}</strong>
                  <div className="mono" style={{ fontSize: '0.76rem', color: '#64748B' }}>
                    {svc.id} {svc.isSelf ? '(Current UI)' : ''}
                  </div>
                </td>
                <td>
                  <span className={`badge ${statusBadgeClass(svc.status)}`}>{svc.status}</span>
                </td>
                <td className="mono" style={{ fontSize: '0.8rem' }}>
                  :{svc.ports[0] ?? svc.defaultPort}
                  {svc.pids.length > 0 && (
                    <div style={{ color: '#64748B' }}>PID {svc.pids.join(', ')}</div>
                  )}
                </td>
                <td style={{ fontSize: '0.82rem', color: '#475569' }}>{svc.note}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {svc.canStopFromUi && (
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={busyId === svc.id}
                        onClick={() => handleStopClick(svc, 'process')}
                      >
                        {busyId === svc.id ? 'Working...' : 'Stop'}
                      </button>
                    )}
                    {!svc.isSelf && svc.apiGateEnabled && (
                      <button
                        type="button"
                        className="btn btn-amber btn-sm"
                        disabled={busyId === svc.id}
                        onClick={() => handleStopClick(svc, 'api-gate')}
                      >
                        Gate API
                      </button>
                    )}
                    {(!svc.running || !svc.apiGateEnabled) && svc.canStartFromUi && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={busyId === svc.id}
                        onClick={() => void handleStart(svc.id)}
                      >
                        Start
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
