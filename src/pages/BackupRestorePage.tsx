import { useEffect, useState, type ChangeEvent } from 'react';
import {
  createDataBackup,
  deleteSavedBackup,
  downloadSavedBackup,
  fetchBackupEntities,
  fetchSavedBackups,
  restoreDataBackup,
} from '../api/operations.api';
import type {
  BackupDocument,
  BackupEntityInfo,
  BackupEntityName,
  BackupRestoreMode,
  Language,
  RestoreBackupResult,
  SavedBackupSummary,
} from '../types';

function triggerJsonDownload(filename: string, doc: BackupDocument): void {
  const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

const MODE_DESCRIPTIONS: Record<
  BackupRestoreMode,
  { title: string; badge: string; desc: string; danger?: boolean }
> = {
  override: {
    title: 'Override (Replace)',
    badge: 'Destructive',
    desc: 'Clears existing rows in the selected entities and replaces them with the backup rows.',
    danger: true,
  },
  merge: {
    title: 'Merge (Upsert)',
    badge: 'Update + Insert',
    desc: 'Updates matching records (by ID or unique key), inserts missing records, and keeps all other existing rows.',
  },
  add: {
    title: 'Add (Append New)',
    badge: 'Non-Destructive',
    desc: 'Inserts only new records from the backup and skips any rows that conflict with existing data.',
  },
};

export function BackupRestorePage({ lang: _lang }: { lang: Language }) {
  const [entities, setEntities] = useState<BackupEntityInfo[]>([]);
  const [dbAvailable, setDbAvailable] = useState(true);
  const [selectedForBackup, setSelectedForBackup] = useState<BackupEntityName[]>([]);
  const [backupLabel, setBackupLabel] = useState('');
  const [saveToDisk, setSaveToDisk] = useState(true);
  const [savedBackups, setSavedBackups] = useState<SavedBackupSummary[]>([]);

  // Restore state
  const [loadedBackup, setLoadedBackup] = useState<BackupDocument | null>(null);
  const [selectedForRestore, setSelectedForRestore] = useState<BackupEntityName[]>([]);
  const [restoreMode, setRestoreMode] = useState<BackupRestoreMode>('merge');
  const [cascadeDependents, setCascadeDependents] = useState(false);
  const [restoreResult, setRestoreResult] = useState<RestoreBackupResult | null>(null);

  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{ kind: 'success' | 'error' | 'warn'; text: string } | null>(
    null,
  );

  const loadMetadata = async () => {
    try {
      const [entRes, listRes] = await Promise.all([
        fetchBackupEntities(),
        fetchSavedBackups(),
      ]);
      setEntities(entRes.entities);
      setDbAvailable(entRes.dbAvailable);
      setSavedBackups(listRes);
      if (selectedForBackup.length === 0) {
        setSelectedForBackup(entRes.entities.map((e) => e.name));
      }
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to load backup metadata.',
      });
    }
  };

  useEffect(() => {
    let cancelled = false;
    void Promise.all([fetchBackupEntities(), fetchSavedBackups()])
      .then(([entRes, listRes]) => {
        if (cancelled) return;
        setEntities(entRes.entities);
        setDbAvailable(entRes.dbAvailable);
        setSavedBackups(listRes);
        setSelectedForBackup((prev) =>
          prev.length === 0 ? entRes.entities.map((e) => e.name) : prev,
        );
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setBanner({
            kind: 'error',
            text: err instanceof Error ? err.message : 'Unable to load backup metadata.',
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const allSelected = entities.length > 0 && selectedForBackup.length === entities.length;

  const toggleBackupEntity = (name: BackupEntityName) => {
    setSelectedForBackup((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name],
    );
  };

  const selectGroup = (group: BackupEntityInfo['group']) => {
    const names = entities.filter((e) => e.group === group).map((e) => e.name);
    setSelectedForBackup(names);
  };

  const handleCreateBackup = async (backupAll: boolean) => {
    setBusy(true);
    setBanner(null);
    try {
      const doc = await createDataBackup({
        all: backupAll,
        ...(backupAll ? {} : { entities: selectedForBackup }),
        ...(backupLabel.trim() ? { label: backupLabel.trim() } : {}),
        saveToDisk,
      });
      triggerJsonDownload(`${doc.backupId}.json`, doc);
      setLoadedBackup(doc);
      setSelectedForRestore(doc.selectedEntities);
      setRestoreResult(null);
      const totalRows = Object.values(doc.counts).reduce((a, b) => a + (b ?? 0), 0);
      setBanner({
        kind: 'success',
        text: `Backup '${doc.backupId}' created (${doc.selectedEntities.length} entities, ${totalRows} rows) and downloaded.`,
      });
      await loadMetadata();
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Backup creation failed',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as BackupDocument;
      if (parsed.format !== 'safar-backup-v1' || !parsed.data) {
        throw new Error('File is not a valid safar-backup-v1 JSON backup.');
      }
      setLoadedBackup(parsed);
      const keys = Object.keys(parsed.data) as BackupEntityName[];
      setSelectedForRestore(keys);
      setRestoreResult(null);
      setBanner({
        kind: 'success',
        text: `Loaded backup file '${file.name}' (${keys.length} entities) ready for restore.`,
      });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Invalid backup JSON file',
      });
    }
  };

  const handleLoadSaved = async (backupId: string) => {
    setBusy(true);
    setBanner(null);
    try {
      const doc = await downloadSavedBackup(backupId);
      setLoadedBackup(doc);
      setSelectedForRestore(doc.selectedEntities);
      setRestoreResult(null);
      setBanner({
        kind: 'success',
        text: `Loaded saved snapshot '${backupId}' into restore staging.`,
      });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to load backup',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadSaved = async (backupId: string) => {
    try {
      const doc = await downloadSavedBackup(backupId);
      triggerJsonDownload(`${doc.backupId}.json`, doc);
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to download backup',
      });
    }
  };

  const handleDeleteSaved = async (backupId: string) => {
    setBusy(true);
    try {
      await deleteSavedBackup(backupId);
      setSavedBackups((prev) => prev.filter((b) => b.backupId !== backupId));
      setBanner({ kind: 'success', text: `Deleted saved snapshot '${backupId}'.` });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete backup',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleRestore = async () => {
    if (!loadedBackup || selectedForRestore.length === 0) return;
    setBusy(true);
    setBanner(null);
    try {
      const result = await restoreDataBackup({
        backup: loadedBackup,
        mode: restoreMode,
        entities: selectedForRestore,
        cascadeDependents,
      });
      setRestoreResult(result);
      setBanner({
        kind: 'success',
        text: `Restore (${result.mode.toUpperCase()}) completed: ${result.totals.inserted} inserted, ${result.totals.updated} updated, ${result.totals.deleted} deleted, ${result.totals.skipped} skipped.`,
      });
      await loadMetadata();
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Backup restore failed',
      });
    } finally {
      setBusy(false);
    }
  };

  const backupEntitiesInDoc = loadedBackup
    ? (Object.keys(loadedBackup.data) as BackupEntityName[])
    : [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Database Backup &amp; Restore</h1>
          <p className="page-subtitle">
            Back up selected tables or all data, then restore using Override, Merge, or Add
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline"
          disabled={busy}
          onClick={() => void loadMetadata()}
        >
          Refresh Row Counts
        </button>
      </div>

      {!dbAvailable && (
        <div className="alert-banner alert-error" role="alert">
          <span>
            PostgreSQL is currently stopped or unreachable. Start PostgreSQL in Service Control to
            export or restore database data.
          </span>
        </div>
      )}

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

      <div style={{ display: 'grid', gap: 20 }}>
        {/* Section 1: Create Backup (Selected or All) */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <div>
              <h2 style={{ fontSize: '1.05rem' }}>1. Create Data Backup (Selected or All)</h2>
              <p style={{ fontSize: '0.82rem', color: '#475569' }}>
                Selected {selectedForBackup.length} of {entities.length} tables
              </p>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() =>
                  setSelectedForBackup(allSelected ? [] : entities.map((e) => e.name))
                }
              >
                {allSelected ? 'Clear All' : 'Select All'}
              </button>
              {(['Infrastructure', 'Governance', 'Operations', 'Audit'] as const).map((grp) => (
                <button
                  key={grp}
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => selectGroup(grp)}
                >
                  {grp}
                </button>
              ))}
            </div>
          </div>

          <div className="entity-chip-grid" style={{ marginBottom: 16 }}>
            {entities.map((ent) => {
              const checked = selectedForBackup.includes(ent.name);
              return (
                <label
                  key={ent.name}
                  className={`entity-chip${checked ? ' selected' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleBackupEntity(ent.name)}
                    style={{ marginTop: 3 }}
                  />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>{ent.label}</div>
                    <div className="mono" style={{ fontSize: '0.73rem', color: '#64748B' }}>
                      {ent.name} · {ent.rowCount ?? '—'} rows
                    </div>
                  </div>
                </label>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'end' }}>
            <div className="form-group" style={{ marginBottom: 0, flex: '1 1 240px' }}>
              <label htmlFor="bk-label">Backup Label (optional)</label>
              <input
                id="bk-label"
                placeholder="e.g. Pre-release snapshot"
                value={backupLabel}
                onChange={(e) => setBackupLabel(e.target.value)}
              />
            </div>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, paddingBottom: 8 }}>
              <input
                type="checkbox"
                checked={saveToDisk}
                onChange={(e) => setSaveToDisk(e.target.checked)}
              />
              <span>Save snapshot on server</span>
            </label>
            <button
              type="button"
              className="btn btn-outline"
              disabled={busy || !dbAvailable || selectedForBackup.length === 0}
              onClick={() => void handleCreateBackup(false)}
            >
              Backup Selected ({selectedForBackup.length})
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy || !dbAvailable}
              onClick={() => void handleCreateBackup(true)}
            >
              Backup All Data
            </button>
          </div>
        </div>

        {/* Section 2: Restore Backup (Override / Merge / Add) */}
        <div className="card">
          <h2 style={{ fontSize: '1.05rem', marginBottom: 6 }}>
            2. Restore / Apply Backup to System
          </h2>
          <p style={{ fontSize: '0.82rem', color: '#475569', marginBottom: 14 }}>
            Upload a `.json` backup file or load a saved server snapshot below, then choose{' '}
            <strong>Override</strong>, <strong>Merge</strong>, or <strong>Add</strong>.
          </p>

          <div className="form-group">
            <label htmlFor="bk-upload">Upload Backup JSON File</label>
            <input
              id="bk-upload"
              type="file"
              accept=".json,application/json"
              onChange={(e) => void handleFileUpload(e)}
            />
          </div>

          {loadedBackup && (
            <div style={{ display: 'grid', gap: 14, marginTop: 12 }}>
              <div
                style={{
                  padding: 12,
                  borderRadius: 8,
                  background: '#F8FAFC',
                  border: '1px solid var(--safar-border)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <strong>{loadedBackup.label}</strong>
                  <span className="mono" style={{ fontSize: '0.78rem', color: '#64748B' }}>
                    {loadedBackup.backupId} · {new Date(loadedBackup.createdAt).toLocaleString()}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                  {backupEntitiesInDoc.map((ent) => {
                    const checked = selectedForRestore.includes(ent);
                    const count = loadedBackup.data[ent]?.length ?? 0;
                    return (
                      <label
                        key={ent}
                        className={`entity-chip${checked ? ' selected' : ''}`}
                        style={{ padding: '6px 10px' }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedForRestore((prev) =>
                              prev.includes(ent)
                                ? prev.filter((x) => x !== ent)
                                : [...prev, ent],
                            )
                          }
                        />
                        <span className="mono" style={{ fontSize: '0.78rem' }}>
                          {ent} ({count})
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="mode-card-grid" role="radiogroup" aria-label="Restore mode">
                {(['override', 'merge', 'add'] as const).map((modeKey) => {
                  const info = MODE_DESCRIPTIONS[modeKey];
                  const active = restoreMode === modeKey;
                  return (
                    <button
                      key={modeKey}
                      type="button"
                      className={`mode-card${active ? ' active' : ''}${info.danger ? ' danger' : ''}`}
                      onClick={() => setRestoreMode(modeKey)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong>{info.title}</strong>
                        <span
                          className={`badge ${
                            modeKey === 'override'
                              ? 'badge-flagged'
                              : modeKey === 'merge'
                                ? 'badge-locked'
                                : 'badge-approved'
                          }`}
                        >
                          {info.badge}
                        </span>
                      </div>
                      <span style={{ fontSize: '0.79rem', color: '#475569' }}>{info.desc}</span>
                    </button>
                  );
                })}
              </div>

              {restoreMode === 'override' && (
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="checkbox"
                    checked={cascadeDependents}
                    onChange={(e) => setCascadeDependents(e.target.checked)}
                  />
                  <span style={{ fontSize: '0.84rem' }}>
                    Cascade delete dependent child records if overriding parent tables
                  </span>
                </label>
              )}

              <div>
                <button
                  type="button"
                  className={restoreMode === 'override' ? 'btn btn-danger' : 'btn btn-primary'}
                  disabled={busy || !dbAvailable || selectedForRestore.length === 0}
                  onClick={() => void handleRestore()}
                >
                  {busy
                    ? 'Applying Restore...'
                    : `Apply Backup (${restoreMode.toUpperCase()}) to ${selectedForRestore.length} Entities`}
                </button>
              </div>
            </div>
          )}

          {restoreResult && (
            <div className="table-wrapper" style={{ marginTop: 16 }}>
              <table>
                <thead>
                  <tr>
                    <th>Entity</th>
                    <th>Deleted</th>
                    <th>Inserted</th>
                    <th>Updated</th>
                    <th>Skipped</th>
                  </tr>
                </thead>
                <tbody>
                  {restoreResult.summary.map((row) => (
                    <tr key={row.entity}>
                      <td className="mono">{row.entity}</td>
                      <td className="tabular">{row.deleted}</td>
                      <td className="tabular">{row.inserted}</td>
                      <td className="tabular">{row.updated}</td>
                      <td className="tabular">{row.skipped}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Section 3: Saved Server Snapshots */}
        <div tabIndex={0} role="region" aria-labelledby="saved-bk-cap" className="table-wrapper">
          <table>
            <caption id="saved-bk-cap" style={{ textAlign: 'left', padding: '12px 14px', fontWeight: 700 }}>
              Saved Server Snapshots ({savedBackups.length})
            </caption>
            <thead>
              <tr>
                <th>Backup ID &amp; Label</th>
                <th>Scope</th>
                <th>Records</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {savedBackups.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: '#64748B', padding: 18 }}>
                    No server-side backups saved yet.
                  </td>
                </tr>
              ) : (
                savedBackups.map((bk) => (
                  <tr key={bk.backupId}>
                    <td>
                      <strong>{bk.label}</strong>
                      <div className="mono" style={{ fontSize: '0.75rem', color: '#64748B' }}>
                        {bk.backupId}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-boarding">
                        {bk.selectionMode === 'all'
                          ? `All (${bk.selectedEntities.length})`
                          : `Selected (${bk.selectedEntities.length})`}
                      </span>
                    </td>
                    <td className="mono tabular">{bk.totalRecords}</td>
                    <td className="mono" style={{ fontSize: '0.78rem' }}>
                      {new Date(bk.createdAt).toLocaleString()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={busy}
                          onClick={() => void handleLoadSaved(bk.backupId)}
                        >
                          Restore
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => void handleDownloadSaved(bk.backupId)}
                        >
                          Download
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          disabled={busy}
                          onClick={() => void handleDeleteSaved(bk.backupId)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
