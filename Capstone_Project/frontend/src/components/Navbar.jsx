import React from 'react';

export default function Navbar({ user, activePage, setActivePage, onLogout }) {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="brand" onClick={() => setActivePage('events')}>
          EventSphere
        </div>

        <nav className="nav-links">
          <button
            className={`nav-btn ${activePage === 'events' ? 'active' : ''}`}
            onClick={() => setActivePage('events')}
          >
            Browse Events
          </button>

          {user?.role === 'user' && (
            <button
              className={`nav-btn ${activePage === 'my-registrations' ? 'active' : ''}`}
              onClick={() => setActivePage('my-registrations')}
            >
              My Registrations
            </button>
          )}

          {user?.role === 'admin' && (
            <button
              className={`nav-btn ${activePage === 'admin' ? 'active' : ''}`}
              onClick={() => setActivePage('admin')}
            >
              Admin Dashboard
            </button>
          )}

          {user && (
            <button
              className={`nav-btn ${activePage === 'profile' ? 'active' : ''}`}
              onClick={() => setActivePage('profile')}
            >
              Profile
            </button>
          )}
        </nav>

        <div className="user-chip">
          {user ? (
            <>
              <span>{user.name}</span>
              <span className="role-badge">{user.role}</span>
              <button className="btn btn-secondary btn-sm" onClick={onLogout}>
                Logout
              </button>
            </>
          ) : (
            <button
              className="btn btn-primary btn-sm"
              onClick={() => setActivePage('auth')}
            >
              Login / Register
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
