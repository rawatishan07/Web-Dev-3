import React, { useState } from 'react';
import { api } from '../services/api';

export default function AuthPage({ onAuthSuccess, onNotify }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    department: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = isRegister
        ? await api.register({
            name: form.name,
            email: form.email,
            password: form.password,
            department: form.department || 'General'
          })
        : await api.login({
            email: form.email,
            password: form.password
          });

      onAuthSuccess(result.data.user, result.data.token);
      onNotify('success', result.message);
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email) => {
    setIsRegister(false);
    setForm((prev) => ({ ...prev, email, password: 'Password123' }));
  };

  return (
    <div className="form-card">
      <h2 className="page-title" style={{ marginBottom: 6 }}>
        {isRegister ? 'Create Account' : 'Welcome Back'}
      </h2>
      <p className="page-subtitle" style={{ marginBottom: 18 }}>
        {isRegister
          ? 'Sign up as a student/user to register for campus events.'
          : 'Login with your EventSphere account.'}
      </p>

      <form onSubmit={handleSubmit}>
        {isRegister && (
          <>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                className="input"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Aarav Sharma"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Department</label>
              <input
                className="input"
                name="department"
                value={form.department}
                onChange={handleChange}
                placeholder="e.g. Computer Science"
              />
            </div>
          </>
        )}

        <div className="form-group">
          <label className="form-label">Email</label>
          <input
            className="input"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@eventsphere.com"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Password</label>
          <input
            className="input"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Minimum 6 characters"
            required
          />
        </div>

        <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
          {loading ? 'Please wait...' : isRegister ? 'Register' : 'Login'}
        </button>
      </form>

      <div style={{ marginTop: 14, textAlign: 'center', fontSize: '0.9rem' }}>
        {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
        <button
          type="button"
          className="nav-btn"
          style={{ padding: '2px 6px', color: 'var(--primary)' }}
          onClick={() => setIsRegister(!isRegister)}
        >
          {isRegister ? 'Login here' : 'Register here'}
        </button>
      </div>

      {!isRegister && (
        <div className="demo-box">
          <strong>Quick Demo Credentials (Seeded):</strong>
          <div className="demo-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fillDemo('user@eventsphere.com')}
            >
              Fill User Demo
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fillDemo('admin@eventsphere.com')}
            >
              Fill Admin Demo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
