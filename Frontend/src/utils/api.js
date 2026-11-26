const API_BASE_URL = import.meta.env.VITE_API_URL ?? '';

export async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      'Cannot reach the backend API. Start the Express server and check its MongoDB connection.'
    );
  }

  const body = await response.json().catch(() => ({}));

  if (response.status === 502) {
    throw new Error(
      'Backend unavailable (502). Start the Express server and check its MongoDB connection.'
    );
  }

  if (!response.ok) {
    throw new Error(body.message || `Request failed (${response.status})`);
  }

  return body;
}
