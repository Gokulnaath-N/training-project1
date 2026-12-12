import { useState } from 'react';
import { login } from '../api/authApi';

export default function LoginPage({ onLoginSuccess, onSwitchToSignup }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }
    setLoading(true);
    try {
      onLoginSuccess(await login({ email: email.trim(), password }));
    } catch (err) {
      setError(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-brand">
        <div className="brand-logo"><span>N</span></div>
        <div className="brand-copy">
          <p className="eyebrow">NEXROLE</p>
          <h1>Your campus.<br /><span>One connected place.</span></h1>
          <p>Courses, grades, schedules, and student services — all organized around your day.</p>
        </div>
        <div className="brand-pattern" />
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <p className="mobile-brand">NEXROLE</p>
          <h2>Welcome back</h2>
          <p className="auth-subtitle">Sign in to continue to your student portal.</p>
          {error && <div className="form-error" role="alert">{error}</div>}
          <form onSubmit={handleSubmit}>
            <label htmlFor="login-email">Email address</label>
            <input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="student@nexrole.com" autoComplete="email" />
            <label htmlFor="login-password">Password</label>
            <input id="login-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password" />
            <div className="form-row"><label className="checkbox"><input type="checkbox" /> Remember me</label><button className="text-button" type="button">Forgot password?</button></div>
            <button className="primary-button" type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'} <span>→</span></button>
          </form>
          <p className="auth-switch">New student? <button type="button" onClick={onSwitchToSignup}>Create an account</button></p>
        </div>
      </section>
    </main>
  );
}
