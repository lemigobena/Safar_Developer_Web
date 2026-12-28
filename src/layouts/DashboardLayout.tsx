import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { CommandPalette } from '../components/CommandPalette';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import type { Language, ThemeMode } from '../types';

export function DashboardLayout({
  adminName,
  adminEmail,
  mode,
  lang,
  onLangChange,
  onLogout,
  theme,
  onToggleTheme,
}: {
  adminName: string;
  adminEmail: string;
  mode: 'live' | 'fallback';
  lang: Language;
  onLangChange: (lang: Language) => void;
  onLogout: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}) {
  const [cmdOpen, setCmdOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="app-shell">
      <Sidebar
        lang={lang}
        theme={theme}
        adminName={adminName}
        adminEmail={adminEmail}
        onLogout={onLogout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />
      <div className="main-col">
        <Navbar
          mode={mode}
          lang={lang}
          onLangChange={onLangChange}
          onOpenPalette={() => setCmdOpen(true)}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onOpenMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
        />
        <main className="page-content">
          <div className="page-inner">
            <Outlet />
          </div>
        </main>
      </div>

      <CommandPalette
        lang={lang}
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onLangChange={onLangChange}
        onLogout={onLogout}
      />
    </div>
  );
}
