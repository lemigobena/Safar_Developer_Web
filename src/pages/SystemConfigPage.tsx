export function SystemConfigPage() {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">System Configuration</h1>
          <p className="page-subtitle">Environment &amp; feature flags (read-only view)</p>
        </div>
      </div>
      <div className="card">
        <p><strong>USSD Shortcode:</strong> <span className="mono">*842#</span></p>
        <p><strong>Seat Lock Hold TTL:</strong> <span className="mono">10 minutes</span></p>
        <p><strong>Login Lockout Threshold:</strong> <span className="mono">5 attempts / 15 min</span></p>
      </div>
    </div>
  );
}
