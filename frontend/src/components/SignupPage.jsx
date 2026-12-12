import { useState } from 'react';
import { signup } from '../api/authApi';

export default function SignupPage({ onSignupSuccess, onSwitchToLogin }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!trimmedEmail) {
      setError('Email is required.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const data = await signup({
        fullName: trimmedName,
        email: trimmedEmail,
        password,
      });
      onSignupSuccess(data);
    } catch (err) {
      setError(err.message || 'Sign up failed.');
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
          <h1>Build your future.<br /><span>Start here.</span></h1>
          <p>Create your student account and take control of your academic journey.</p>
        </div>
        <div className="brand-pattern" />
      </section>
      <section className="auth-panel">
        <div className="auth-card signup-card">
          <p className="mobile-brand">NEXROLE</p>
          <h2>Create account</h2>
          <p className="auth-subtitle">Join your digital campus community.</p>
          {error && <div className="form-error" role="alert">{error}</div>}
          <form onSubmit={handleSubmit}>
            <label htmlFor="signup-name">Full name</label>
            <input
              id="signup-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Alex Morgan"
              minLength={2}
              required
            />
            <label htmlFor="signup-email">Email address</label>
            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@nexrole.com"
              required
            />
            <label htmlFor="signup-password">Password</label>
            <input
              id="signup-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              minLength={6}
              required
            />
            <label htmlFor="signup-confirm">Confirm password</label>
            <input
              id="signup-confirm"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              minLength={6}
              required
            />
            <button className="primary-button" type="submit" disabled={loading}>
              {loading ? 'Creating account...' : 'Create account'} <span>→</span>
            </button>
          </form>
          <p className="auth-switch">
            Already registered?{' '}
            <button type="button" onClick={onSwitchToLogin}>
              Sign in
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}
