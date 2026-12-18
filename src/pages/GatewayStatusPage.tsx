import { useEffect, useState } from 'react';
import { fetchGatewayHealth, GATEWAYS } from '../api/system.api';
import { TRANSLATIONS } from '../i18n/translations';
import type { GatewayHealth, Language } from '../types';

export function GatewayStatusPage({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];
  const [gateways, setGateways] = useState<GatewayHealth[]>(GATEWAYS);
  const [simulateTimeout, setSimulateTimeout] = useState(false);
  const [loading, setLoading] = useState(false);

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

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t.gateways.title}</h1>
          <p className="page-subtitle">{t.gateways.subtitle}</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-outline"
            disabled={loading}
            onClick={() => void handleRefresh()}
          >
            {t.gateways.refresh}
          </button>
          <button
            type="button"
            className={simulateTimeout ? 'btn btn-primary' : 'btn btn-amber'}
            onClick={() => setSimulateTimeout((prev) => !prev)}
          >
            {simulateTimeout ? t.gateways.resetProbe : t.gateways.simulateTimeout}
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        {gateways.map((g) => (
          <div key={g.id} className="card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 10,
              }}
            >
              <span
                className={`badge ${
                  g.status === 'Healthy' ? 'badge-approved' : 'badge-flagged'
                }`}
              >
                {g.status}
              </span>
              <span className="mono tabular" style={{ fontSize: '0.84rem' }}>
                {g.latencyMs}ms
              </span>
            </div>
            <h2 style={{ fontSize: '1rem', marginBottom: 6 }}>{g.name}</h2>
            <p style={{ fontSize: '0.84rem', color: '#475569', marginBottom: 4 }}>
              {t.gateways.modeLabel}: <strong className="mono">{g.mode}</strong>
            </p>
            {g.supportedLanguages && (
              <p style={{ fontSize: '0.82rem', color: '#475569', marginBottom: 4 }}>
                Languages: <span className="mono">{g.supportedLanguages.join(' | ')}</span>
              </p>
            )}
            {g.webhookConfigured !== undefined && (
              <p style={{ fontSize: '0.82rem', color: '#475569', marginBottom: 4 }}>
                HMAC Webhook:{' '}
                <span className="mono">{g.webhookConfigured ? 'Configured' : 'Missing'}</span>
              </p>
            )}
            <p style={{ fontSize: '0.76rem', color: '#64748B', marginTop: 8 }}>
              {t.gateways.checkedLabel}:{' '}
              <span className="mono">{new Date(g.lastCheckedAt).toLocaleString()}</span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
