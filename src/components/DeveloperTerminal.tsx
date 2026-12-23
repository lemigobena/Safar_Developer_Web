import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { API_BASE_URL } from '../api/client';
import {
  fetchServiceLogsMerged,
  getServiceTargetsSnapshot,
  probeBackendHealth,
  startSingleService,
  stopSingleService,
} from '../api/services.api';
import { fetchDiagnosticsOverview } from '../api/system.api';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language } from '../types';

interface TerminalLine {
  id: number;
  kind: 'cmd' | 'ok' | 'info' | 'warn' | 'err' | 'muted';
  text: string;
  i18nKey?: 'welcomeLine' | 'hintLine';
}

const KNOWN_COMMANDS = [
  'help',
  'ps',
  'services',
  'stop backend',
  'stop postgres',
  'stop station-operator',
  'stop station-manager',
  'stop regional-manager',
  'stop federal-manager',
  'stop passenger-mobile',
  'stop driver-mobile',
  'start backend',
  'start postgres',
  'start station-operator',
  'logs backend',
  'logs station-operator',
  'health',
  'status',
  'users',
  'clear',
];

export function DeveloperTerminal({
  lang = 'EN',
  height = 260,
  onClose,
  onToggleExpand,
  expanded = false,
  dockMode = false,
}: {
  lang?: Language;
  height?: number;
  onClose?: () => void;
  onToggleExpand?: () => void;
  expanded?: boolean;
  dockMode?: boolean;
}) {
  const t = TRANSLATIONS[lang];
  const [lines, setLines] = useState<TerminalLine[]>([
    { id: 1, kind: 'info', text: '', i18nKey: 'welcomeLine' },
    { id: 2, kind: 'muted', text: '', i18nKey: 'hintLine' },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);

  const nextIdRef = useRef(10);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [lines]);

  const appendLines = (entries: Array<Omit<TerminalLine, 'id'>>) => {
    setLines((prev) => [
      ...prev.slice(-240),
      ...entries.map((entry) => {
        nextIdRef.current += 1;
        return { id: nextIdRef.current, ...entry };
      }),
    ]);
  };

  const runCommand = async (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    setHistory((prev) => [trimmed, ...prev.slice(0, 49)]);
    setHistoryIdx(-1);
    appendLines([{ kind: 'cmd', text: `lemi@safar:~$ ${trimmed}` }]);

    const parts = trimmed.split(/\s+/);
    const cmd = (parts[0] ?? '').toLowerCase();
    const argStr = parts.slice(1).join(' ').trim();

    if (cmd === 'clear' || cmd === 'cls') {
      setLines([]);
      return;
    }

    setRunning(true);
    try {
      if (cmd === 'help' || cmd === '?') {
        appendLines([
          { kind: 'info', text: 'Allowed Terminal Actions (one service at a time):' },
          { kind: 'muted', text: '  ps | services         List backend, database & all portals with status' },
          { kind: 'muted', text: '  stop <service>        Stop backend, postgres, or a portal one by one' },
          { kind: 'muted', text: '  start <service>       Start a stopped service one by one' },
          { kind: 'muted', text: '  logs <service>        Print recent logs for a specific service' },
          { kind: 'muted', text: '  health                Probe Backend /health endpoint' },
          { kind: 'muted', text: '  users | status        Show active platform users & driver counts' },
          { kind: 'muted', text: '  clear                 Clear terminal buffer' },
        ]);
        return;
      }

      if (cmd === 'ps' || cmd === 'services') {
        const list = getServiceTargetsSnapshot();
        appendLines(
          list.map((svc) => ({
            kind: svc.status === 'Running' ? ('ok' as const) : ('warn' as const),
            text: `${svc.id.padEnd(20)} | ${svc.status.padEnd(8)} | ${svc.kind.padEnd(11)} | ${svc.port ? `:${svc.port}` : 'mobile/gw'}`,
          })),
        );
        return;
      }

      if (cmd === 'stop') {
        const res = await stopSingleService(argStr);
        appendLines([{ kind: res.ok ? 'warn' : 'err', text: res.message }]);
        return;
      }

      if (cmd === 'start') {
        const res = await startSingleService(argStr);
        appendLines([{ kind: res.ok ? 'ok' : 'err', text: res.message }]);
        return;
      }

      if (cmd === 'logs') {
        if (!argStr) {
          appendLines([
            {
              kind: 'err',
              text: 'Specify a service: logs <service> (e.g. "logs backend", "logs station-operator").',
            },
          ]);
          return;
        }
        const { sources } = await fetchServiceLogsMerged(argStr);
        const target = sources[0];
        if (!target) {
          appendLines([
            {
              kind: 'err',
              text: `No log stream found for '${argStr}'. Run "ps" to view service IDs.`,
            },
          ]);
          return;
        }
        appendLines([
          { kind: 'info', text: `--- ${target.name} (${target.logFilePath}) ---` },
          ...target.lines.slice(0, 12).map((l) => ({
            kind:
              l.level === 'ERROR'
                ? ('err' as const)
                : l.level === 'WARN'
                  ? ('warn' as const)
                  : ('muted' as const),
            text: `${l.timestamp.replace('T', ' ').slice(0, 19)} [${l.level.padEnd(5)}] [${l.tag}] ${l.message}`,
          })),
        ]);
        return;
      }

      if (cmd === 'health' || cmd === 'ping') {
        const res = await probeBackendHealth();
        appendLines([
          {
            kind: res.reachable ? 'ok' : 'err',
            text: `HTTP ${res.status} (${res.latencyMs}ms)\n${JSON.stringify(res.body, null, 2)}`,
          },
        ]);
        return;
      }

      if (cmd === 'status' || cmd === 'users') {
        const { overview, isFallback } = await fetchDiagnosticsOverview();
        const totalUsers = Object.values(overview.roleCounts).reduce((a, b) => a + b, 0);
        const drivers = overview.roleCounts.DRIVER;
        const passengers = overview.roleCounts.PASSENGER;
        appendLines([
          {
            kind: isFallback ? 'warn' : 'ok',
            text: `[${isFallback ? 'PREVIEW' : 'LIVE'}] service=${overview.serviceStatus} activeUsers=${totalUsers} activeDrivers=${drivers} passengers=${passengers} staff=${totalUsers - drivers - passengers}`,
          },
        ]);
        return;
      }

      appendLines([
        {
          kind: 'err',
          text: `Command '${cmd}' is not permitted or unknown. Allowed: ps, stop <service>, start <service>, logs <service>, health, users, clear.`,
        },
      ]);
    } catch (err) {
      appendLines([
        {
          kind: 'err',
          text: err instanceof Error ? err.message : 'Command failed',
        },
      ]);
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cmd = input;
    setInput('');
    void runCommand(cmd);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const next = Math.min(history.length - 1, historyIdx + 1);
      if (history[next] !== undefined) {
        setHistoryIdx(next);
        setInput(history[next]);
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = historyIdx - 1;
      if (next < 0) {
        setHistoryIdx(-1);
        setInput('');
      } else if (history[next] !== undefined) {
        setHistoryIdx(next);
        setInput(history[next]);
      }
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const lower = input.trim().toLowerCase();
      if (!lower) return;
      const match = KNOWN_COMMANDS.find((c) => c.startsWith(lower));
      if (match) {
        setInput(match);
      }
    }
  };

  const renderLineText = (line: TerminalLine) =>
    line.i18nKey ? t.terminal[line.i18nKey] : line.text;

  const handleCopyOutput = () => {
    void navigator.clipboard?.writeText(lines.map(renderLineText).join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="terminal-shell" onClick={() => inputRef.current?.focus()}>
      <div className="terminal-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="terminal-dots" aria-hidden="true">
            <span className="terminal-dot" style={{ background: '#EF4444' }} />
            <span className="terminal-dot" style={{ background: '#F59E0B' }} />
            <span className="terminal-dot" style={{ background: '#10B981' }} />
          </span>
          <strong className="mono" style={{ color: '#F1F5F9' }}>
            safar-cli
          </strong>
          <span className="mono" style={{ color: '#64748B' }}>
            • {API_BASE_URL}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {['ps', 'health', 'users', 'logs backend'].map((quick) => (
            <button
              key={quick}
              type="button"
              className="btn btn-outline btn-sm mono"
              style={{ padding: '2px 8px', fontSize: '0.7rem' }}
              onClick={(e) => {
                e.stopPropagation();
                void runCommand(quick);
              }}
            >
              {quick}
            </button>
          ))}
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ padding: '2px 8px', fontSize: '0.7rem' }}
            onClick={(e) => {
              e.stopPropagation();
              handleCopyOutput();
            }}
          >
            {copied ? `✓ ${t.terminal.copiedBtn}` : t.terminal.copyBtn}
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ padding: '2px 8px', fontSize: '0.7rem' }}
            onClick={(e) => {
              e.stopPropagation();
              setLines([]);
            }}
          >
            {t.terminal.clearBtn}
          </button>
          {dockMode && onToggleExpand && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ padding: '2px 8px', fontSize: '0.7rem' }}
              onClick={(e) => {
                e.stopPropagation();
                onToggleExpand();
              }}
            >
              {expanded ? t.terminal.compactBtn : t.terminal.expandBtn}
            </button>
          )}
          {dockMode && onClose && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ padding: '2px 8px', fontSize: '0.7rem' }}
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
            >
              ×
            </button>
          )}
        </div>
      </div>

      <div ref={bodyRef} className="terminal-body" style={{ height }}>
        {lines.map((line) => (
          <div key={line.id} className={`terminal-line ${line.kind}`}>
            {renderLineText(line)}
          </div>
        ))}
      </div>

      <form className="terminal-prompt-row" onSubmit={handleSubmit}>
        <span style={{ color: '#2DD4BF', fontWeight: 700 }}>❯</span>
        <span style={{ color: '#94A3B8' }}>safar</span>
        <input
          ref={inputRef}
          aria-label="SAFAR CLI command input"
          className="terminal-input"
          placeholder={running ? t.terminal.runningPlaceholder : t.terminal.inputPlaceholder}
          value={input}
          disabled={running}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
      </form>
    </div>
  );
}
