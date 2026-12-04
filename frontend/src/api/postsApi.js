const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/$/, '');

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw err;
    }
    throw new Error(
      'Unable to reach the blog API. Make sure the backend server is running.'
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      payload?.error || `Request failed with status ${response.status}.`;
    throw new Error(message);
  }

  return payload;
}

export async function fetchPosts({ search = '', category = '' } = {}, signal) {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (category && category !== 'All') params.set('category', category);

  const query = params.toString();
  const result = await request(`/posts${query ? `?${query}` : ''}`, { signal });
  return result.data;
}

export async function fetchPostById(id, signal) {
  const result = await request(`/posts/${encodeURIComponent(id)}`, { signal });
  return result.data;
}

export async function createPost(postData) {
  const result = await request('/posts', {
    method: 'POST',
    body: JSON.stringify(postData),
  });
  return result.data;
}

export async function updatePost(id, postData) {
  const result = await request(`/posts/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(postData),
  });
  return result.data;
}

export async function deletePost(id) {
  return request(`/posts/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

