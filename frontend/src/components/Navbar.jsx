import { Link } from 'react-router-dom';

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="brand">LastBite</Link>
      <div className="nav-links">
        <Link to="/">Home</Link>
        {/* Links to Login, Register, My shop, etc. will be added here */}
      </div>
    </nav>
  );
}

export default Navbar;
