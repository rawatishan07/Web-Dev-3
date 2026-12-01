import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function MyRegistrationsPage({ onNotify }) {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadRegistrations = async () => {
    setLoading(true);
    try {
      const res = await api.getMyRegistrations();
      setRegistrations(res.data || []);
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRegistrations();
  }, []);

  const handleCancel = async (id) => {
    try {
      const res = await api.cancelMyRegistration(id);
      onNotify('success', res.message);
      await loadRegistrations();
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Registrations</h1>
          <p className="page-subtitle">
            View your event passes, ticket codes, and registration status.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="empty-state">Loading your registrations...</div>
      ) : registrations.length === 0 ? (
        <div className="empty-state">
          You have not registered for any events yet. Browse events to book a seat!
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ticket Code</th>
                <th>Event</th>
                <th>Date</th>
                <th>Venue</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((reg) => (
                <tr key={reg._id}>
                  <td>
                    <strong>{reg.ticketCode}</strong>
                  </td>
                  <td>{reg.event?.title || 'Event Removed'}</td>
                  <td>
                    {reg.event?.date ? new Date(reg.event.date).toLocaleDateString() : '-'}
                  </td>
                  <td>{reg.event?.venue || '-'}</td>
                  <td>
                    <span className={`pill pill-${reg.status}`}>{reg.status}</span>
                  </td>
                  <td>
                    {reg.status === 'Confirmed' ? (
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleCancel(reg._id)}
                      >
                        Cancel Seat
                      </button>
                    ) : (
                      <span style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>-</span>
                    )}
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
