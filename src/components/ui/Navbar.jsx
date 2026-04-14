import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';
import { getUser, removeUser } from '../../utils/sessionStorage';

export default function Navbar() {
  const { isDark, toggle } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const user = getUser();

  const links = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/breathing', label: 'Breathe' },
    { to: '/education', label: 'Learn' },
    { to: '/quiz',      label: 'Quiz' },
    { to: '/journal',   label: 'Journal' },
    { to: '/history',   label: 'History' },
  ];

  const handleLogout = () => {
    removeUser();
    navigate('/');
  };

  return (
    <nav className="navbar-glass">
      <div className="navbar-inner">
        <Link to="/dashboard" className="nav-brand">
          <span className="nav-logo">🌬️</span>
          <span>BreatheEasy</span>
        </Link>

        <div className="nav-links">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`nav-link ${location.pathname === l.to ? 'active' : ''}`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="nav-actions">
          <button className="theme-btn" onClick={toggle} title="Toggle theme">
            {isDark ? '☀️' : '🌙'}
          </button>
          {user && (
            <div className="nav-user">
              <span className="user-avatar">{user.name?.[0]?.toUpperCase() || 'U'}</span>
              <span className="user-name">{user.name}</span>
              <button className="logout-btn" onClick={handleLogout}>↩</button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
