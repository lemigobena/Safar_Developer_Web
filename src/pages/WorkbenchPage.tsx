import { useEffect, useState, type FormEvent } from 'react';
import {
  fetchSmsOutbox,
  simulateUssdSession,
  triggerSeatLockSweep,
  verifyGatewayWebhook,
} from '../api/system.api';
import { TRANSLATIONS } from '../i18n/translations';
import type {
  Language,
  SeatLockSweepResult,
  SimulatedSmsItem,
  UssdSimResponse,
  WebhookVerifyResult,
} from '../types';

const DEFAULT_WEBHOOK_JSON = JSON.stringify(
  {
    txRef: 'SFR-TX-DEMO01',
    providerRef: 'TB-DEMO-991',
    status: 'PAID',
    amount: 650,
    currency: 'ETB',
  },
  null,
  2,
);

export function WorkbenchPage({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];

  // 1. Job Runner state
  const [sweepResult, setSweepResult] = useState<SeatLockSweepResult | null>(null);
  const [sweeping, setSweeping] = useState(false);

  // 2. USSD Simulator state
  const [ussdPhone, setUssdPhone] = useState('+251911000001');
  const [ussdSessionId, setUssdSessionId] = useState(
    () => `sim-${Date.now().toString(36)}`,
  );
  const [ussdText, setUssdText] = useState('');
  const [ussdResult, setUssdResult] = useState<UssdSimResponse | null>(null);
  const [ussdError, setUssdError] = useState<string | null>(null);
  const [ussdBusy, setUssdBusy] = useState(false);

  // 3. SMS Outbox state
  const [smsOutbox, setSmsOutbox] = useState<SimulatedSmsItem[]>([]);

  // 4. Webhook Verifier state
  const [provider, setProvider] = useState<'TELEBIRR' | 'CBE_BIRR'>('TELEBIRR');
  const [rawPayload, setRawPayload] = useState(DEFAULT_WEBHOOK_JSON);
  const [customSig, setCustomSig] = useState('');
  const [verifyResult, setVerifyResult] = useState<WebhookVerifyResult | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetchSmsOutbox().then((msgs) => {
      if (!cancelled) {
        setSmsOutbox(msgs);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRunSweep = async () => {
    setSweeping(true);
    try {
      const res = await triggerSeatLockSweep();
      setSweepResult(res);
    } finally {
      setSweeping(false);
    }
  };

  const runUssd = async (inputText: string) => {
    setUssdBusy(true);
    setUssdError(null);
    try {
      const res = await simulateUssdSession({
        sessionId: ussdSessionId,
        phoneNumber: ussdPhone,
        text: inputText,
      });
      setUssdResult(res);
      setUssdText(inputText);
      const msgs = await fetchSmsOutbox();
      setSmsOutbox(msgs);
    } catch (err) {
      setUssdError(err instanceof Error ? err.message : 'USSD simulation failed');
    } finally {
      setUssdBusy(false);
    }
  };

  const handleUssdSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runUssd(ussdText);
  };

  const handleResetUssd = () => {
    setUssdSessionId(`sim-${Date.now().toString(36)}`);
    setUssdText('');
    setUssdResult(null);
    setUssdError(null);
  };

  const handleRefreshSms = async () => {
    const msgs = await fetchSmsOutbox();
    setSmsOutbox(msgs);
  };

  const handleVerifyWebhook = async (e: FormEvent) => {
    e.preventDefault();
    setVerifyError(null);
    try {
      const res = await verifyGatewayWebhook({
        provider,
        rawPayload,
        ...(customSig.trim() ? { signature: customSig.trim() } : {}),
      });
      setVerifyResult(res);
    } catch (err) {
      setVerifyError(err instanceof Error ? err.message : 'Webhook verification failed');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t.workbench.title}</h1>
          <p className="page-subtitle">{t.workbench.subtitle}</p>
        </div>
      </div>

      <div className="workbench-grid">
        {/* Card 1: Seat-Lock Expiry Sweeper */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h2 style={{ fontSize: '1rem' }}>{t.workbench.sweepCardTitle}</h2>
            <span className="badge badge-locked">10m TTL Cron</span>
          </div>
          <p style={{ fontSize: '0.84rem', color: '#475569', marginBottom: 14 }}>
            Manually triggers <span className="mono">expireStaleSeatLocks()</span> to release expired seat holds and write an audited <span className="mono">DEVELOPER_SEAT_LOCK_SWEEP_TRIGGERED</span> event.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            disabled={sweeping}
            onClick={() => void handleRunSweep()}
          >
            {t.workbench.sweepButton}
          </button>
          {sweepResult && (
            <div className="alert-banner alert-success" style={{ marginTop: 14, marginBottom: 0 }}>
              <div>
                <strong>Expired Holds:</strong> <span className="mono">{sweepResult.expiredCount}</span>
                <div className="mono" style={{ fontSize: '0.76rem' }}>
                  Executed {new Date(sweepResult.executedAt).toLocaleString()}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Card 2: Interactive *842# USSD Simulator */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h2 style={{ fontSize: '1rem' }}>{t.workbench.ussdTitle}</h2>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleResetUssd}>
              {t.workbench.ussdReset}
            </button>
          </div>
          {ussdError && (
            <div className="alert-banner alert-error" role="alert">
              <span>{ussdError}</span>
            </div>
          )}
          <div className="ussd-screen" style={{ marginBottom: 12 }}>
            {ussdResult
              ? `[${ussdResult.type}] (${ussdResult.lang ?? 'MENU'})\n${ussdResult.message}`
              : 'Dial *842# or click "Main Menu" below to start a live USSD session...'}
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
            {[
              { label: 'Main Menu', value: '' },
              { label: 'EN (1)', value: '1' },
              { label: 'AM (2)', value: '2' },
              { label: 'AO (3)', value: '3' },
              { label: 'Routes (1*1)', value: '1*1' },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                className="btn btn-outline btn-sm"
                disabled={ussdBusy}
                onClick={() => void runUssd(chip.value)}
              >
                {chip.label}
              </button>
            ))}
          </div>
          <form onSubmit={handleUssdSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8 }}>
            <input
              aria-label="Phone number"
              value={ussdPhone}
              onChange={(e) => setUssdPhone(e.target.value)}
              placeholder="+251911000001"
            />
            <input
              aria-label="USSD text path"
              value={ussdText}
              onChange={(e) => setUssdText(e.target.value)}
              placeholder="e.g. 1*1*1"
            />
            <button type="submit" className="btn btn-amber" disabled={ussdBusy}>
              {t.workbench.ussdSend}
            </button>
          </form>
        </div>

        {/* Card 3: Mobile Money HMAC-SHA256 Verifier */}
        <div className="card">
          <h2 style={{ fontSize: '1rem', marginBottom: 12 }}>{t.workbench.webhookTitle}</h2>
          {verifyError && (
            <div className="alert-banner alert-error" role="alert">
              <span>{verifyError}</span>
            </div>
          )}
          <form onSubmit={handleVerifyWebhook}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 10 }}>
              <div className="form-group">
                <label htmlFor="wb-provider">Provider</label>
                <select
                  id="wb-provider"
                  value={provider}
                  onChange={(e) => setProvider(e.target.value as 'TELEBIRR' | 'CBE_BIRR')}
                >
                  <option value="TELEBIRR">TELEBIRR</option>
                  <option value="CBE_BIRR">CBE_BIRR</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="wb-sig">Optional Signature (leave blank to auto-sign)</label>
                <input
                  id="wb-sig"
                  className="mono"
                  placeholder="hex or sha256=..."
                  value={customSig}
                  onChange={(e) => setCustomSig(e.target.value)}
                />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="wb-payload">Webhook JSON Payload</label>
              <textarea
                id="wb-payload"
                rows={6}
                className="mono"
                value={rawPayload}
                onChange={(e) => setRawPayload(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              {t.workbench.webhookVerifyBtn}
            </button>
          </form>
          {verifyResult && (
            <div style={{ marginTop: 14 }}>
              <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                <span className={`badge ${verifyResult.signatureValid ? 'badge-approved' : 'badge-flagged'}`}>
                  HMAC: {verifyResult.signatureValid ? 'Valid' : 'Invalid'}
                </span>
                <span className={`badge ${verifyResult.payloadValid ? 'badge-approved' : 'badge-flagged'}`}>
                  Schema: {verifyResult.payloadValid ? 'Valid' : 'Invalid'}
                </span>
              </div>
              <pre className="json-pre">
                {JSON.stringify(
                  {
                    expectedSignature: verifyResult.expectedSignature,
                    normalized: verifyResult.normalized,
                    issues: verifyResult.issues,
                  },
                  null,
                  2,
                )}
              </pre>
            </div>
          )}
        </div>

        {/* Card 4: Simulated Multilingual SMS Outbox */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h2 style={{ fontSize: '1rem' }}>{t.workbench.smsTitle}</h2>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => void handleRefreshSms()}>
              {t.workbench.smsRefresh}
            </button>
          </div>
          {smsOutbox.length === 0 ? (
            <p style={{ fontSize: '0.84rem', color: '#64748B' }}>
              No simulated SMS messages dispatched yet in this server process. Trigger a *842# booking or webhook confirmation to inspect localized EN/AM/AO receipts here.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 360, overflowY: 'auto' }}>
              {smsOutbox.map((sms) => (
                <div
                  key={sms.providerMessageId}
                  style={{
                    border: '1px solid var(--safar-border)',
                    borderRadius: 8,
                    padding: 12,
                    background: '#F8FAFC',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span className="mono" style={{ fontSize: '0.8rem', fontWeight: 700 }}>{sms.to}</span>
                    <span className="badge badge-boarding">{sms.lang}</span>
                  </div>
                  <p style={{ fontSize: '0.84rem', marginBottom: 4 }}>{sms.message}</p>
                  <div className="mono" style={{ fontSize: '0.72rem', color: '#64748B' }}>
                    {sms.providerMessageId} · {new Date(sms.sentAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
