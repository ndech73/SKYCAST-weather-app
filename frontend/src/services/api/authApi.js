const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const AUTH_URL = `${API_BASE_URL}/api/auth`;

const request = async (path, options = {}) => {
  const response = await fetch(`${AUTH_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers
    }
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `Authentication request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return data;
};

export const authApi = {
  login: (email, password) => request('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  }),
  me: () => request('/me'),
  logout: () => request('/logout', { method: 'POST' }),
  register: (username, email, password) => request('/register', {
    method: 'POST',
    body: JSON.stringify({ username, email, password })
  }),
  requestPasswordReset: (email) => request('/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email })
  }),
  verifyResetToken: (token) => request('/verify-reset-token', {
    method: 'POST',
    body: JSON.stringify({ token })
  }),
  resetPassword: (token, newPassword) => request('/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, newPassword })
  })
};
