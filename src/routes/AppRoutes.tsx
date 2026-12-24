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
import {
  FALLBACK_REGIONS,
  fetchManagedAccounts,
  INITIAL_MANAGERS,
  provisionManagedAccount,
  toggleManagedAccountStatus,
  unlockManagedAccount,
  type ProvisionManagerPayload,
} from '../api/users.api';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { AuditLogsPage } from '../pages/AuditLogsPage';
import { BackupRestorePage } from '../pages/BackupRestorePage';
import { DashboardPage } from '../pages/DashboardPage';
import { GatewayStatusPage } from '../pages/GatewayStatusPage';
import { LoginPage } from '../pages/LoginPage';
import { ServiceControlPage } from '../pages/ServiceControlPage';
import { SystemConfigPage } from '../pages/SystemConfigPage';
import { UsersRbacPage } from '../pages/UsersRbacPage';
import { WorkbenchPage } from '../pages/WorkbenchPage';
import type {
  Language,
  ManagedAccountRole,
  RegionOption,
  TopLevelManager,
} from '../types';

export function AppRoutes() {
  const [session, setSession] = useState<DeveloperAuthSession | null>(() =>
    restoreDeveloperSession(),
  );
  const [lang, setLang] = useState<Language>(
    () => session?.user.preferredLang ?? 'EN',
  );
  const [authError, setAuthError] = useState<string | null>(null);
  const [managers, setManagers] = useState<TopLevelManager[]>(INITIAL_MANAGERS);
  const [regions, setRegions] = useState<RegionOption[]>(FALLBACK_REGIONS);

  useEffect(() => {
    let cancelled = false;
    void fetchDeveloperProfile().then((next) => {
      if (!cancelled && next) {
        setSession(next);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    void fetchManagedAccounts().then((data) => {
      if (!cancelled) {
        setManagers(data.accounts);
        setRegions(data.regions);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [session]);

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

  const handleProvision = async (payload: ProvisionManagerPayload) => {
    const created = await provisionManagedAccount(payload, regions);
    setManagers((prev) => [created, ...prev]);
  };

  const handleToggleStatus = async (
    id: string,
    role: ManagedAccountRole,
    nextActive: boolean,
  ) => {
    const updated = await toggleManagedAccountStatus(id, role, nextActive);
    setManagers((prev) =>
      prev.map((m) =>
        m.id === updated.id ? { ...m, isActive: updated.isActive } : m,
      ),
    );
  };

  const handleUnlock = async (id: string, role: ManagedAccountRole) => {
    const unlocked = await unlockManagedAccount(id, role);
    setManagers((prev) =>
      prev.map((m) =>
        m.id === unlocked.id
          ? { ...m, failedAttempts: 0, lockedUntil: null }
          : m,
      ),
    );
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
                lang={lang}
                managers={managers}
                regions={regions}
                onProvision={handleProvision}
                onToggleStatus={handleToggleStatus}
                onUnlock={handleUnlock}
              />
            }
          />
          <Route path="gateways" element={<GatewayStatusPage lang={lang} />} />
          <Route path="audit" element={<AuditLogsPage lang={lang} />} />
          <Route path="workbench" element={<WorkbenchPage lang={lang} />} />
          <Route path="services" element={<ServiceControlPage lang={lang} />} />
          <Route path="backups" element={<BackupRestorePage lang={lang} />} />
          <Route path="config" element={<SystemConfigPage lang={lang} />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
