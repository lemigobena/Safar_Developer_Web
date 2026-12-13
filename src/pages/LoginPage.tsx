import { useState, type FormEvent } from 'react';

export function LoginPage({ onLogin }: { onLogin: (email: string) => void }) {
  const [email, setEmail] = useState('lemi.dev@safar.gov.et');
  const [password, setPassword] = useState('********');
  const handleSubmit = (e: FormEvent) => { e.preventDefault(); onLogin(email); };

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="brand" style={{ paddingLeft: 0 }}>
          <div className="brand-mark">S</div>
          <div><div className="brand-name">SAFAR</div><div className="brand-role">Developer Console</div></div>
        </div>
        <h1 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Developer Sign In</h1>
        <div className="form-group"><label htmlFor="dev-email">Email</label><input id="dev-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div className="form-group"><label htmlFor="dev-pass">Password</label><input id="dev-pass" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Sign In</button>
      </form>
    </div>
  );
}
