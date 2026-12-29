const API_BASE =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) || '/api/v1';

export function getAuthToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('idc_admin_token');
}

export function setAuthToken(token) {
  if (typeof window === 'undefined') return;
  if (token) {
    localStorage.setItem('idc_admin_token', token);
  } else {
    localStorage.removeItem('idc_admin_token');
  }
}

export async function apiFetch(path, options = {}) {
  const url = `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;
  const token = getAuthToken();

  const headers = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : await response.text();

  if (!response.ok) {
    const message = typeof data === 'object' && data?.message ? data.message : `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.details = typeof data === 'object' ? data?.details : null;
    throw error;
  }

  return data;
}
