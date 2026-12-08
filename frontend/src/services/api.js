const API_BASE_URL = import.meta.env.VITE_API_URL;

export async function apiRequest(path, { token, ...options } = {}) {
  if (!API_BASE_URL) throw new Error('VITE_API_URL is not configured. Add it to frontend/.env.');
  let response;
  try {
    response = await fetch(`${API_BASE_URL.replace(/\/$/, '')}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
      }
    });
  } catch {
    throw new Error('Unable to reach MediSlot. Check your connection and backend server.');
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.success === false) {
    const error = new Error(payload.message || `Request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return payload;
}
