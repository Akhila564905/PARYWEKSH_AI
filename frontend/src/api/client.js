const API_BASE_URL = 'http://127.0.0.1:5000';

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('ecoguard_token');
  
  const headers = {
    ...(options.headers || {})
  };

  if (token && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers
    });

    const contentType = response.headers.get('content-type') || '';

    if (!contentType.includes('application/json')) {
      const text = await response.text();
      throw new Error(`Server returned non-JSON response (${response.status}): ${text.substring(0, 80)}`);
    }

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || `HTTP Error ${response.status}`);
    }

    return data;
  } catch (err) {
    if (err.name === 'TypeError' || err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
      throw new Error('Backend server unavailable. Please start Flask server on http://127.0.0.1:5000.');
    }
    console.error(`API Request Error [${endpoint}]:`, err.message);
    throw err;
  }
}
