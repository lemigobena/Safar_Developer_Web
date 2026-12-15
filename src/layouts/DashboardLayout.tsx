import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import type { Language } from '../types';

export function DashboardLayout({
  devName,
  mode,
  lang,
  onLangChange,
  onLogout,
}: {
  devName: string;
  mode: 'live' | 'fallback';
  lang: Language;
  onLangChange: (lang: Language) => void;
  onLogout: () => void;
}) {
  return (
    <div className="app-shell">
      <Sidebar lang={lang} />
      <div className="main-col">
        <Navbar
          devName={devName}
          mode={mode}
          lang={lang}
          onLangChange={onLangChange}
          onLogout={onLogout}
        />
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
