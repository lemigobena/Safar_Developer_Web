import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import {
  fetchDeveloperProfile,
  loginDeveloper,
  logoutDeveloper,
  restoreDeveloperSession,
  type DeveloperAuthSession,
} from '../api/auth.api';
import { ApiClientError } from '../api/client';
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
  const [session, setSession] = useState<DeveloperAuthSession | null>(() =>
    restoreDeveloperSession(),
  );
  const [lang, setLang] = useState<Language>(
    () => session?.user.preferredLang ?? 'EN',
  );
  const [authError, setAuthError] = useState<string | null>(null);
  const [managers, setManagers] = useState<TopLevelManager[]>(INITIAL_MANAGERS);

  useEffect(() => {
    void fetchDeveloperProfile().then((next) => {
      if (next) {
        setSession(next);
      }
    });
  }, []);

  const handleLogin = async (email: string, password: string) => {
    setAuthError(null);
    try {
      const next = await loginDeveloper(email, password);
      setSession(next);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setAuthError(err.message);
      } else {
        setAuthError('Authentication failed. Verify your Developer credentials.');
      }
    }
  };

  const handleLogout = () => {
    logoutDeveloper();
    setSession(null);
    setAuthError(null);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            session ? (
              <Navigate to="/" replace />
            ) : (
              <LoginPage
                lang={lang}
                onLangChange={setLang}
                onLogin={handleLogin}
                errorMessage={authError}
              />
            )
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute isAuthenticated={Boolean(session)}>
              <DashboardLayout
                devName={session?.user.name ?? ''}
                mode={session?.mode ?? 'fallback'}
                lang={lang}
                onLangChange={setLang}
                onLogout={handleLogout}
              />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage lang={lang} managers={managers} />} />
          <Route
            path="users"
            element={
              <UsersRbacPage
                managers={managers}
                onAdd={(m) =>
                  setManagers((p) => [
                    {
                      ...m,
                      id: `mgr-${Date.now()}`,
                    },
                    ...p,
                  ])
                }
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
