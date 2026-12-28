import { useState, type FormEvent } from 'react';
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import {
  changeSystemAdminPassword,
  deleteSystemAdminAccount,
  fetchDeveloperProfile,
} from '../api/auth.api';
import type { DeveloperUser, Language } from '../types';
import './ProfilePage.css';

interface ProfilePageProps {
  lang: Language;
  fallbackUser: DeveloperUser | null;
  onAccountDeleted: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SA';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase();
}

export function ProfilePage({ fallbackUser, onAccountDeleted }: ProfilePageProps) {
  const { data: session } = useQuery({
    queryKey: ['system-admin-profile'],
    queryFn: fetchDeveloperProfile,
    refetchInterval: 1000,
    placeholderData: keepPreviousData,
  });

  const user = session?.user ?? fallbackUser;

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwBanner, setPwBanner] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null,
  );

  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [delError, setDelError] = useState<string | null>(null);

  const changePwMutation = useMutation({
    mutationFn: changeSystemAdminPassword,
    onSuccess: () => {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPwBanner({
        kind: 'success',
        text: 'Password updated successfully.',
      });
    },
    onError: (err) => {
      setPwBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to change password.',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteSystemAdminAccount,
    onSuccess: () => {
      onAccountDeleted();
    },
    onError: (err) => {
      setDelError(err instanceof Error ? err.message : 'Unable to delete account.');
    },
  });

  const handlePasswordSubmit = (e: FormEvent) => {
    e.preventDefault();
    setPwBanner(null);
    if (newPassword.length < 8) {
      setPwBanner({ kind: 'error', text: 'New password must be at least 8 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwBanner({ kind: 'error', text: 'New password and confirmation do not match.' });
      return;
    }
    changePwMutation.mutate({ currentPassword, newPassword });
  };

  const handleDeleteSubmit = (e: FormEvent) => {
    e.preventDefault();
    setDelError(null);
    if (deleteConfirmText.trim().toUpperCase() !== 'DELETE') {
      setDelError('Type DELETE to confirm account deletion.');
      return;
    }
    deleteMutation.mutate(deletePassword);
  };

  return (
    <div className="prof-page">
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div className="page-title-badge" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <div>
            <h1 className="page-title">Profile &amp; Security</h1>
            <p className="page-subtitle">
              Manage your System Admin account details, password, and account lifecycle
            </p>
          </div>
        </div>
      </div>

      {/* Profile Overview */}
      <section className="card prof-card">
        <div className="prof-hero">
          <div className="prof-avatar">{getInitials(user?.name ?? 'SA')}</div>
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{user?.name ?? 'System Admin'}</h2>
            <div className="mono" style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', marginTop: 2 }}>
              {user?.email ?? '—'}
            </div>
          </div>
          <span className="badge badge-approved" style={{ marginLeft: 'auto' }}>
            <span className="pulse-dot" />
            System Admin
          </span>
        </div>

        <div className="prof-info-grid">
          <div className="prof-info-item">
            <span className="prof-info-label">Account ID</span>
            <span className="prof-info-value mono">{user?.id ?? '—'}</span>
          </div>
          <div className="prof-info-item">
            <span className="prof-info-label">Phone Number</span>
            <span className="prof-info-value mono">{user?.phone ?? '—'}</span>
          </div>
          <div className="prof-info-item">
            <span className="prof-info-label">Preferred Language</span>
            <span className="prof-info-value mono">{user?.preferredLang ?? 'EN'}</span>
          </div>
          <div className="prof-info-item">
            <span className="prof-info-label">Account Status</span>
            <span className="prof-info-value" style={{ color: 'var(--status-ok)' }}>
              {user?.isActive === false ? 'Inactive' : 'Active'}
            </span>
          </div>
        </div>
      </section>

      <div className="prof-grid">
        {/* Change Password */}
        <section className="card prof-card">
          <div>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Change Password</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', marginTop: 3 }}>
              Choose a strong password with at least 8 characters.
            </p>
          </div>

          {pwBanner && (
            <div
              className={`alert-banner ${
                pwBanner.kind === 'success' ? 'alert-success' : 'alert-error'
              }`}
              role="status"
            >
              <span>{pwBanner.text}</span>
            </div>
          )}

          <form onSubmit={handlePasswordSubmit}>
            <div className="form-group">
              <label htmlFor="prof-curr-pw">Current Password</label>
              <input
                id="prof-curr-pw"
                type="password"
                autoComplete="current-password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="prof-new-pw">New Password</label>
              <input
                id="prof-new-pw"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="prof-confirm-pw">Confirm New Password</label>
              <input
                id="prof-confirm-pw"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={changePwMutation.isPending}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              {changePwMutation.isPending ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>
        </section>

        {/* Delete Account */}
        <section className="card prof-card danger">
          <div>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--status-err)' }}>
              Delete Account
            </h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', marginTop: 3 }}>
              This permanently removes your System Admin access and signs you out immediately.
              If your account is linked to historical manager provisioning records, it will be
              permanently deactivated instead to preserve audit integrity.
            </p>
          </div>

          {delError && (
            <div className="alert-banner alert-error" role="alert">
              <span>{delError}</span>
            </div>
          )}

          <form onSubmit={handleDeleteSubmit}>
            <div className="form-group">
              <label htmlFor="prof-del-pw">Confirm with Password</label>
              <input
                id="prof-del-pw"
                type="password"
                autoComplete="current-password"
                required
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="prof-del-text">
                Type <span className="mono">DELETE</span> to confirm
              </label>
              <input
                id="prof-del-text"
                type="text"
                placeholder="DELETE"
                required
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="prof-danger-btn"
              disabled={
                deleteMutation.isPending ||
                deleteConfirmText.trim().toUpperCase() !== 'DELETE' ||
                !deletePassword
              }
              style={{ width: '100%' }}
            >
              {deleteMutation.isPending ? 'Deleting Account...' : 'Delete My Account'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
