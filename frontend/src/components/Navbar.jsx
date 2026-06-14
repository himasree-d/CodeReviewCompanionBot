import { Link, useLocation } from 'react-router-dom';

const LogoIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 18 22 12 16 6"/>
    <polyline points="8 6 2 12 8 18"/>
  </svg>
);

const Navbar = () => {
  const location = useLocation();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <LogoIcon />
          Code Review Companion
        </Link>
        <nav className="nav-links">
          <Link to="/" className={location.pathname === '/' ? 'active' : ''}>Review</Link>
          <Link to="/history" className={location.pathname === '/history' ? 'active' : ''}>History</Link>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
