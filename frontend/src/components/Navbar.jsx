import { Link, useNavigate, useLocation } from 'react-router-dom';
import { getUser, logout } from '../auth.js';

function Navbar() {
  const navigate = useNavigate();
  useLocation(); // makes the navbar refresh every time the page changes
  const user = getUser();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">LastBite</Link>
      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/shops">Shops</Link>
        {user ? (
          <>
            {user.role === 'owner' && (
              <>
                <Link to="/my-shop">My shop</Link>
                <Link to="/reservations/today">Today's reservations</Link>
              </>
            )}
            {user.role === 'customer' && <Link to="/reservations/mine">My reservations</Link>}
            <Link to="/profile">Hi, {user.name}</Link>
            <button className="link-button" onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;