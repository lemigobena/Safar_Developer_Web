import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import type { Language } from '../types';

export function DashboardLayout({
  devName,
  lang,
  onLangChange,
  onLogout,
}: {
  devName: string;
  lang: Language;
  onLangChange: (lang: Language) => void;
  onLogout: () => void;
}) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-col">
        <Navbar devName={devName} lang={lang} onLangChange={onLangChange} onLogout={onLogout} />
        <main className="page-content"><Outlet /></main>
      </div>
    </div>
  );
}
