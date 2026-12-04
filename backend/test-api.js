import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const tempDataFile = path.join(os.tmpdir(), `blog-api-test-${Date.now()}.json`);
process.env.DATA_FILE = tempDataFile;

const { default: app } = await import('./server.js');

const server = await new Promise((resolve) => {
  const s = app.listen(0, '127.0.0.1', () => resolve(s));
});

const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}/api`;

async function request(endpoint, options = {}) {
  const res = await fetch(`${baseUrl}${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const body = await res.json();
  return { status: res.status, body };
}

try {
  // 1. Health check
  const health = await request('/health');
  assert.equal(health.status, 200);
  assert.equal(health.body.status, 'ok');

  // 2. List seeded posts
  const initialList = await request('/posts');
  assert.equal(initialList.status, 200);
  assert.equal(initialList.body.success, true);
  assert.equal(initialList.body.data.length, 3);

  // 3. Reject invalid POST payload
  const badCreate = await request('/posts', {
    method: 'POST',
    body: JSON.stringify({ title: '   ', author: 'Tester', content: '' }),
  });
  assert.equal(badCreate.status, 400);
  assert.equal(badCreate.body.success, false);

  // 4. Create post
  const created = await request('/posts', {
    method: 'POST',
    body: JSON.stringify({
      title: 'Automated API Test Post',
      author: 'QA Runner',
      category: 'Testing',
      content: 'Verifying CRUD endpoints end to end.',
    }),
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.success, true);
  const createdId = created.body.data.id;
  assert.ok(createdId);

  // 5. Get single post
  const single = await request(`/posts/${createdId}`);
  assert.equal(single.status, 200);
  assert.equal(single.body.data.title, 'Automated API Test Post');

  // 6. Search filter
  const searched = await request('/posts?search=Automated');
  assert.equal(searched.status, 200);
  assert.equal(searched.body.data.length, 1);

  // 7. Update post
  const updated = await request(`/posts/${createdId}`, {
    method: 'PUT',
    body: JSON.stringify({
      title: 'Updated API Test Post',
      author: 'QA Runner',
      category: 'Backend',
      content: 'Updated content verified.',
    }),
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.title, 'Updated API Test Post');
  assert.equal(updated.body.data.category, 'Backend');

  // 8. Delete post
  const removed = await request(`/posts/${createdId}`, { method: 'DELETE' });
  assert.equal(removed.status, 200);
  assert.equal(removed.body.success, true);

  // 9. Verify 404 after delete
  const missing = await request(`/posts/${createdId}`);
  assert.equal(missing.status, 404);

  console.log('All 9 API integration assertions passed.');
} finally {
  server.close();
  await fs.rm(tempDataFile, { force: true });
}

