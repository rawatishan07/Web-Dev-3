import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

const CATEGORIES = ['All', 'Tech', 'Workshop', 'Cultural', 'Sports', 'Career'];

export default function EventsPage({ user, onNotify, onRequireLogin }) {
  const [events, setEvents] = useState([]);
  const [registeredEventIds, setRegisteredEventIds] = useState(new Set());
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [bookingId, setBookingId] = useState(null);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const res = await api.getEvents({ search, category });
      setEvents(res.data || []);

      if (user?.role === 'user') {
        const myRegs = await api.getMyRegistrations();
        const activeIds = new Set(
          (myRegs.data || [])
            .filter((reg) => reg.status !== 'Cancelled' && reg.event)
            .map((reg) => reg.event._id)
        );
        setRegisteredEventIds(activeIds);
      } else {
        setRegisteredEventIds(new Set());
      }
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, [category, user]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadEvents();
  };

  const handleBook = async (eventId) => {
    if (!user) {
      onRequireLogin();
      return;
    }
    setBookingId(eventId);
    try {
      const res = await api.registerForEvent(eventId);
      onNotify('success', `${res.message} (Ticket: ${res.data.ticketCode})`);
      await loadEvents();
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setBookingId(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Upcoming Campus Events</h1>
          <p className="page-subtitle">
            Browse workshops, hackathons, cultural nights, and sports events.
          </p>
        </div>
      </div>

      <form className="filters-bar" onSubmit={handleSearchSubmit}>
        <input
          className="input search-input"
          placeholder="Search events by title, description, or venue..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="select category-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <button className="btn btn-primary" type="submit">
          Search
        </button>
      </form>

      {loading ? (
        <div className="empty-state">Loading events...</div>
      ) : events.length === 0 ? (
        <div className="empty-state">No events matched your search criteria.</div>
      ) : (
        <div className="grid-3">
          {events.map((event) => {
            const isRegistered = registeredEventIds.has(event._id);
            const isFull = event.availableSeats <= 0;

            return (
              <div className="card" key={event._id}>
                <div className="card-top">
                  <span className="pill">{event.category}</span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                    {event.availableSeats} / {event.totalSeats} seats left
                  </span>
                </div>

                <h3 className="card-title">{event.title}</h3>
                <p className="card-desc">{event.description}</p>

                <div className="meta-list">
                  <div>
                    <strong>Date:</strong> {new Date(event.date).toLocaleDateString()}
                  </div>
                  <div>
                    <strong>Venue:</strong> {event.venue}
                  </div>
                </div>

                <div className="card-actions">
                  {user?.role === 'admin' ? (
                    <span style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
                      Manage in Admin Dashboard
                    </span>
                  ) : isRegistered ? (
                    <button className="btn btn-secondary" style={{ width: '100%' }} disabled>
                      Already Registered
                    </button>
                  ) : (
                    <button
                      className="btn btn-primary"
                      style={{ width: '100%' }}
                      disabled={isFull || bookingId === event._id}
                      onClick={() => handleBook(event._id)}
                    >
                      {isFull
                        ? 'Seats Full'
                        : bookingId === event._id
                        ? 'Booking...'
                        : user
                        ? 'Register Now'
                        : 'Login to Register'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
