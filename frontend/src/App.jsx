import { useEffect, useState } from 'react';
import { fetchCurrentUser, logout as logoutApi } from './api/authApi';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';
import NorthstarPortal from './components/NorthstarPortal';
import './portal.css';
import './styles.css';

const TOKEN_STORAGE_KEY = 'project1_auth_token';

export default function App() {
  const [view, setView] = useState('login');
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || '');
  const [checkingSession, setCheckingSession] = useState(Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));

  useEffect(() => {
    let active = true;

    async function verifySession() {
      if (!token) {
        setCheckingSession(false);
        return;
      }
      try {
        const currentUser = await fetchCurrentUser(token);
        if (active) setUser(currentUser);
      } catch {
        if (active) {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          setToken('');
          setUser(null);
        }
      } finally {
        if (active) setCheckingSession(false);
      }
    }

    verifySession();
    return () => { active = false; };
  }, [token]);

  function handleAuthSuccess(authResponse) {
    localStorage.setItem(TOKEN_STORAGE_KEY, authResponse.token);
    setToken(authResponse.token);
    setUser(authResponse.user);
  }

  async function handleLogout() {
    try { await logoutApi(token); } catch { /* local logout is always completed */ }
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken('');
    setUser(null);
    setView('login');
  }

  if (checkingSession) {
    return (
      <div className="app-loader">
        <div className="loader-mark">N</div>
        <p>Preparing your portal...</p>
      </div>
    );
  }

  if (user) return <NorthstarPortal user={user} token={token} onLogout={handleLogout} />;

  return view === 'login'
    ? <LoginPage onLoginSuccess={handleAuthSuccess} onSwitchToSignup={() => setView('signup')} />
    : <SignupPage onSignupSuccess={handleAuthSuccess} onSwitchToLogin={() => setView('login')} />;
}
