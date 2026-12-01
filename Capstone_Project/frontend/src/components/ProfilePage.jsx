import React, { useState } from 'react';
import { api } from '../services/api';

export default function ProfilePage({ user, onProfileUpdated, onNotify }) {
  const [name, setName] = useState(user.name || '');
  const [department, setDepartment] = useState(user.department || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.updateProfile({ name, department });
      onProfileUpdated(res.data);
      onNotify('success', res.message);
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="form-card">
      <h2 className="page-title" style={{ marginBottom: 6 }}>
        My Profile
      </h2>
      <p className="page-subtitle" style={{ marginBottom: 18 }}>
        Role: <strong>{user.role.toUpperCase()}</strong> | Email: {user.email}
      </p>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Full Name</label>
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Department</label>
          <input
            className="input"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          />
        </div>

        <button className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
          {saving ? 'Saving...' : 'Update Profile'}
        </button>
      </form>
    </div>
  );
}
