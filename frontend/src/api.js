// All API calls go through here. The token is added automatically.
// The backend answers { success, message, data } or { success: false, error }.

async function request(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = sessionStorage.getItem('token');
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch('/api' + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let json = null;
  try {
    json = await res.json();
  } catch (e) {
    json = null;
  }

  if (!res.ok || !json || !json.success) {
    throw new Error((json && json.error && json.error.message) || 'Request failed');
  }
  return json;
}

// Returns only the data part.
export async function api(path, options) {
  return (await request(path, options)).data;
}

