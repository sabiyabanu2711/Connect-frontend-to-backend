import { Link, useLocation } from 'react-router-dom';

export default function Header() {
  const { pathname } = useLocation();

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            D
          </span>
          <span className="brand-text">
            <strong>DevNotes</strong>
            <small>Full-Stack Blog</small>
          </span>
        </Link>

        <nav className="header-nav" aria-label="Main navigation">
          <Link
            to="/"
            className={`nav-link ${pathname === '/' ? 'active' : ''}`}
          >
            All Posts
          </Link>
          <Link to="/new" className="btn btn-primary">
            + New Post
          </Link>
        </nav>
      </div>
    </header>
  );
}

