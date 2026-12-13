import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { loginDeveloper } from '../api/auth.api';
import { INITIAL_MANAGERS } from '../api/users.api';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { AuditLogsPage } from '../pages/AuditLogsPage';
import { DashboardPage } from '../pages/DashboardPage';
import { GatewayStatusPage } from '../pages/GatewayStatusPage';
import { LoginPage } from '../pages/LoginPage';
import { SystemConfigPage } from '../pages/SystemConfigPage';
import { UsersRbacPage } from '../pages/UsersRbacPage';
import type { Language, TopLevelManager } from '../types';

export function AppRoutes() {
  const [user, setUser] = useState<ReturnType<typeof loginDeveloper> | null>(() => loginDeveloper(''));
  const [lang, setLang] = useState<Language>('EN');
  const [managers, setManagers] = useState<TopLevelManager[]>(INITIAL_MANAGERS);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage onLogin={(e) => setUser(loginDeveloper(e))} />} />
        <Route
          path="/"
          element={
            <ProtectedRoute isAuthenticated={Boolean(user)}>
              <DashboardLayout devName={user?.name ?? ''} lang={lang} onLangChange={setLang} onLogout={() => setUser(null)} />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route
            path="users"
            element={
              <UsersRbacPage
                managers={managers}
                onAdd={(m) => setManagers((p) => [{ ...m, id: `mgr-${Date.now()}` }, ...p])}
                onDelete={(id) => setManagers((p) => p.filter((m) => m.id !== id))}
              />
            }
          />
          <Route path="gateways" element={<GatewayStatusPage />} />
          <Route path="audit" element={<AuditLogsPage />} />
          <Route path="config" element={<SystemConfigPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
