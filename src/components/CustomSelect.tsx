import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';
import { createPortal } from 'react-dom';
import './CustomSelect.css';

export interface SelectOption {
  value: string;
  label: string;
  badge?: string;
  group?: string;
}

interface CustomSelectProps {
  id?: string;
  ariaLabel?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  compact?: boolean;
  inline?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  className?: string;
}

export function CustomSelect({
  id,
  ariaLabel,
  value,
  options,
  onChange,
  placeholder = 'Select...',
  disabled = false,
  compact = false,
  inline = false,
  searchable = false,
  searchPlaceholder = 'Filter options...',
  className,
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [menuStyle, setMenuStyle] = useState<CSSProperties | null>(null);
  const [portalHost, setPortalHost] = useState<HTMLElement>(() => document.body);
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selected = options.find((o) => o.value === value);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!searchable || !q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.value.toLowerCase().includes(q) ||
        (opt.group?.toLowerCase().includes(q) ?? false) ||
        (opt.badge?.toLowerCase().includes(q) ?? false),
    );
  }, [options, query, searchable]);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const hasGroups = options.some((o) => Boolean(o.group));
    const estimatedHeight = Math.min(
      320,
      options.length * 36 + (hasGroups ? 72 : 0) + (searchable ? 46 : 0) + 16,
    );
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUp = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;

    const minWidth = Math.max(rect.width, searchable ? 236 : 168);
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - minWidth - 8));

    setPortalHost(trigger.closest('dialog') ?? document.body);
    setMenuStyle({
      position: 'fixed',
      left,
      minWidth,
      maxWidth: Math.max(minWidth, Math.min(340, window.innerWidth - 16)),
      ...(openUp
        ? { bottom: Math.max(8, window.innerHeight - rect.top + 6) }
        : { top: Math.min(window.innerHeight - 8, rect.bottom + 6) }),
    });
  }, [options, searchable]);

  useEffect(() => {
    if (!open) return;
    if (searchable) {
      setTimeout(() => searchRef.current?.focus(), 0);
    }
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !containerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
        setQuery('');
      }
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, searchable, updatePosition]);

  const openMenu = () => {
    if (disabled || options.length === 0) return;
    setQuery('');
    const idx = options.findIndex((o) => o.value === value);
    setFocusedIndex(idx >= 0 ? idx : 0);
    updatePosition();
    setOpen(true);
  };

  const toggleOpen = () => {
    if (open) {
      setOpen(false);
      setQuery('');
    } else {
      openMenu();
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (disabled) return;
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        openMenu();
      }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      setQuery('');
      triggerRef.current?.focus();
    } else if (e.key === 'ArrowDown' && filteredOptions.length > 0) {
      e.preventDefault();
      setFocusedIndex((prev) => (prev + 1) % filteredOptions.length);
    } else if (e.key === 'ArrowUp' && filteredOptions.length > 0) {
      e.preventDefault();
      setFocusedIndex((prev) => (prev - 1 + filteredOptions.length) % filteredOptions.length);
    } else if (e.key === 'Enter' && filteredOptions[focusedIndex]) {
      e.preventDefault();
      onChange(filteredOptions[focusedIndex].value);
      setOpen(false);
      setQuery('');
      triggerRef.current?.focus();
    }
  };

  const activeFocusedIdx = Math.min(focusedIndex, Math.max(0, filteredOptions.length - 1));

  // Build grouped render list while preserving option order
  const renderedEntries = useMemo(() => {
    const out: Array<
      | { kind: 'group'; label: string }
      | { kind: 'option'; opt: SelectOption; idx: number }
    > = [];
    let lastGroup: string | undefined;
    filteredOptions.forEach((opt, idx) => {
      if (opt.group && opt.group !== lastGroup) {
        out.push({ kind: 'group', label: opt.group });
        lastGroup = opt.group;
      } else if (!opt.group) {
        lastGroup = undefined;
      }
      out.push({ kind: 'option', opt, idx });
    });
    return out;
  }, [filteredOptions]);

  return (
    <div
      ref={containerRef}
      className={`cselect${compact ? ' compact' : ''}${inline ? ' inline' : ''}${open ? ' open' : ''}${className ? ` ${className}` : ''}`}
      onKeyDown={handleKeyDown}
    >
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        className="cselect-trigger"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={toggleOpen}
      >
        <span className={`cselect-value${!selected ? ' placeholder' : ''}`}>
          {selected?.badge && <span className="cselect-badge">{selected.badge}</span>}
          <span>{selected ? selected.label : placeholder}</span>
        </span>
        <svg
          className="cselect-caret"
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open &&
        menuStyle &&
        createPortal(
          <div
            ref={menuRef}
            data-cselect-menu="true"
            className="cselect-menu"
            role="listbox"
            aria-label={ariaLabel}
            style={menuStyle}
            onKeyDown={handleKeyDown}
          >
            {searchable && (
              <div className="cselect-search-wrap">
                <input
                  ref={searchRef}
                  type="text"
                  className="cselect-search"
                  placeholder={searchPlaceholder}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setFocusedIndex(0);
                  }}
                />
              </div>
            )}
            <div className="cselect-list">
              {renderedEntries.length === 0 ? (
                <div className="cselect-empty">No matching options</div>
              ) : (
                renderedEntries.map((entry, rowIdx) => {
                  if (entry.kind === 'group') {
                    return (
                      <div key={`grp-${entry.label}-${rowIdx}`} className="cselect-group-label">
                        {entry.label}
                      </div>
                    );
                  }
                  const { opt, idx } = entry;
                  const isSelected = opt.value === value;
                  const isFocused = idx === activeFocusedIdx;
                  return (
                    <button
                      key={`${opt.group ?? 'default'}-${opt.value}`}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      className={`cselect-option${isSelected ? ' selected' : ''}${isFocused ? ' focused' : ''}`}
                      onMouseEnter={() => setFocusedIndex(idx)}
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                        setQuery('');
                        triggerRef.current?.focus();
                      }}
                    >
                      <span className="cselect-option-main">
                        {opt.badge && <span className="cselect-badge">{opt.badge}</span>}
                        <span>{opt.label}</span>
                      </span>
                      {isSelected && (
                        <svg
                          className="cselect-check"
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          portalHost,
        )}
    </div>
  );
}
