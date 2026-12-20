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
  { role: 'DEVELOPER', scope: 'Diagnostics, Gateways, Top-Tier Provisioning, Audit RO' },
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
}

export function UsersRbacPage({
  lang,
  managers,
  regions,
  onProvision,
  onToggleStatus,
}: UsersRbacPageProps) {
  const t = TRANSLATIONS[lang];
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [roleFilter, setRoleFilter] = useState<'ALL' | ManagedAccountRole>('ALL');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<ManagedAccountRole>('RegionalManager');
  const [regionId, setRegionId] = useState(regions[0]?.id ?? '');
  const [preferredLang, setPreferredLang] = useState<Language>('EN');
  const [error, setError] = useState<string | null>(null);
  const [toggleError, setToggleError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const visibleManagers =
    roleFilter === 'ALL'
      ? managers
      : managers.filter((m) => m.role === roleFilter);

  const handleToggle = async (
    id: string,
    targetRole: ManagedAccountRole,
    nextActive: boolean,
  ) => {
    setToggleError(null);
    try {
      await onToggleStatus(id, targetRole, nextActive);
    } catch (err) {
      setToggleError(
        err instanceof Error ? err.message : 'Unable to update account status',
      );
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
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as 'ALL' | ManagedAccountRole)}
          >
            <option value="ALL">All Top-Tier Roles</option>
            <option value="FederalManager">FederalManager</option>
            <option value="RegionalManager">RegionalManager</option>
          </select>
          <button type="button" className="btn btn-primary" onClick={openModal}>
            {t.accounts.provisionBtn}
          </button>
        </div>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-labelledby="mgr-cap"
        className="table-wrapper"
        style={{ marginBottom: 20 }}
      >
        {toggleError && (
          <div className="alert-banner alert-error" role="alert" style={{ margin: 12 }}>
            <span>{toggleError}</span>
          </div>
        )}
        <table>
          <caption
            id="mgr-cap"
            style={{ textAlign: 'left', padding: '12px 14px', fontWeight: 700 }}
          >
            Federal &amp; Regional Manager Directory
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
            {visibleManagers.map((m) => (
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
                  <span
                    className={`badge ${
                      m.isActive ? 'badge-approved' : 'badge-flagged'
                    }`}
                  >
                    {m.isActive ? 'Active' : 'Suspended'}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className={m.isActive ? 'btn btn-danger' : 'btn btn-outline'}
                    onClick={() => void handleToggle(m.id, m.role, !m.isActive)}
                  >
                    {m.isActive ? t.accounts.suspend : t.accounts.activate}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1rem', marginBottom: 12 }}>{t.accounts.rbacTitle}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
          {RBAC_MATRIX.map((item) => (
            <div
              key={item.role}
              style={{
                border: '1px solid var(--safar-border)',
                borderRadius: 6,
                padding: '10px 12px',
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
