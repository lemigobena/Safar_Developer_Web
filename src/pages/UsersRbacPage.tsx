import { useRef, useState, type FormEvent } from 'react';
import type { ProvisionManagerPayload } from '../api/users.api';
import { TRANSLATIONS } from '../i18n/translations';
import type {
  Language,
  ManagedAccountRole,
  RegionOption,
  TopLevelManager,
} from '../types';

const RBAC_MATRIX = [
  { role: 'DEVELOPER', scope: 'Diagnostics, Gateways, Workbench, Top-Tier Provisioning, Audit RO' },
  { role: 'FEDERAL_MANAGER', scope: 'National MoL KPIs, Official Fares, 7 Reports, Audit RO' },
  { role: 'REGIONAL_MANAGER', scope: 'Regional Stations, Corridors, Station Manager Provisioning' },
  { role: 'STATION_MANAGER', scope: 'Operators, Drivers/Vehicles, Flagged Departure Corrections' },
  { role: 'STATION_OPERATOR', scope: 'Driver NID Registry, APR Checks, Walk-in Seats, Settlements' },
  { role: 'DRIVER', scope: 'Demand Split, Announce Trip, Manifest, Settlements' },
  { role: 'PASSENGER', scope: 'Trip Search, 10m Seat Hold, Mobile Money, QR Tickets' },
];

interface UsersRbacPageProps {
  lang: Language;
  managers: TopLevelManager[];
  regions: RegionOption[];
  onProvision: (payload: ProvisionManagerPayload) => Promise<void>;
  onToggleStatus: (
    id: string,
    role: ManagedAccountRole,
    nextActive: boolean,
  ) => Promise<void>;
  onUnlock: (id: string, role: ManagedAccountRole) => Promise<void>;
}

export function UsersRbacPage({
  lang,
  managers,
  regions,
  onProvision,
  onToggleStatus,
  onUnlock,
}: UsersRbacPageProps) {
  const t = TRANSLATIONS[lang];
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [roleFilter, setRoleFilter] = useState<'ALL' | ManagedAccountRole>('ALL');
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<ManagedAccountRole>('RegionalManager');
  const [regionId, setRegionId] = useState(regions[0]?.id ?? '');
  const [preferredLang, setPreferredLang] = useState<Language>('EN');
  const [error, setError] = useState<string | null>(null);
  const [actionBanner, setActionBanner] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [renderTime] = useState(() => Date.now());

  const q = search.trim().toLowerCase();
  const visibleManagers = managers.filter((m) => {
    if (roleFilter !== 'ALL' && m.role !== roleFilter) return false;
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.phone.toLowerCase().includes(q) ||
      m.scope.toLowerCase().includes(q)
    );
  });

  const handleToggle = async (
    id: string,
    targetRole: ManagedAccountRole,
    nextActive: boolean,
  ) => {
    setActionBanner(null);
    try {
      await onToggleStatus(id, targetRole, nextActive);
      setActionBanner({
        kind: 'success',
        text: `Account status updated to ${nextActive ? 'Active' : 'Suspended'}.`,
      });
    } catch (err) {
      setActionBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to update account status',
      });
    }
  };

  const handleUnlock = async (id: string, targetRole: ManagedAccountRole) => {
    setActionBanner(null);
    try {
      await onUnlock(id, targetRole);
      setActionBanner({
        kind: 'success',
        text: 'Account lockout and failed login attempts cleared.',
      });
    } catch (err) {
      setActionBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to unlock account',
      });
    }
  };

  const openModal = () => {
    setError(null);
    if (!regionId && regions[0]) {
      setRegionId(regions[0].id);
    }
    dialogRef.current?.showModal();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onProvision({
        name,
        email,
        phone,
        password,
        role,
        ...(role === 'RegionalManager' ? { regionId } : {}),
        preferredLang,
      });
      setName('');
      setEmail('');
      setPhone('');
      setPassword('');
      setActionBanner({
        kind: 'success',
        text: `Provisioned ${role} account (${email}) and recorded in AuditLog.`,
      });
      dialogRef.current?.close();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to provision account');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t.accounts.title}</h1>
          <p className="page-subtitle">{t.accounts.subtitle}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openModal}>
          {t.accounts.provisionBtn}
        </button>
      </div>

      {actionBanner && (
        <div
          className={`alert-banner ${
            actionBanner.kind === 'success' ? 'alert-success' : 'alert-error'
          }`}
          role="status"
        >
          <span>{actionBanner.text}</span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setActionBanner(null)}
          >
            ×
          </button>
        </div>
      )}

      <div className="card filter-bar" style={{ gridTemplateColumns: '1.6fr 0.7fr' }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="acc-search">Search Accounts</label>
          <input
            id="acc-search"
            placeholder={t.accounts.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="acc-role-filter">{t.accounts.role}</label>
          <select
            id="acc-role-filter"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as 'ALL' | ManagedAccountRole)}
          >
            <option value="ALL">All Top-Tier Roles ({managers.length})</option>
            <option value="FederalManager">FederalManager</option>
            <option value="RegionalManager">RegionalManager</option>
          </select>
        </div>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-labelledby="mgr-cap"
        className="table-wrapper"
        style={{ marginBottom: 20 }}
      >
        <table>
          <caption
            id="mgr-cap"
            style={{ textAlign: 'left', padding: '12px 14px', fontWeight: 700 }}
          >
            Federal &amp; Regional Manager Directory ({visibleManagers.length})
          </caption>
          <thead>
            <tr>
              <th>{t.accounts.name}</th>
              <th>{t.accounts.phone}</th>
              <th>{t.accounts.role}</th>
              <th>{t.accounts.region}</th>
              <th>{t.accounts.status}</th>
              <th>{t.accounts.action}</th>
            </tr>
          </thead>
          <tbody>
            {visibleManagers.map((m) => {
              const isLocked = Boolean(
                m.lockedUntil && new Date(m.lockedUntil).getTime() > renderTime,
              );
              return (
                <tr key={m.id}>
                  <td>
                    <strong>{m.name}</strong>
                    <div className="mono" style={{ fontSize: '0.78rem', color: '#475569' }}>
                      {m.email}
                    </div>
                  </td>
                  <td className="mono">{m.phone}</td>
                  <td>
                    <span className="badge badge-boarding">{m.role}</span>
                  </td>
                  <td>{m.scope}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span
                        className={`badge ${
                          m.isActive ? 'badge-approved' : 'badge-flagged'
                        }`}
                      >
                        {m.isActive ? 'Active' : 'Suspended'}
                      </span>
                      {(isLocked || (m.failedAttempts ?? 0) > 0) && (
                        <span className="badge badge-locked">
                          {isLocked ? 'Locked' : `${m.failedAttempts} fails`}
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className={m.isActive ? 'btn btn-danger btn-sm' : 'btn btn-outline btn-sm'}
                        onClick={() => void handleToggle(m.id, m.role, !m.isActive)}
                      >
                        {m.isActive ? t.accounts.suspend : t.accounts.activate}
                      </button>
                      {(isLocked || (m.failedAttempts ?? 0) > 0) && (
                        <button
                          type="button"
                          className="btn btn-amber btn-sm"
                          onClick={() => void handleUnlock(m.id, m.role)}
                        >
                          {t.accounts.unlock}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1rem', marginBottom: 12 }}>{t.accounts.rbacTitle}</h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 10,
          }}
        >
          {RBAC_MATRIX.map((item) => (
            <div
              key={item.role}
              style={{
                border: '1px solid var(--safar-border)',
                borderRadius: 8,
                padding: '10px 12px',
                background: '#F8FAFC',
              }}
            >
              <div className="mono" style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: 4 }}>
                {item.role}
              </div>
              <div style={{ fontSize: '0.82rem', color: '#475569' }}>{item.scope}</div>
            </div>
          ))}
        </div>
      </div>

      <dialog ref={dialogRef} aria-labelledby="prov-dialog-title">
        <h1 id="prov-dialog-title" style={{ fontSize: '1.15rem', marginBottom: 12 }}>
          {t.accounts.modalTitle}
        </h1>
        {error && (
          <div className="alert-banner alert-error" role="alert">
            <span>{error}</span>
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="m-name">{t.accounts.name}</label>
            <input
              id="m-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="m-email">{t.accounts.email}</label>
            <input
              id="m-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="m-phone">{t.accounts.phone}</label>
            <input
              id="m-phone"
              type="tel"
              required
              placeholder="+251911223344"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="m-pass">{t.accounts.password}</label>
            <input
              id="m-pass"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="m-role">{t.accounts.role}</label>
            <select
              id="m-role"
              value={role}
              onChange={(e) => setRole(e.target.value as ManagedAccountRole)}
            >
              <option value="FederalManager">Federal Manager (MoL)</option>
              <option value="RegionalManager">Regional Manager</option>
            </select>
          </div>
          {role === 'RegionalManager' && (
            <div className="form-group">
              <label htmlFor="m-region">{t.accounts.region}</label>
              <select
                id="m-region"
                required
                value={regionId}
                onChange={(e) => setRegionId(e.target.value)}
              >
                {regions.map((reg) => (
                  <option key={reg.id} value={reg.id}>
                    {reg.name} ({reg.code})
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="form-group">
            <label htmlFor="m-lang">Preferred Language</label>
            <select
              id="m-lang"
              value={preferredLang}
              onChange={(e) => setPreferredLang(e.target.value as Language)}
            >
              <option value="EN">EN</option>
              <option value="AM">AM</option>
              <option value="AO">AO</option>
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => dialogRef.current?.close()}
            >
              {t.accounts.cancel}
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {t.accounts.createBtn}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
