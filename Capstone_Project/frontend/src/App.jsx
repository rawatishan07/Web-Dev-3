import React, { useEffect, useState } from 'react';
import { api } from './services/api';
import Navbar from './components/Navbar';
import AuthPage from './components/AuthPage';
import EventsPage from './components/EventsPage';
import MyRegistrationsPage from './components/MyRegistrationsPage';
import ProfilePage from './components/ProfilePage';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('eventsphere_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [activePage, setActivePage] = useState('events');
  const [alert, setAlert] = useState(null);

  const notify = (type, message) => {
    setAlert({ type, message });
  };

  useEffect(() => {
    if (!alert) return;
    const timer = setTimeout(() => setAlert(null), 4500);
    return () => clearTimeout(timer);
  }, [alert]);

  // Verify stored token on initial load
  useEffect(() => {
    const token = localStorage.getItem('eventsphere_token');
    if (!token) return;
    api
      .getProfile()
      .then((res) => {
        setUser(res.data);
        localStorage.setItem('eventsphere_user', JSON.stringify(res.data));
      })
      .catch(() => {
        localStorage.removeItem('eventsphere_token');
        localStorage.removeItem('eventsphere_user');
        setUser(null);
      });
  }, []);

  const handleAuthSuccess = (loggedInUser, token) => {
    localStorage.setItem('eventsphere_token', token);
    localStorage.setItem('eventsphere_user', JSON.stringify(loggedInUser));
    setUser(loggedInUser);
    setActivePage(loggedInUser.role === 'admin' ? 'admin' : 'events');
  };

  const handleProfileUpdated = (updatedUser) => {
    localStorage.setItem('eventsphere_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('eventsphere_token');
    localStorage.removeItem('eventsphere_user');
    setUser(null);
    setActivePage('events');
    notify('success', 'Logged out successfully');
  };

  return (
    <div>
      <Navbar
        user={user}
        activePage={activePage}
        setActivePage={setActivePage}
        onLogout={handleLogout}
      />

      <main className="container main-content">
        {alert && (
          <div className={`alert alert-${alert.type}`}>
            <span>{alert.message}</span>
            <button className="alert-close" onClick={() => setAlert(null)}>
              &times;
            </button>
          </div>
        )}

        {activePage === 'events' && (
          <EventsPage
            user={user}
            onNotify={notify}
            onRequireLogin={() => setActivePage('auth')}
          />
        )}

        {activePage === 'auth' && (
          <AuthPage onAuthSuccess={handleAuthSuccess} onNotify={notify} />
        )}

        {activePage === 'my-registrations' && user?.role === 'user' && (
          <MyRegistrationsPage onNotify={notify} />
        )}

        {activePage === 'profile' && user && (
          <ProfilePage
            user={user}
            onProfileUpdated={handleProfileUpdated}
            onNotify={notify}
          />
        )}

        {activePage === 'admin' && user?.role === 'admin' && (
          <AdminDashboard onNotify={notify} />
        )}
      </main>
    </div>
  );
}
