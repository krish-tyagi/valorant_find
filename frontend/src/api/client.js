const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const TOKEN_STORAGE_KEY = 'valfind_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export class ApiClientError extends Error {
  constructor(message, status, errors = []) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.errors = errors;
  }
}

export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiClientError('Unable to reach the server. Make sure the backend is running.', 0);
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiClientError(
      data?.message || `Request failed with status ${response.status}.`,
      response.status,
      data?.errors || []
    );
  }

  return data;
}

export const authApi = {
  signup: (payload) =>
    apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: () => apiRequest('/auth/me'),
  logout: () =>
    apiRequest('/auth/logout', {
      method: 'POST',
    }),
  health: () => apiRequest('/health'),
};

export const profileApi = {
  getMe: () => apiRequest('/profiles/me'),
  saveMe: (payload) =>
    apiRequest('/profiles/me', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  getByUserId: (userId) => apiRequest(`/profiles/${userId}`),
};

export const discoveryApi = {
  listPosts: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.set(key, String(value));
      }
    });
    const qs = query.toString();
    return apiRequest(`/discovery/posts${qs ? `?${qs}` : ''}`);
  },
  createPost: (payload) =>
    apiRequest('/discovery/posts', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updatePost: (postId, payload) =>
    apiRequest(`/discovery/posts/${postId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deletePost: (postId) =>
    apiRequest(`/discovery/posts/${postId}`, {
      method: 'DELETE',
    }),
};

export const requestsApi = {
  send: (payload) =>
    apiRequest('/requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getIncoming: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.set(key, String(value));
      }
    });
    const qs = query.toString();
    return apiRequest(`/requests/incoming${qs ? `?${qs}` : ''}`);
  },
  getSent: () => apiRequest('/requests/sent'),
  getSummary: () => apiRequest('/requests/summary'),
  respond: (requestId, payload) =>
    apiRequest(`/requests/${requestId}/respond`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
};
