import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

const CATEGORIES = ['Tech', 'Workshop', 'Cultural', 'Sports', 'Career'];

const EMPTY_FORM = {
  title: '',
  description: '',
  category: 'Tech',
  date: '',
  venue: '',
  totalSeats: 50
};

export default function AdminDashboard({ onNotify }) {
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [statsRes, eventsRes, regsRes] = await Promise.all([
        api.getAdminStats(),
        api.getEvents(),
        api.getAllRegistrations()
      ]);
      setStats(statsRes.data);
      setEvents(eventsRes.data || []);
      setRegistrations(regsRes.data || []);
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleSubmitEvent = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, totalSeats: Number(form.totalSeats) };
      const res = editingId
        ? await api.updateEvent(editingId, payload)
        : await api.createEvent(payload);

      onNotify('success', res.message);
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadDashboard();
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  const handleEditClick = (event) => {
    setEditingId(event._id);
    setForm({
      title: event.title,
      description: event.description,
      category: event.category,
      date: event.date ? event.date.slice(0, 10) : '',
      venue: event.venue,
      totalSeats: event.totalSeats
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Delete this event and all its registrations?')) return;
    try {
      const res = await api.deleteEvent(id);
      onNotify('success', res.message);
      await loadDashboard();
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  const handleStatusChange = async (regId, newStatus) => {
    try {
      const res = await api.updateRegistrationStatus(regId, newStatus);
      onNotify('success', res.message);
      await loadDashboard();
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  if (loading && !stats) {
    return <div className="empty-state">Loading admin dashboard...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">
            Create and manage campus events and oversee student registrations.
          </p>
        </div>
      </div>

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Events</div>
            <div className="stat-value">{stats.totalEvents}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Registered Users</div>
            <div className="stat-value">{stats.totalUsers}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Confirmed Bookings</div>
            <div className="stat-value">{stats.confirmedCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Attended</div>
            <div className="stat-value">{stats.attendedCount}</div>
          </div>
        </div>
      )}

      {/* Event Create / Edit Form */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.15rem', marginBottom: 6 }}>
          {editingId ? 'Edit Event' : 'Create New Event'}
        </h2>
        <form onSubmit={handleSubmitEvent}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Event Title</label>
              <input
                className="input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. AI & Web Workshop"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Date</label>
              <input
                className="input"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Venue</label>
              <input
                className="input"
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                placeholder="e.g. Main Auditorium"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Total Seats</label>
              <input
                className="input"
                type="number"
                min="1"
                value={form.totalSeats}
                onChange={(e) => setForm({ ...form, totalSeats: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="textarea"
              rows="2"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Short summary of what attendees can expect..."
              required
            />
          </div>

          <div className="card-actions">
            <button className="btn btn-primary" type="submit">
              {editingId ? 'Save Changes' : 'Create Event'}
            </button>
            {editingId && (
              <button
                className="btn btn-secondary"
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Events Management Table */}
      <h2 style={{ fontSize: '1.15rem', marginBottom: 10 }}>Manage Events</h2>
      <div className="table-wrap" style={{ marginBottom: 28 }}>
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Date</th>
              <th>Venue</th>
              <th>Seats Left</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.map((ev) => (
              <tr key={ev._id}>
                <td>
                  <strong>{ev.title}</strong>
                </td>
                <td>{ev.category}</td>
                <td>{new Date(ev.date).toLocaleDateString()}</td>
                <td>{ev.venue}</td>
                <td>
                  {ev.availableSeats} / {ev.totalSeats}
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleEditClick(ev)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeleteEvent(ev._id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* All Registrations Table */}
      <h2 style={{ fontSize: '1.15rem', marginBottom: 10 }}>All Registrations</h2>
      {registrations.length === 0 ? (
        <div className="empty-state">No student registrations yet.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Student</th>
                <th>Event</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((reg) => (
                <tr key={reg._id}>
                  <td>
                    <strong>{reg.ticketCode}</strong>
                  </td>
                  <td>
                    {reg.user?.name} ({reg.user?.email})
                  </td>
                  <td>{reg.event?.title}</td>
                  <td>
                    <span className={`pill pill-${reg.status}`}>{reg.status}</span>
                  </td>
                  <td>
                    <select
                      className="select"
                      style={{ width: 140, padding: '5px 8px' }}
                      value={reg.status}
                      onChange={(e) => handleStatusChange(reg._id, e.target.value)}
                    >
                      <option value="Confirmed">Confirmed</option>
                      <option value="Attended">Attended</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
