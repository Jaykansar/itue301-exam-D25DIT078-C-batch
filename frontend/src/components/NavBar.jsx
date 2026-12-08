import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'} className="navbar-brand">
        <span className="brand-mark">+</span>
        <span>MediSlot Clinic</span>
      </Link>

      <div className="navbar-links">
        {!token ? (
          <Link to="/" className={`nav-link ${pathname === '/' ? 'active' : ''}`}>
            Login
          </Link>
        ) : (
          <>
            {role === 'patient' && (
              <>
                <Link
                  to="/book"
                  className={`nav-link ${pathname === '/book' ? 'active' : ''}`}
                >
                  Book Appointment
                </Link>
                <Link
                  to="/my-appointments"
                  className={`nav-link ${pathname === '/my-appointments' ? 'active' : ''}`}
                >
                  My Appointments
                </Link>
              </>
            )}
            {role === 'doctor' && (
              <Link
                to="/doctor"
                className={`nav-link ${pathname === '/doctor' ? 'active' : ''}`}
              >
                Doctor Panel
              </Link>
            )}
            <span className="navbar-user-pill">
              {user?.name} · {role}
            </span>
            <button type="button" className="btn btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default NavBar;
