const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Shared fetch wrapper that attaches the JWT token and parses JSON responses.
 */
async function request(endpoint, options = {}) {
  const token = localStorage.getItem('eventsphere_token');
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.message || 'Something went wrong');
  }

  return payload;
}

export const api = {
  // Auth & Profile
  register: (body) =>
    request('/users/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) =>
    request('/users/login', { method: 'POST', body: JSON.stringify(body) }),
  getProfile: () => request('/users/profile'),
  updateProfile: (body) =>
    request('/users/profile', { method: 'PUT', body: JSON.stringify(body) }),

  // Events
  getEvents: ({ search = '', category = 'All' } = {}) => {
    const params = new URLSearchParams();
    if (search.trim()) params.append('search', search.trim());
    if (category && category !== 'All') params.append('category', category);
    const query = params.toString() ? `?${params.toString()}` : '';
    return request(`/events${query}`);
  },
  createEvent: (body) =>
    request('/events', { method: 'POST', body: JSON.stringify(body) }),
  updateEvent: (id, body) =>
    request(`/events/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteEvent: (id) => request(`/events/${id}`, { method: 'DELETE' }),

  // Registrations (User)
  registerForEvent: (eventId, notes = '') =>
    request('/registrations', {
      method: 'POST',
      body: JSON.stringify({ eventId, notes })
    }),
  getMyRegistrations: () => request('/registrations/my-registrations'),
  cancelMyRegistration: (id) =>
    request(`/registrations/${id}/cancel`, { method: 'PATCH' }),

  // Registrations & Stats (Admin)
  getAdminStats: () => request('/registrations/stats'),
  getAllRegistrations: (status = 'All') => {
    const query = status && status !== 'All' ? `?status=${encodeURIComponent(status)}` : '';
    return request(`/registrations${query}`);
  },
  updateRegistrationStatus: (id, status) =>
    request(`/registrations/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    })
};
