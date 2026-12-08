import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const messages = {
  'auth/invalid-credential': 'Email or password is incorrect.',
  'auth/email-already-in-use': 'This email is already registered.',
  'auth/weak-password': 'Use at least 6 characters.',
  'auth/network-request-failed': 'Network error. Check your connection.',
  'auth/too-many-requests': 'Too many attempts. Try again later.'
};

export default function AuthPage({ registerMode = false }) {
  const { user, loading, configured, register, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const destination = location.state?.from || '/dashboard';

  if (!loading && user) return <Navigate to={destination} replace />;

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (registerMode && password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await (registerMode ? register : login)(email.trim(), password);
      navigate(destination, { replace: true });
    } catch (e) {
      setError(messages[e.code] || 'Authentication could not be completed. Check your configuration or try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="container auth-container">
      <div className="panel auth-card">
        <span className="eyebrow">TRAVELBUDGET ACCOUNT</span>
        <h1>{registerMode ? 'Create your account' : 'Welcome back'}</h1>
        <p className="muted">
          {registerMode ? 'Start planning your next trip.' : 'Sign in to access your personal trips.'}
        </p>

        {!configured && (
          <p className="notice" role="status">
            Firebase is not configured. Follow the README setup instructions, or{' '}
            <Link to="/demo">explore the public demo</Link>.
          </p>
        )}

        <form onSubmit={submit} className="form-stack">
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            minLength={6}
            autoComplete={registerMode ? 'new-password' : 'current-password'}
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
          {registerMode && (
            <>
              <label htmlFor="confirm">Confirm password</label>
              <input
                id="confirm"
                type="password"
                minLength={6}
                autoComplete="new-password"
                required
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
              />
            </>
          )}
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn" disabled={busy || !configured || loading}>
            {busy ? 'Please wait…' : registerMode ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p className="muted auth-switch">
          {registerMode ? 'Already registered? ' : 'New to TravelBudget? '}
          <Link to={registerMode ? '/login' : '/register'}>{registerMode ? 'Sign in' : 'Create an account'}</Link>
        </p>
      </div>
    </section>
  );
}
