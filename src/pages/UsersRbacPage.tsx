import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  createSystemAdmin,
  fetchManagedAccounts,
  toggleManagedAccountStatus,
} from '../api/users.api';
import { readStorage, writeStorage } from '../utils/storage';
import { TRANSLATIONS } from '../i18n/translations';
import { CustomSelect } from '../components/CustomSelect';
import type {
  AnyAccountRole,
  Language,
  ManageableAccountRole,
  ManagedAccount,
  RegionOption,
} from '../types';
import './UsersRbacPage.css';
import '../components/FilterBar.css';

const AVATAR_TONES = ['teal', 'olive', 'violet', 'blue'] as const;

const ROLE_DISPLAY: Record<AnyAccountRole, string> = {
  Developer: 'System Admin',
  FederalManager: 'Federal Manager',
  RegionalManager: 'Regional Manager',
  StationManager: 'Station Manager',
  StationOperator: 'Station Operator',
  Driver: 'Driver',
  Passenger: 'Passenger',
};

const ALL_ROLES: AnyAccountRole[] = [
  'Developer',
  'FederalManager',
  'RegionalManager',
  'StationManager',
  'StationOperator',
  'Driver',
  'Passenger',
];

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

function getRolePillClass(role: AnyAccountRole): string {
  if (role === 'Developer') return 'rbac-role-pill admin';
  if (role === 'Passenger') return 'rbac-role-pill passenger';
  if (role === 'Driver') return 'rbac-role-pill driver';
  return 'rbac-role-pill';
}

const ACCOUNTS_FILTERS_KEY = 'safar_admin_accounts_filters_v3';

type StatusFilter = 'ALL' | 'ACTIVE' | 'SUSPENDED';
type SortOption = 'newest' | 'oldest' | 'name_asc' | 'name_desc' | 'role';
type DatePreset = 'all' | '1h' | 'today' | '7d' | '30d' | 'custom';

interface PersistedAccountFilters {
  regionFilter: string;
  roleFilter: 'ALL' | AnyAccountRole;
  statusFilter: StatusFilter;
  datePreset: DatePreset;
  createdFrom: string;
  createdTo: string;
  sortBy: SortOption;
  search: string;
}

const DEFAULT_FILTERS: PersistedAccountFilters = {
  regionFilter: 'ALL',
  roleFilter: 'ALL',
  statusFilter: 'ALL',
  datePreset: 'all',
  createdFrom: '',
  createdTo: '',
  sortBy: 'newest',
  search: '',
};

const PRESET_LABELS: Record<DatePreset, string> = {
  all: 'All time',
  '1h': 'Last 1h',
  today: 'Today',
  '7d': 'Last 7d',
  '30d': 'Last 30d',
  custom: 'Custom',
};

const SORT_LABELS: Record<SortOption, string> = {
  newest: 'Newest',
  oldest: 'Oldest',
  name_asc: 'Name A–Z',
  name_desc: 'Name Z–A',
  role: 'Role',
};

export function UsersRbacPage({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dsRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const [saved] = useState<PersistedAccountFilters>(() => {
    const raw = readStorage<Partial<PersistedAccountFilters>>(ACCOUNTS_FILTERS_KEY, {});
    return { ...DEFAULT_FILTERS, ...raw };
  });

  const [regionFilter, setRegionFilter] = useState<string>(saved.regionFilter);
  const [roleFilter, setRoleFilter] = useState<'ALL' | AnyAccountRole>(saved.roleFilter);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(
    saved.statusFilter === 'ACTIVE' || saved.statusFilter === 'SUSPENDED'
      ? saved.statusFilter
      : 'ALL',
  );
  const [datePreset, setDatePreset] = useState<DatePreset>(saved.datePreset);
  const [createdFrom, setCreatedFrom] = useState<string>(saved.createdFrom);
  const [createdTo, setCreatedTo] = useState<string>(saved.createdTo);
  const [oneHourSinceIso, setOneHourSinceIso] = useState<string>(() =>
    new Date(Date.now() - 3600_000).toISOString(),
  );
  const [sortBy, setSortBy] = useState<SortOption>(
    saved.sortBy === 'oldest' ||
      saved.sortBy === 'name_asc' ||
      saved.sortBy === 'name_desc' ||
      saved.sortBy === 'role'
      ? saved.sortBy
      : 'newest',
  );
  const [search, setSearch] = useState<string>(saved.search);
  const [dsOpen, setDsOpen] = useState(false);

  // Add System Admin modal state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [preferredLang, setPreferredLang] = useState<Language>('EN');
  const [formError, setFormError] = useState<string | null>(null);
  const [actionBanner, setActionBanner] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null,
  );

  useEffect(() => {
    writeStorage<PersistedAccountFilters>(ACCOUNTS_FILTERS_KEY, {
      regionFilter,
      roleFilter,
      statusFilter,
      datePreset,
      createdFrom,
      createdTo,
      sortBy,
      search,
    });
  }, [regionFilter, roleFilter, statusFilter, datePreset, createdFrom, createdTo, sortBy, search]);

  useEffect(() => {
    if (!dsOpen) return;
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        dsRef.current &&
        !dsRef.current.contains(target) &&
        !target.closest('[data-cselect-menu="true"]')
      ) {
        setDsOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [dsOpen]);

  const { data } = useQuery({
    queryKey: ['managed-accounts'],
    queryFn: fetchManagedAccounts,
    refetchInterval: 1000,
    placeholderData: keepPreviousData,
  });

  const accounts: ManagedAccount[] = useMemo(() => data?.accounts ?? [], [data?.accounts]);
  const regions: RegionOption[] = useMemo(() => data?.regions ?? [], [data?.regions]);
  const isCurrentPrimaryAdmin = Boolean(data?.isCurrentPrimaryAdmin);

  const addAdminMutation = useMutation({
    mutationFn: createSystemAdmin,
    onSuccess: (created) => {
      void queryClient.invalidateQueries({ queryKey: ['managed-accounts'] });
      void queryClient.invalidateQueries({ queryKey: ['diagnostics-overview'] });
      setName('');
      setEmail('');
      setPhone('');
      setPassword('');
      setConfirmPassword('');
      setPreferredLang('EN');
      setActionBanner({
        kind: 'success',
        text: `Added System Admin account (${created.email}) and recorded in AuditLog.`,
      });
      dialogRef.current?.close();
    },
    onError: (err) => {
      setFormError(err instanceof Error ? err.message : 'Unable to add System Admin');
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({
      id,
      role,
      isActive,
    }: {
      id: string;
      role: ManageableAccountRole;
      isActive: boolean;
    }) => toggleManagedAccountStatus(id, role, isActive),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ['managed-accounts'] });
      void queryClient.invalidateQueries({ queryKey: ['diagnostics-overview'] });
      setActionBanner({
        kind: 'success',
        text: res.isActive ? t.accounts.updatedActive : t.accounts.updatedSuspended,
      });
    },
    onError: (err) => {
      setActionBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to update account status',
      });
    },
  });

  const handlePresetChange = (preset: DatePreset) => {
    setDatePreset(preset);
    const now = new Date();
    const fmt = (d: Date) => d.toISOString().slice(0, 10);
    if (preset === 'all') {
      setCreatedFrom('');
      setCreatedTo('');
    } else if (preset === '1h') {
      setCreatedFrom('');
      setCreatedTo('');
      setOneHourSinceIso(new Date(Date.now() - 3600_000).toISOString());
    } else if (preset === 'today') {
      setCreatedFrom(fmt(now));
      setCreatedTo(fmt(now));
    } else if (preset === '7d') {
      const d = new Date(now);
      d.setDate(d.getDate() - 7);
      setCreatedFrom(fmt(d));
      setCreatedTo(fmt(now));
    } else if (preset === '30d') {
      const d = new Date(now);
      d.setDate(d.getDate() - 30);
      setCreatedFrom(fmt(d));
      setCreatedTo(fmt(now));
    }
  };

  const visibleAccounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const fromMs =
      datePreset === '1h'
        ? new Date(oneHourSinceIso).getTime()
        : createdFrom
          ? new Date(`${createdFrom}T00:00:00.000Z`).getTime()
          : null;
    const toMs =
      datePreset !== '1h' && createdTo
        ? new Date(`${createdTo}T23:59:59.999Z`).getTime()
        : null;

    const selectedRegion =
      regionFilter !== 'ALL' ? regions.find((r) => r.id === regionFilter) : null;

    const filtered = accounts.filter((acc) => {
      if (roleFilter !== 'ALL' && acc.role !== roleFilter) return false;
      if (statusFilter === 'ACTIVE' && !acc.isActive) return false;
      if (statusFilter === 'SUSPENDED' && acc.isActive) return false;

      if (selectedRegion) {
        const matchesId = acc.regionId === selectedRegion.id;
        const scopeLower = acc.scope.toLowerCase();
        const matchesScope =
          scopeLower.includes(selectedRegion.name.toLowerCase()) ||
          scopeLower.includes(`(${selectedRegion.code.toLowerCase()})`);
        if (!matchesId && !matchesScope) return false;
      }

      const createdMs = new Date(acc.createdAt).getTime();
      if (fromMs !== null && createdMs < fromMs) return false;
      if (toMs !== null && createdMs > toMs) return false;

      if (!q) return true;
      const localizedName = (t.names[acc.name] ?? acc.name).toLowerCase();
      return (
        acc.id.toLowerCase().includes(q) ||
        acc.name.toLowerCase().includes(q) ||
        localizedName.includes(q) ||
        acc.email.toLowerCase().includes(q) ||
        acc.phone.toLowerCase().includes(q) ||
        acc.scope.toLowerCase().includes(q) ||
        ROLE_DISPLAY[acc.role].toLowerCase().includes(q)
      );
    });

    filtered.sort((a, b) => {
      if (sortBy === 'oldest') {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      if (sortBy === 'name_asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name_desc') return b.name.localeCompare(a.name);
      if (sortBy === 'role') return a.role.localeCompare(b.role) || a.name.localeCompare(b.name);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return filtered;
  }, [
    accounts,
    regions,
    regionFilter,
    roleFilter,
    statusFilter,
    datePreset,
    oneHourSinceIso,
    createdFrom,
    createdTo,
    sortBy,
    search,
    t.names,
  ]);

  const activeChips: Array<{ key: string; label: string; value: string; onClear: () => void }> = [];
  if (search.trim()) {
    activeChips.push({ key: 'search', label: 'Search', value: search.trim(), onClear: () => setSearch('') });
  }
  if (regionFilter !== 'ALL') {
    const reg = regions.find((r) => r.id === regionFilter);
    activeChips.push({
      key: 'region',
      label: 'Region',
      value: reg ? `${reg.name} (${reg.code})` : regionFilter,
      onClear: () => setRegionFilter('ALL'),
    });
  }
  if (roleFilter !== 'ALL') {
    activeChips.push({ key: 'role', label: 'Role', value: ROLE_DISPLAY[roleFilter], onClear: () => setRoleFilter('ALL') });
  }
  if (statusFilter !== 'ALL') {
    activeChips.push({ key: 'status', label: 'Status', value: statusFilter, onClear: () => setStatusFilter('ALL') });
  }
  if (datePreset !== 'all') {
    const rangeText =
      datePreset === 'custom'
        ? `${createdFrom || '…'} → ${createdTo || '…'}`
        : PRESET_LABELS[datePreset];
    activeChips.push({
      key: 'range',
      label: 'Date',
      value: rangeText,
      onClear: () => handlePresetChange('all'),
    });
  }

  const resetFilters = () => {
    setSearch('');
    setRegionFilter('ALL');
    setRoleFilter('ALL');
    setStatusFilter('ALL');
    handlePresetChange('all');
    setSortBy('newest');
  };

  const openModal = () => {
    setFormError(null);
    dialogRef.current?.showModal();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (password.length < 8) {
      setFormError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setFormError('Password and confirmation do not match.');
      return;
    }
    addAdminMutation.mutate({
      name,
      email,
      phone,
      password,
      preferredLang,
    });
  };

  const dateSortLabel =
    datePreset === 'custom' && (createdFrom || createdTo)
      ? `${createdFrom || '…'}–${createdTo || '…'}`
      : PRESET_LABELS[datePreset];

  const hasNonDefault = activeChips.length > 0 || sortBy !== 'newest';
  const manageableCount = accounts.filter((a) => a.canManage).length;
  const protectedCount = accounts.length - manageableCount;

  return (
    <div className="rbac-page">
      <div className="page-header">
        <div>
          <div className="rbac-title-row">
            <h1 className="page-title">{t.accounts.title}</h1>
            <span className="badge badge-approved">
              <span className="pulse-dot" />
              Live · 1s
            </span>
          </div>
          <p className="page-subtitle">
            {accounts.length} accounts · {manageableCount} manageable (
            {isCurrentPrimaryAdmin ? 'Passenger, Driver & other System Admins' : 'Passenger & Driver'}
            ) · {protectedCount} protected
          </p>
        </div>
        <button type="button" className="btn btn-primary rbac-provision-btn" onClick={openModal}>
          + Add System Admin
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

      {/* Bare borderless single-row filters (no background card) */}
      <div className="fb-bare-strip" aria-label="Accounts Filters">
        <div className="fb-bare-row">
          <div className="fb-bare-search">
            <span className="fb-input-icon" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input
              id="acc-search"
              className="fb-bare-ctrl search-compact"
              style={{ width: '100%', paddingLeft: 31, paddingRight: search ? 26 : 10, cursor: 'text' }}
              placeholder="Search name, email, phone, ID..."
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

          <CustomSelect
            id="acc-region-filter"
            ariaLabel="All Regions"
            compact
            inline
            searchable={regions.length > 5}
            searchPlaceholder="Search regions..."
            value={regionFilter}
            onChange={setRegionFilter}
            options={[
              { value: 'ALL', label: 'All Regions' },
              ...regions.map((reg) => ({
                value: reg.id,
                badge: reg.code,
                label: t.regions[reg.code] ?? reg.name,
              })),
            ]}
          />

          <CustomSelect
            id="acc-role-filter"
            ariaLabel="All Roles"
            compact
            inline
            value={roleFilter}
            onChange={(val) => setRoleFilter(val as 'ALL' | AnyAccountRole)}
            options={[
              { value: 'ALL', label: 'All Roles' },
              ...ALL_ROLES.map((r) => ({ value: r, label: ROLE_DISPLAY[r] })),
            ]}
          />

          <CustomSelect
            id="acc-status-filter"
            ariaLabel="All Statuses"
            compact
            inline
            value={statusFilter}
            onChange={(val) => setStatusFilter(val as StatusFilter)}
            options={[
              { value: 'ALL', label: 'All Statuses' },
              { value: 'ACTIVE', label: 'Active' },
              { value: 'SUSPENDED', label: 'Suspended' },
            ]}
          />

          {/* Single combined Date & Sort component (matching Audit Stream Time & View) */}
          <div className="fb-tv-wrap" ref={dsRef}>
            <button
              type="button"
              className={`fb-tv-trigger${dsOpen || datePreset !== 'all' || sortBy !== 'newest' ? ' active' : ''}`}
              aria-expanded={dsOpen}
              onClick={() => setDsOpen((prev) => !prev)}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>
                {dateSortLabel} · {SORT_LABELS[sortBy]}
              </span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>

            {dsOpen && (
              <div className="fb-tv-popover" role="dialog" aria-label="Date & Sort settings">
                <div className="fb-field">
                  <label htmlFor="acc-date-preset">Created Date</label>
                  <CustomSelect
                    id="acc-date-preset"
                    ariaLabel="Created Date"
                    compact
                    value={datePreset}
                    onChange={(val) => handlePresetChange(val as DatePreset)}
                    options={[
                      { value: 'all', label: 'All time' },
                      { value: '1h', label: 'Last 1 hour' },
                      { value: 'today', label: 'Today' },
                      { value: '7d', label: 'Last 7 days' },
                      { value: '30d', label: 'Last 30 days' },
                      { value: 'custom', label: 'Custom' },
                    ]}
                  />
                </div>

                {datePreset === 'custom' && (
                  <div className="fb-tv-grid">
                    <div className="fb-field">
                      <label htmlFor="acc-from">From</label>
                      <input
                        id="acc-from"
                        type="date"
                        className="fb-bare-ctrl"
                        style={{ cursor: 'text', padding: '0 7px' }}
                        value={createdFrom}
                        onChange={(e) => setCreatedFrom(e.target.value)}
                      />
                    </div>
                    <div className="fb-field">
                      <label htmlFor="acc-to">To</label>
                      <input
                        id="acc-to"
                        type="date"
                        className="fb-bare-ctrl"
                        style={{ cursor: 'text', padding: '0 7px' }}
                        value={createdTo}
                        onChange={(e) => setCreatedTo(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                <div className="fb-field">
                  <label htmlFor="acc-sort">Sort Order</label>
                  <CustomSelect
                    id="acc-sort"
                    ariaLabel="Sort Order"
                    compact
                    value={sortBy}
                    onChange={(val) => setSortBy(val as SortOption)}
                    options={[
                      { value: 'newest', label: 'Newest' },
                      { value: 'oldest', label: 'Oldest' },
                      { value: 'name_asc', label: 'Name A–Z' },
                      { value: 'name_desc', label: 'Name Z–A' },
                      { value: 'role', label: 'Role' },
                    ]}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setDsOpen(false)}
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>

          {hasNonDefault && (
            <button type="button" className="fb-reset-btn" onClick={resetFilters}>
              {t.audit.resetBtn}
            </button>
          )}
        </div>

        {activeChips.length > 0 && (
          <div className="fb-bare-chips">
            {activeChips.map((chip) => (
              <span key={chip.key} className="fb-chip">
                <strong>{chip.label}:</strong> {chip.value}
                <button type="button" aria-label={t.audit.clearWord} onClick={chip.onClear}>
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Directory Table Card */}
      <section className="card rbac-table-card" aria-labelledby="mgr-cap">
        <div id="mgr-cap" className="rbac-table-head">
          {t.accounts.directoryCaption} ({visibleAccounts.length} / {accounts.length})
        </div>

        <div className="rbac-table-scroll" tabIndex={0} role="region" aria-labelledby="mgr-cap">
          <table className="rbac-table">
            <thead>
              <tr>
                <th>{t.accounts.name}</th>
                <th>{t.accounts.phone}</th>
                <th>{t.accounts.role}</th>
                <th>Scope / Details</th>
                <th>Lang</th>
                <th>{t.accounts.action}</th>
              </tr>
            </thead>
            <tbody>
              {visibleAccounts.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--ink-muted)', padding: 28 }}>
                    No accounts match the active filters.
                  </td>
                </tr>
              ) : (
                visibleAccounts.map((m, idx) => {
                  const tone = getAvatarTone(m.id, idx);
                  const canManage =
                    m.canManage &&
                    (m.role === 'Passenger' ||
                      m.role === 'Driver' ||
                      (m.role === 'Developer' && isCurrentPrimaryAdmin && !m.isPrimaryAdmin));
                  return (
                    <tr key={`${m.role}-${m.id}`}>
                      <td>
                        <div className="rbac-user-cell">
                          <span className={`rbac-avatar ${tone}`} aria-hidden="true">
                            {getInitials(m.name)}
                          </span>
                          <div>
                            <div className="rbac-user-name">
                              {t.names[m.name] ?? m.name}
                              {m.isPrimaryAdmin && (
                                <span className="fb-primary-badge">Primary</span>
                              )}
                            </div>
                            <div className="rbac-user-email">
                              {m.email || `${m.id.slice(0, 13)}…`}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="mono tabular" style={{ color: 'var(--ink-secondary)' }}>
                        {m.phone}
                      </td>
                      <td>
                        <span className={getRolePillClass(m.role)}>{ROLE_DISPLAY[m.role]}</span>
                      </td>
                      <td style={{ color: 'var(--ink-secondary)' }}>{m.scope}</td>
                      <td>
                        <span className="kbd">{m.preferredLang}</span>
                      </td>
                      <td>
                        {canManage ? (
                          <div className="rbac-actions">
                            <button
                              type="button"
                              disabled={toggleMutation.isPending}
                              className={m.isActive ? 'rbac-suspend-btn' : 'rbac-activate-btn'}
                              onClick={() =>
                                toggleMutation.mutate({
                                  id: m.id,
                                  role: m.role as ManageableAccountRole,
                                  isActive: !m.isActive,
                                })
                              }
                            >
                              {m.isActive ? t.accounts.suspend : t.accounts.activate}
                            </button>
                          </div>
                        ) : (
                          <span
                            className={`rbac-protected-pill${m.isActive ? '' : ' suspended'}`}
                            title={
                              m.isPrimaryAdmin
                                ? 'Primary System Admin account'
                                : 'Only Passenger, Driver, or (as primary admin) other System Admin accounts can be managed'
                            }
                          >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                            </svg>
                            {m.isPrimaryAdmin ? 'Root' : 'Protected'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add System Admin Modal */}
      <dialog ref={dialogRef} aria-labelledby="add-admin-dialog-title">
        <h1 id="add-admin-dialog-title" style={{ fontSize: '1.15rem', marginBottom: 4 }}>
          Add System Admin
        </h1>
        <p style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', marginBottom: 14 }}>
          Create a new System Admin account with read-only operational oversight.
        </p>
        {formError && (
          <div className="alert-banner alert-error" role="alert">
            <span>{formError}</span>
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="sa-name">{t.accounts.name}</label>
            <input
              id="sa-name"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="sa-email">{t.accounts.email}</label>
            <input
              id="sa-email"
              type="email"
              required
              placeholder="admin@safar.gov.et"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="sa-phone">{t.accounts.phone}</label>
            <input
              id="sa-phone"
              type="tel"
              required
              placeholder="+251911223344"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="sa-pass">{t.accounts.password}</label>
            <input
              id="sa-pass"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="sa-confirm-pass">Confirm Password</label>
            <input
              id="sa-confirm-pass"
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="sa-lang">{t.accounts.preferredLang}</label>
            <CustomSelect
              id="sa-lang"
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
            <button
              type="submit"
              className="btn btn-primary"
              disabled={addAdminMutation.isPending}
            >
              {addAdminMutation.isPending ? 'Adding...' : 'Add System Admin'}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
