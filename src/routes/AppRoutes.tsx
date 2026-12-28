import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  fetchDeveloperProfile,
  loginDeveloper,
  logoutDeveloper,
  restoreDeveloperSession,
  type DeveloperAuthSession,
} from '../api/auth.api';
import { ApiClientError, clearStoredSession } from '../api/client';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { AuditLogsPage } from '../pages/AuditLogsPage';
import { DashboardPage } from '../pages/DashboardPage';
import { GatewayStatusPage } from '../pages/GatewayStatusPage';
import { LoginPage } from '../pages/LoginPage';
import { ProfilePage } from '../pages/ProfilePage';
import { ServicesPage } from '../pages/ServicesPage';
import { SystemConfigPage } from '../pages/SystemConfigPage';
import { UsersRbacPage } from '../pages/UsersRbacPage';
import type { Language, ThemeMode } from '../types';

export function AppRoutes() {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<DeveloperAuthSession | null>(() =>
    restoreDeveloperSession(),
  );
  const [lang, setLang] = useState<Language>(
    () => session?.user.preferredLang ?? 'EN',
  );
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem('safar_dev_theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('safar_dev_theme', theme);
    } catch {
      // Ignore storage quota errors.
    }
  }, [theme]);

  useEffect(() => {
    const onAuthExpired = () => {
      setSession(null);
      queryClient.clear();
    };
    window.addEventListener('safar:auth-expired', onAuthExpired);
    return () => window.removeEventListener('safar:auth-expired', onAuthExpired);
  }, [queryClient]);

  useEffect(() => {
    let cancelled = false;
    void fetchDeveloperProfile().then((next) => {
      if (!cancelled) {
        setSession(next);
      }
    });
    return () => {
      cancelled = true;
    };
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
        setAuthError('Authentication failed. Verify your System Admin credentials.');
      }
    }
  };

  const handleLogout = () => {
    void logoutDeveloper();
    setSession(null);
    setAuthError(null);
    queryClient.clear();
  };

  const handleAccountDeleted = () => {
    clearStoredSession();
    setSession(null);
    setAuthError(null);
    queryClient.clear();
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
                adminName={session?.user.name ?? ''}
                adminEmail={session?.user.email ?? ''}
                mode="live"
                lang={lang}
                onLangChange={setLang}
                onLogout={handleLogout}
                theme={theme}
                onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage lang={lang} />} />
          <Route path="services" element={<ServicesPage lang={lang} />} />
          <Route path="users" element={<UsersRbacPage lang={lang} />} />
          <Route path="gateways" element={<GatewayStatusPage lang={lang} />} />
          <Route path="audit" element={<AuditLogsPage lang={lang} />} />
          <Route path="config" element={<SystemConfigPage lang={lang} />} />
          <Route
            path="profile"
            element={
              <ProfilePage
                lang={lang}
                fallbackUser={session?.user ?? null}
                onAccountDeleted={handleAccountDeleted}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
