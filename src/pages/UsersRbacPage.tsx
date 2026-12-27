import { useEffect, useRef, useState, type FormEvent } from 'react';
import { readStorage, writeStorage } from '../utils/storage';
import type { ProvisionManagerPayload } from '../api/users.api';
import { TRANSLATIONS } from '../i18n/translations';
import { CustomSelect } from '../components/CustomSelect';
import type {
  Language,
  ManagedAccountRole,
  RegionOption,
  TopLevelManager,
} from '../types';
import './UsersRbacPage.css';
import '../components/FilterBar.css';

const AVATAR_TONES = ['teal', 'olive', 'violet', 'blue'] as const;

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((p) => !/^(dr|mr|mrs|ms|ato|w\/ro|w\/rt)\.?$/i.test(p));
  const source = parts.length >= 2 ? parts : name.trim().split(/\s+/);
  return source
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

function getAvatarTone(id: string, index: number): (typeof AVATAR_TONES)[number] {
  if (index < AVATAR_TONES.length) return AVATAR_TONES[index]!;
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash + id.charCodeAt(i)) % AVATAR_TONES.length;
  }
  return AVATAR_TONES[hash] ?? 'teal';
}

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

const ACCOUNTS_FILTERS_KEY = 'safar_dev_accounts_filters';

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

  const [savedFilters] = useState(() =>
    readStorage<{
      roleFilter?: 'ALL' | ManagedAccountRole;
      statusFilter?: 'ALL' | 'ACTIVE' | 'SUSPENDED' | 'LOCKED';
      search?: string;
    }>(ACCOUNTS_FILTERS_KEY, {}),
  );

  const [roleFilter, setRoleFilter] = useState<'ALL' | ManagedAccountRole>(
    savedFilters.roleFilter === 'FederalManager' || savedFilters.roleFilter === 'RegionalManager'
      ? savedFilters.roleFilter
      : 'ALL',
  );
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'SUSPENDED' | 'LOCKED'>(
    savedFilters.statusFilter === 'ACTIVE' ||
      savedFilters.statusFilter === 'SUSPENDED' ||
      savedFilters.statusFilter === 'LOCKED'
      ? savedFilters.statusFilter
      : 'ALL',
  );
  const [search, setSearch] = useState(
    typeof savedFilters.search === 'string' ? savedFilters.search : '',
  );

  useEffect(() => {
    writeStorage(ACCOUNTS_FILTERS_KEY, { roleFilter, statusFilter, search });
  }, [roleFilter, statusFilter, search]);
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
    const isLocked = Boolean(m.lockedUntil && new Date(m.lockedUntil).getTime() > renderTime);
    if (statusFilter === 'ACTIVE' && !m.isActive) return false;
    if (statusFilter === 'SUSPENDED' && m.isActive) return false;
    if (statusFilter === 'LOCKED' && !isLocked) return false;
    if (!q) return true;
    const localizedName = (t.names[m.name] ?? m.name).toLowerCase();
    return (
      m.name.toLowerCase().includes(q) ||
      localizedName.includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.phone.toLowerCase().includes(q) ||
      m.scope.toLowerCase().includes(q)
    );
  });

  const activeFilterCount =
    (search.trim() ? 1 : 0) + (roleFilter !== 'ALL' ? 1 : 0) + (statusFilter !== 'ALL' ? 1 : 0);

  const resetFilters = () => {
    setSearch('');
    setRoleFilter('ALL');
    setStatusFilter('ALL');
  };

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
        text: nextActive ? t.accounts.updatedActive : t.accounts.updatedSuspended,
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
        text: t.accounts.unlockedBanner,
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
    if ((!regionId || !regions.some((r) => r.id === regionId)) && regions[0]) {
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
    <div className="rbac-page">
      <div className="page-header">
        <div className="rbac-title-row">
          <h1 className="page-title">{t.accounts.title}</h1>
          <span className="rbac-verified-badge" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm-1.06 13.54L7.4 12l1.41-1.41 2.12 2.12 4.24-4.24 1.41 1.41-5.64 5.66z" />
            </svg>
          </span>
        </div>
        <button type="button" className="btn btn-primary rbac-provision-btn" onClick={openModal}>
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

      {/* Unified Grouped Filter Card */}
      <div className="card fb-card">
        <div className="fb-head">
          <div className="fb-head-left">
            <span className="fb-title">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
              {t.audit.filtersTitle}
            </span>
            {activeFilterCount > 0 && (
              <span className="fb-active-count">
                {activeFilterCount} {t.audit.activeWord}
              </span>
            )}
          </div>
          <div className="fb-head-actions">
            <button
              type="button"
              className="fb-reset-btn"
              disabled={activeFilterCount === 0}
              onClick={resetFilters}
            >
              {t.audit.resetBtn}
            </button>
          </div>
        </div>

        <div className="fb-body">
          <div className="fb-group search-grp">
            <span className="fb-group-label">{t.accounts.searchLabel}</span>
            <div className="fb-input-wrap">
              <span className="fb-input-icon" aria-hidden="true">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </span>
              <input
                id="acc-search"
                className={`fb-input has-icon${search ? ' has-clear' : ''}`}
                placeholder={t.accounts.searchPlaceholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  className="fb-clear-x"
                  aria-label={t.audit.clearWord}
                  onClick={() => setSearch('')}
                >
                  ×
                </button>
              )}
            </div>
          </div>

          <div className="fb-group select-grp">
            <span className="fb-group-label">{t.accounts.role} &amp; {t.accounts.status}</span>
            <div className="fb-fields-row cols-2">
              <CustomSelect
                id="acc-role-filter"
                ariaLabel={t.accounts.role}
                compact
                value={roleFilter}
                onChange={(val) => setRoleFilter(val as 'ALL' | ManagedAccountRole)}
                options={[
                  { value: 'ALL', label: `${t.accounts.allTopTier} (${managers.length})` },
                  { value: 'FederalManager', label: t.accounts.federalManagerLabel },
                  { value: 'RegionalManager', label: t.accounts.regionalManagerLabel },
                ]}
              />

              <CustomSelect
                id="acc-status-filter"
                ariaLabel={t.accounts.status}
                compact
                value={statusFilter}
                onChange={(val) =>
                  setStatusFilter(val as 'ALL' | 'ACTIVE' | 'SUSPENDED' | 'LOCKED')
                }
                options={[
                  { value: 'ALL', label: t.audit.allStatuses },
                  { value: 'ACTIVE', label: t.accounts.active },
                  { value: 'SUSPENDED', label: t.accounts.suspended },
                  { value: 'LOCKED', label: t.accounts.locked },
                ]}
              />
            </div>
          </div>
        </div>

        {activeFilterCount > 0 && (
          <div className="fb-chips-row">
            {search.trim() && (
              <span className="fb-chip">
                <strong>{t.accounts.searchLabel}:</strong> {search.trim()}
                <button type="button" aria-label={t.audit.clearWord} onClick={() => setSearch('')}>
                  ×
                </button>
              </span>
            )}
            {roleFilter !== 'ALL' && (
              <span className="fb-chip">
                <strong>{t.accounts.role}:</strong>{' '}
                {roleFilter === 'FederalManager'
                  ? t.accounts.federalManagerLabel
                  : t.accounts.regionalManagerLabel}
                <button type="button" aria-label={t.audit.clearWord} onClick={() => setRoleFilter('ALL')}>
                  ×
                </button>
              </span>
            )}
            {statusFilter !== 'ALL' && (
              <span className="fb-chip">
                <strong>{t.accounts.status}:</strong>{' '}
                {statusFilter === 'ACTIVE'
                  ? t.accounts.active
                  : statusFilter === 'SUSPENDED'
                    ? t.accounts.suspended
                    : t.accounts.locked}
                <button type="button" aria-label={t.audit.clearWord} onClick={() => setStatusFilter('ALL')}>
                  ×
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Directory Table Card */}
      <section className="card rbac-table-card" aria-labelledby="mgr-cap">
        <div id="mgr-cap" className="rbac-table-head">
          {t.accounts.directoryCaption} ({visibleManagers.length})
        </div>

        <div className="rbac-table-scroll" tabIndex={0} role="region" aria-labelledby="mgr-cap">
          <table className="rbac-table">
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
              {visibleManagers.map((m, idx) => {
                const isLocked = Boolean(
                  m.lockedUntil && new Date(m.lockedUntil).getTime() > renderTime,
                );
                const tone = getAvatarTone(m.id, idx);
                return (
                  <tr key={m.id}>
                    <td>
                      <div className="rbac-user-cell">
                        <span className={`rbac-avatar ${tone}`} aria-hidden="true">
                          {getInitials(m.name)}
                        </span>
                        <div>
                          <div className="rbac-user-name">{t.names[m.name] ?? m.name}</div>
                          <div className="rbac-user-email">{m.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="mono tabular" style={{ color: 'var(--ink-secondary)' }}>
                      {m.phone}
                    </td>
                    <td>
                      <span className="rbac-role-pill">
                        {m.role === 'FederalManager'
                          ? t.accounts.federalManagerLabel
                          : t.accounts.regionalManagerLabel}
                      </span>
                    </td>
                    <td style={{ color: 'var(--ink-secondary)' }}>
                      {(() => {
                        const raw = m.scope ?? '';
                        if (raw.startsWith('National')) {
                          return t.regions.NATIONAL ?? raw;
                        }
                        const match = raw.match(/\(([A-Z]{2})\)$/);
                        if (match && t.regions[match[1]]) {
                          return `${t.regions[match[1]]} (${match[1]})`;
                        }
                        return raw;
                      })()}
                    </td>
                    <td>
                      <span className="rbac-status-group">
                        <span
                          className={`rbac-status-pill ${m.isActive ? 'active' : 'suspended'}`}
                        >
                          <span className="rbac-status-dot" aria-hidden="true" />
                          {m.isActive ? t.accounts.active : t.accounts.suspended}
                        </span>
                        {(isLocked || (m.failedAttempts ?? 0) > 0) && (
                          <span className="rbac-status-pill locked">
                            {isLocked
                              ? t.accounts.locked
                              : `${m.failedAttempts} ${t.accounts.failsSuffix}`}
                          </span>
                        )}
                      </span>
                    </td>
                    <td>
                      <div className="rbac-actions">
                        <button
                          type="button"
                          className={m.isActive ? 'rbac-suspend-btn' : 'rbac-activate-btn'}
                          onClick={() => void handleToggle(m.id, m.role, !m.isActive)}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            {m.isActive ? (
                              <>
                                <circle cx="12" cy="8" r="4" />
                                <path d="M4 20c0-3.3 3.6-6 8-6 1.5 0 2.9.3 4.1.8" />
                                <line x1="17" y1="17" x2="22" y2="22" />
                                <line x1="22" y1="17" x2="17" y2="22" />
                              </>
                            ) : (
                              <>
                                <circle cx="12" cy="8" r="4" />
                                <path d="M4 20c0-3.3 3.6-6 8-6" />
                                <polyline points="16 18 18 20 22 16" />
                              </>
                            )}
                          </svg>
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
      </section>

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
            <CustomSelect
              id="m-role"
              ariaLabel={t.accounts.role}
              value={role}
              onChange={(val) => setRole(val as ManagedAccountRole)}
              options={[
                { value: 'FederalManager', label: t.accounts.federalManagerLabel },
                { value: 'RegionalManager', label: t.accounts.regionalManagerLabel },
              ]}
            />
          </div>
          {role === 'RegionalManager' && (
            <div className="form-group">
              <label htmlFor="m-region">{t.accounts.region}</label>
              <CustomSelect
                id="m-region"
                ariaLabel={t.accounts.region}
                value={regionId}
                onChange={setRegionId}
                options={regions.map((reg) => ({
                  value: reg.id,
                  badge: reg.code,
                  label: t.regions[reg.code] ?? reg.name,
                }))}
              />
            </div>
          )}
          <div className="form-group">
            <label htmlFor="m-lang">{t.accounts.preferredLang}</label>
            <CustomSelect
              id="m-lang"
              ariaLabel={t.accounts.preferredLang}
              value={preferredLang}
              onChange={(val) => setPreferredLang(val as Language)}
              options={[
                { value: 'EN', badge: 'EN', label: 'English' },
                { value: 'AM', badge: 'AM', label: 'አማርኛ' },
                { value: 'AO', badge: 'AO', label: 'Afaan Oromoo' },
              ]}
            />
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
