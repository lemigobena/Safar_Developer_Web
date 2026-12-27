import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { LogLevel, LogSourceSummary } from '../api/logs.api';
import {
  fetchServiceLogsMerged,
  probeBackendHealth,
  resolveTargetId,
  startSingleService,
  stopSingleService,
  useServiceTargets,
  type ManagedTargetId,
} from '../api/services.api';
import { readStorage, writeStorage } from '../utils/storage';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language } from '../types';
import './TerminalApiPage.css';

function msgClass(level: LogLevel): string {
  if (level === 'ERROR') return 'ide-msg-err';
  if (level === 'WARN') return 'ide-msg-warn';
  if (level === 'AUDIT') return 'ide-msg-info';
  return 'ide-msg-ok';
}

function fileNameFromPath(path: string): string {
  const parts = path.split('/');
  return parts[parts.length - 1] || path;
}

const TERMINAL_STATE_KEY = 'safar_dev_terminal_state';

interface PersistedTerminalState {
  openTabIds: ManagedTargetId[];
  activeTabId: ManagedTargetId;
  levelFilter: 'ALL' | LogLevel;
  liveStreaming: boolean;
  clearedBeforeIso: string | null;
}

export function TerminalApiPage({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];
  const targets = useServiceTargets();
  const logBodyRef = useRef<HTMLDivElement>(null);

  const [initialState] = useState<PersistedTerminalState>(() => {
    const validIds = new Set(targets.map((svc) => svc.id));
    const saved = readStorage<Partial<PersistedTerminalState>>(TERMINAL_STATE_KEY, {});
    const openTabs = Array.isArray(saved.openTabIds)
      ? saved.openTabIds.filter((id): id is ManagedTargetId => validIds.has(id))
      : [];
    const safeOpen: ManagedTargetId[] = openTabs.includes('backend')
      ? openTabs
      : ['backend', ...openTabs];
    const safeActive: ManagedTargetId =
      saved.activeTabId && safeOpen.includes(saved.activeTabId)
        ? saved.activeTabId
        : 'backend';
    return {
      openTabIds: safeOpen,
      activeTabId: safeActive,
      levelFilter:
        saved.levelFilter === 'INFO' ||
        saved.levelFilter === 'AUDIT' ||
        saved.levelFilter === 'WARN' ||
        saved.levelFilter === 'ERROR'
          ? saved.levelFilter
          : 'ALL',
      liveStreaming: typeof saved.liveStreaming === 'boolean' ? saved.liveStreaming : true,
      clearedBeforeIso: typeof saved.clearedBeforeIso === 'string' ? saved.clearedBeforeIso : null,
    };
  });

  const [sources, setSources] = useState<LogSourceSummary[]>([]);
  const [openTabIds, setOpenTabIds] = useState<ManagedTargetId[]>(initialState.openTabIds);
  const [activeTabId, setActiveTabId] = useState<ManagedTargetId>(initialState.activeTabId);
  const [levelFilter, setLevelFilter] = useState<'ALL' | LogLevel>(initialState.levelFilter);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [liveStreaming, setLiveStreaming] = useState(initialState.liveStreaming);
  const [clearedBeforeIso, setClearedBeforeIso] = useState<string | null>(
    initialState.clearedBeforeIso,
  );
  const [copied, setCopied] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [cliInput, setCliInput] = useState('');
  const [cliOutput, setCliOutput] = useState<string | null>(null);

  useEffect(() => {
    writeStorage<PersistedTerminalState>(TERMINAL_STATE_KEY, {
      openTabIds,
      activeTabId,
      levelFilter,
      liveStreaming,
      clearedBeforeIso,
    });
  }, [openTabIds, activeTabId, levelFilter, liveStreaming, clearedBeforeIso]);

  const backendTarget = targets.find((svc) => svc.id === 'backend');
  const backendRunning = backendTarget?.status === 'Running';

  const refreshAllLogs = async () => {
    setRefreshing(true);
    try {
      const res = await fetchServiceLogsMerged();
      setSources(res.sources);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    void fetchServiceLogsMerged().then((res) => {
      if (!cancelled) {
        setSources(res.sources);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [targets]);

  // Realtime polling of real Backend HTTP request logs & DB counts every 3s
  useEffect(() => {
    if (!backendRunning || !liveStreaming) return;
    const interval = window.setInterval(() => {
      void fetchServiceLogsMerged().then((res) => {
        setSources(res.sources);
      });
    }, 3000);
    return () => window.clearInterval(interval);
  }, [backendRunning, liveStreaming]);

  const activeTarget = targets.find((svc) => svc.id === activeTabId) ?? backendTarget;
  const activeIsBackend = activeTarget?.id === 'backend';
  const activeRunning = activeTarget?.status === 'Running';
  const activeSource = activeTarget?.logSourceId
    ? sources.find((s) => s.id === activeTarget.logSourceId) ?? null
    : null;

  // Chronological ascending: oldest at top, newest at BOTTOM
  const mergedLines = [...(activeSource?.lines ?? [])]
    .filter((l) => (!clearedBeforeIso || !activeIsBackend ? true : l.timestamp > clearedBeforeIso))
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  const visibleLines = mergedLines.filter((line) =>
    levelFilter === 'ALL' ? true : line.level === levelFilter,
  );

  // Ctrl+C stops the active running service (unless text is highlighted for copying)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c' && !e.shiftKey && !e.altKey) {
        const selection = window.getSelection()?.toString() ?? '';
        if (selection.length > 0) return;
        if (!activeTarget || activeTarget.status !== 'Running') return;
        e.preventDefault();
        void stopSingleService(activeTarget.id).then((res) => {
          setCliOutput(`^C — ${res.message}`);
          void fetchServiceLogsMerged().then((logsRes) => setSources(logsRes.sources));
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTarget]);

  // Auto-scroll to bottom when new logs arrive or active tab changes
  useEffect(() => {
    const el = logBodyRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [activeTabId, visibleLines.length]);

  const activeProcessed = activeSource?.processedCount ?? 0;
  const activeSuccess = activeSource?.successCount ?? 0;
  const activeFailed = activeSource?.failedCount ?? 0;
  const activeRate =
    activeProcessed > 0
      ? `${((activeSuccess / activeProcessed) * 100).toFixed(1)}%`
      : '0.0%';

  const openServiceTab = (id: ManagedTargetId) => {
    setOpenTabIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setActiveTabId(id);
    setExpandedId(null);
  };

  const closeServiceTab = (id: ManagedTargetId) => {
    if (id === 'backend') return;
    setOpenTabIds((prev) => {
      const next = prev.filter((item) => item !== id);
      if (activeTabId === id) {
        setActiveTabId(next[next.length - 1] ?? 'backend');
      }
      return next.length > 0 ? next : ['backend'];
    });
  };

  const handleToggleOne = (id: string, currentlyRunning: boolean) => {
    const action = currentlyRunning ? stopSingleService(id) : startSingleService(id);
    void action.then((res) => {
      setCliOutput(res.message);
      void refreshAllLogs();
    });
  };

  const handleCliSubmit = (e: FormEvent) => {
    e.preventDefault();
    const raw = cliInput.trim();
    if (!raw) return;
    setCliInput('');
    const [cmd = '', ...rest] = raw.split(/\s+/);
    const arg = rest.join(' ');
    const lower = cmd.toLowerCase();

    if (lower === 'clear') {
      if (activeIsBackend) setClearedBeforeIso(new Date().toISOString());
      setCliOutput(null);
      return;
    }
    if (lower === 'ps') {
      setCliOutput(
        targets
          .map((svc) => `${svc.id.padEnd(18)} ${svc.status.padEnd(8)} ${svc.port ? `:${svc.port}` : '-'}`)
          .join('\n'),
      );
      return;
    }
    if (lower === 'stop') {
      void stopSingleService(arg).then((res) => {
        setCliOutput(res.message);
        void refreshAllLogs();
      });
      return;
    }
    if (lower === 'start') {
      void startSingleService(arg).then((res) => {
        setCliOutput(res.message);
        void refreshAllLogs();
      });
      return;
    }
    if (lower === 'logs' || lower === 'open') {
      const found = resolveTargetId(arg);
      if (found) {
        openServiceTab(found.id);
        setCliOutput(`Opened ${found.name} tab.`);
      } else {
        setCliOutput(`Unknown service '${arg}'. Run "ps" to list service IDs.`);
      }
      return;
    }
    if (lower === 'health') {
      void probeBackendHealth().then((probe) => {
        setCliOutput(`GET /health -> ${probe.status} (${probe.latencyMs}ms)`);
      });
      return;
    }
    setCliOutput('Commands: ps | stop <id> | start <id> | logs <id> | health | clear');
  };

  const handleCopyActive = () => {
    const plain = visibleLines
      .map((l) => `${l.timestamp} [${l.level}] [${l.tag}] ${l.message}`)
      .join('\n');
    void navigator.clipboard?.writeText(plain);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  const handleDownloadActive = () => {
    const plain = visibleLines
      .map((l) => `${l.timestamp} [${l.level}] [${l.tag}] ${l.message}`)
      .join('\n');
    const blob = new Blob([plain], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeTarget?.id ?? 'backend'}-${new Date().toISOString().slice(0, 10)}.log`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="ide-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">{t.terminal.title}</h1>
          <p className="page-subtitle">{t.terminal.subtitle}</p>
        </div>
      </div>

      {/* Unified IDE Workbench: File-Tab Log Terminal + Docked Services Explorer */}
      <div className="ide-shell">
        <section className="ide-main" aria-label={activeTarget?.name ?? 'Terminal'}>
          {/* Multi-File IDE Tab Bar (Pure tabs — controls moved to bottom bar) */}
          <div className="ide-tabbar">
            <div className="ide-tabs-scroll" role="tablist" aria-label="Open log files">
              {openTabIds.map((tabId) => {
                const svc = targets.find((item) => item.id === tabId);
                if (!svc) return null;
                const src = svc.logSourceId
                  ? sources.find((s) => s.id === svc.logSourceId)
                  : undefined;
                const isActive = tabId === activeTabId;
                const isRunning = svc.status === 'Running';
                const tabName = src ? fileNameFromPath(src.logFilePath) : `${svc.id}.log`;

                return (
                  <div
                    key={tabId}
                    role="tab"
                    tabIndex={0}
                    aria-selected={isActive}
                    className={`ide-tab${isActive ? ' active' : ''}`}
                    onClick={() => {
                      setActiveTabId(tabId);
                      setExpandedId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveTabId(tabId);
                        setExpandedId(null);
                      }
                    }}
                  >
                    <span
                      className={`ide-status-dot${
                        !isRunning
                          ? ' stopped'
                          : tabId === 'backend' && !liveStreaming
                          ? ' paused'
                          : ''
                      }`}
                    />
                    <span>{tabName}</span>
                    {tabId !== 'backend' && (
                      <button
                        type="button"
                        className="ide-tab-close"
                        aria-label={`Close ${tabName}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          closeServiceTab(tabId);
                        }}
                      >
                        ×
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Slim Level Filter Tabs + Inline Search */}
          <div className="ide-filter-strip">
            <div className="ide-level-tabs">
              {(['ALL', 'INFO', 'AUDIT', 'WARN', 'ERROR'] as const).map((lvl) => {
                const count =
                  lvl === 'ALL'
                    ? mergedLines.length
                    : mergedLines.filter((l) => l.level === lvl).length;
                return (
                  <button
                    key={lvl}
                    type="button"
                    className={`ide-level-tab${levelFilter === lvl ? ' active' : ''}`}
                    onClick={() => setLevelFilter(lvl)}
                  >
                    <span>{lvl === 'ALL' ? t.terminal.allLevel : lvl}</span>
                    <span className="ide-level-count">{count}</span>
                  </button>
                );
              })}
            </div>

            {activeSource && (
              <span className="mono" style={{ fontSize: '0.68rem', color: '#475569' }}>
                {activeSource.logFilePath}
              </span>
            )}
          </div>

          {/* Monospace Log Stream (Oldest at top -> Newest appended at BOTTOM) */}
          <div ref={logBodyRef} className="ide-log-body">
            {visibleLines.length === 0 ? (
              <div style={{ color: '#475569', padding: 8 }}>
                {t.terminal.emptyLines}
              </div>
            ) : (
              visibleLines.map((line) => {
                const isExpanded = expandedId === line.id;
                return (
                  <div key={line.id}>
                    <button
                      type="button"
                      className="ide-log-row"
                      onClick={() => setExpandedId(isExpanded ? null : line.id)}
                    >
                      <span className="ide-ts">
                        {line.timestamp.replace('T', ' ').slice(11, 19)}
                      </span>
                      <span className={`ide-lvl ${line.level}`}>{line.level}</span>
                      <span className="ide-tag">[{line.tag}]</span>
                      <span className={msgClass(line.level)}>{line.message}</span>
                    </button>
                    {isExpanded && line.payload !== undefined && (
                      <pre className="json-pre" style={{ margin: '4px 6px 8px' }}>
                        {JSON.stringify(line.payload, null, 2)}
                      </pre>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {cliOutput && <div className="ide-cli-output">{cliOutput}</div>}

          <form className="ide-cli-form" onSubmit={handleCliSubmit}>
            <span className="ide-prompt">safar@{activeTarget?.id ?? 'backend'} $</span>
            <input
              className="ide-cli-input"
              placeholder="ps | stop <id> | start <id> | logs <id> | health | clear"
              value={cliInput}
              onChange={(e) => setCliInput(e.target.value)}
            />
          </form>

          {/* Clean Single-Line IDE Status & Action Bar */}
          <footer className="ide-statusbar" aria-label="Active service stats and controls">
            <div className="ide-status-group">
              <span className="ide-status-item">
                <span
                  className={`ide-status-dot${
                    !activeRunning
                      ? ' stopped'
                      : activeIsBackend && !liveStreaming
                      ? ' paused'
                      : ''
                  }`}
                />
                <span>
                  {!activeRunning
                    ? t.terminal.stoppedBadge
                    : activeIsBackend
                    ? liveStreaming
                      ? t.terminal.liveBadge
                      : t.terminal.pausedBadge
                    : t.terminal.runningBadge}
                </span>
              </span>
              {activeTarget?.port && (
                <span className="ide-status-item">:{activeTarget.port}</span>
              )}
              <span className="ide-status-item">
                <span>{t.terminal.reqShort}:</span>
                <span className="ide-stat-val">{activeProcessed.toLocaleString()}</span>
              </span>
              <span className="ide-status-item">
                <span>✓</span>
                <span className="ide-stat-ok">{activeSuccess.toLocaleString()}</span>
              </span>
              <span className="ide-status-item">
                <span>✕</span>
                <span className={activeFailed > 0 ? 'ide-stat-err' : 'ide-stat-val'}>
                  {activeFailed.toLocaleString()}
                </span>
              </span>
              <span className="ide-status-item">{activeRate}</span>
              <span className="ide-status-item" style={{ color: '#475569' }}>
                {visibleLines.length} {t.terminal.linesWord}
              </span>
            </div>

            <div className="ide-tab-actions">
              {activeIsBackend && (
                <button
                  type="button"
                  className="ide-tool-btn"
                  disabled={!backendRunning}
                  onClick={() => setLiveStreaming((prev) => !prev)}
                >
                  {liveStreaming ? t.terminal.pauseBtn : t.terminal.resumeBtn}
                </button>
              )}
              <button
                type="button"
                className="ide-tool-btn"
                disabled={refreshing}
                onClick={() => void refreshAllLogs()}
              >
                {refreshing ? '...' : t.terminal.refreshBtn}
              </button>
              <button type="button" className="ide-tool-btn" onClick={handleCopyActive}>
                {copied ? t.terminal.copiedBtn : t.terminal.copyBtn}
              </button>
              <button type="button" className="ide-tool-btn" onClick={handleDownloadActive}>
                .log
              </button>
              {activeIsBackend && (
                <button
                  type="button"
                  className="ide-tool-btn"
                  onClick={() => setClearedBeforeIso(new Date().toISOString())}
                >
                  {t.terminal.clearBtn}
                </button>
              )}
              {activeTarget && (
                <button
                  type="button"
                  className={`ide-tool-btn ${activeRunning ? 'stop' : 'start'}`}
                  title={activeRunning ? t.terminal.stopShortcutTitle : t.terminal.startTitle}
                  onClick={() => handleToggleOne(activeTarget.id, Boolean(activeRunning))}
                >
                  {activeRunning ? `${t.terminal.stopBtn} (^C)` : t.terminal.startBtn}
                </button>
              )}
            </div>
          </footer>
        </section>

        {/* Right Docked IDE Services Sidebar (Click opens file tab in main terminal) */}
        <aside className="ide-sidebar" aria-label={t.terminal.servicesHeading}>
          <div className="ide-sidebar-head">
            <span>{t.terminal.servicesHeading} ({targets.length})</span>
            <button
              type="button"
              className="ide-tool-btn"
              disabled={refreshing}
              onClick={() => void refreshAllLogs()}
            >
              {refreshing ? '...' : '↻'}
            </button>
          </div>

          <div className="ide-svc-list">
            {targets.map((svc) => {
              const isRunning = svc.status === 'Running';
              const isActive = svc.id === activeTabId;
              const src = svc.logSourceId
                ? sources.find((s) => s.id === svc.logSourceId)
                : undefined;

              return (
                <div
                  key={svc.id}
                  role="button"
                  tabIndex={0}
                  className={`ide-svc-row${isActive ? ' active' : ''}`}
                  onClick={() => openServiceTab(svc.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openServiceTab(svc.id);
                    }
                  }}
                >
                  <div className="ide-svc-info">
                    <div className="ide-svc-line1">
                      <span className={`ide-status-dot${!isRunning ? ' stopped' : ''}`} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {svc.name}
                      </span>
                    </div>
                    <div className="ide-svc-line2">
                      {svc.port ? `:${svc.port}` : svc.id}
                      {src ? ` · ${src.processedCount.toLocaleString()} ${t.terminal.reqShort}` : ''}
                    </div>
                  </div>

                  <div className="ide-svc-actions">
                    <button
                      type="button"
                      className={`ide-mini-stop${!isRunning ? ' start' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleOne(svc.id, isRunning);
                      }}
                    >
                      {isRunning ? t.terminal.stopBtn : t.terminal.startBtn}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
