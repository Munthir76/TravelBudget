import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  async function leave() {
    try {
      await logout();
      navigate('/');
    } catch {
      setError('Could not sign out. Try again.');
    }
  }

  return (
    <>
      <a
        className="skip"
        href="#main-content"
        onClick={e => {
          e.preventDefault();
          document.getElementById('main-content')?.focus();
        }}
      >
        Skip to content
      </a>

      <header className="header">
        <div className="nav-wrap">
          <Link className="brand" to="/">
            <span className="brand-icon" aria-hidden="true">✈</span> Travel<span>Budget</span>
          </Link>
          <nav aria-label="Main navigation">
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/converter">Currency converter</NavLink>
            {user ? (
              <>
                <NavLink to="/dashboard">My trips</NavLink>
                <button className="btn outline small" onClick={leave}>Sign out</button>
              </>
            ) : (
              <>
                <NavLink to="/login">Sign in</NavLink>
                <Link className="btn small" to="/register">Get started</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main id="main-content" tabIndex="-1">
        {error && <p role="alert" className="error container">{error}</p>}
        <Outlet />
      </main>

      <footer>
        <div className="footer-inner">
          <span>TravelBudget · CPIT405 project</span>
          <span>Plan smarter. Travel further.</span>
        </div>
      </footer>
    </>
  );
}
