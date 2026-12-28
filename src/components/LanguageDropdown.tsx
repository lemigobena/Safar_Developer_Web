import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import type { Language } from '../types';
import './LanguageDropdown.css';

interface LanguageOption {
  code: Language;
  nativeLabel: string;
  shortLabel: string;
}

const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'EN', nativeLabel: 'English', shortLabel: 'EN' },
  { code: 'AM', nativeLabel: 'አማርኛ', shortLabel: 'አማርኛ' },
  { code: 'AO', nativeLabel: 'Afaan Oromoo', shortLabel: 'AO' },
];

interface LanguageDropdownProps {
  value: Language;
  onChange: (lang: Language) => void;
  variant?: 'topbar' | 'standalone';
  colorMode?: 'day' | 'night';
}

export function LanguageDropdown({
  value,
  onChange,
  variant = 'topbar',
  colorMode,
}: LanguageDropdownProps) {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState<CSSProperties | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number>(() =>
    Math.max(0, LANGUAGE_OPTIONS.findIndex((o) => o.code === value)),
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const active = LANGUAGE_OPTIONS.find((o) => o.code === value) ?? LANGUAGE_OPTIONS[0]!;

  const updatePosition = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setMenuStyle({
      position: 'fixed',
      top: rect.bottom + 8,
      right: Math.max(8, window.innerWidth - rect.right),
    });
  };

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !containerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const handleReposition = () => updatePosition();
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [open]);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedIndex(Math.max(0, LANGUAGE_OPTIONS.findIndex((o) => o.code === value)));
        updatePosition();
        setOpen(true);
      }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex((prev) => (prev + 1) % LANGUAGE_OPTIONS.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex((prev) => (prev - 1 + LANGUAGE_OPTIONS.length) % LANGUAGE_OPTIONS.length);
    } else if (e.key === 'Enter' || e.key === ' ') {
      const picked = LANGUAGE_OPTIONS[focusedIndex];
      if (picked) {
        e.preventDefault();
        onChange(picked.code);
        setOpen(false);
      }
    }
  };

  const toggleOpen = () => {
    if (!open) {
      setFocusedIndex(Math.max(0, LANGUAGE_OPTIONS.findIndex((o) => o.code === value)));
      updatePosition();
      setOpen(true);
    } else {
      setOpen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`lang-dd${variant === 'standalone' ? ' standalone' : ''}${open ? ' open' : ''}`}
      onKeyDown={handleKeyDown}
    >
      <button
        ref={triggerRef}
        type="button"
        className="lang-dd-trigger"
        aria-label="Language"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={toggleOpen}
      >
        <svg
          className="lang-dd-globe"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
        <span className="lang-dd-label">{active.shortLabel}</span>
        <svg
          className="lang-dd-caret"
          width="12"
          height="12"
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
            className="lang-dd-menu"
            data-time={colorMode}
            role="listbox"
            aria-label="Language"
            style={menuStyle}
          >
            {LANGUAGE_OPTIONS.map((opt, idx) => {
              const selected = opt.code === value;
              const focused = idx === focusedIndex;
              return (
                <button
                  key={opt.code}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={`lang-dd-item${selected ? ' selected' : ''}${focused ? ' focused' : ''}`}
                  onMouseEnter={() => setFocusedIndex(idx)}
                  onClick={() => {
                    onChange(opt.code);
                    setOpen(false);
                  }}
                >
                  <span className="lang-dd-item-main">
                    <span className="lang-dd-code">{opt.code}</span>
                    <span>{opt.nativeLabel}</span>
                  </span>
                  {selected && (
                    <svg
                      className="lang-dd-check"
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
            })}
          </div>,
          document.body,
        )}
    </div>
  );
}
