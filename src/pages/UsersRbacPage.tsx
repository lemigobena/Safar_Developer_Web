import { useState, type FormEvent } from 'react';
import type { TopLevelManager } from '../types';

export function UsersRbacPage({
  managers,
  onAdd,
  onDelete,
}: {
  managers: TopLevelManager[];
  onAdd: (m: Omit<TopLevelManager, 'id'>) => void;
  onDelete: (id: string) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'FederalManager' | 'RegionalManager'>('RegionalManager');
  const [scope, setScope] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onAdd({
      name,
      email,
      phone: '+251911000000',
      role,
      scope,
      regionId: null,
      isActive: true,
      preferredLang: 'EN',
      createdAt: new Date().toISOString(),
    });
    setName(''); setEmail(''); setScope('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Federal &amp; Regional Manager Accounts</h1>
          <p className="page-subtitle">Provision top-tier Ministry and Regional accounts</p>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 20, alignItems: 'start' }}>
        <form className="card" onSubmit={handleSubmit}>
          <h2 style={{ fontSize: '1rem', marginBottom: 12 }}>Create Manager Account</h2>
          <div className="form-group"><label htmlFor="m-name">Full Name</label><input id="m-name" required value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="form-group"><label htmlFor="m-email">Email</label><input id="m-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div className="form-group">
            <label htmlFor="m-role">Role</label>
            <select id="m-role" value={role} onChange={(e) => setRole(e.target.value as 'FederalManager' | 'RegionalManager')}>
              <option value="FederalManager">Federal Manager (MoL)</option>
              <option value="RegionalManager">Regional Manager</option>
            </select>
          </div>
          <div className="form-group"><label htmlFor="m-scope">Jurisdiction</label><input id="m-scope" required placeholder="e.g., National / Tigray" value={scope} onChange={(e) => setScope(e.target.value)} /></div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Provision Account</button>
        </form>

        <div tabIndex={0} role="region" aria-labelledby="mgr-cap" className="table-wrapper">
          <table>
            <caption id="mgr-cap" style={{ textAlign: 'left', padding: '12px 14px', fontWeight: 700 }}>Top-Tier Accounts</caption>
            <thead><tr><th>Name</th><th>Role</th><th>Scope</th><th>Action</th></tr></thead>
            <tbody>
              {managers.map((m) => (
                <tr key={m.id}>
                  <td><strong>{m.name}</strong><div className="mono" style={{ fontSize: '0.78rem' }}>{m.email}</div></td>
                  <td><span className="badge badge-boarding">{m.role}</span></td>
                  <td>{m.scope}</td>
                  <td><button type="button" className="btn btn-danger" onClick={() => onDelete(m.id)}>Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
