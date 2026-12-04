import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '..');

function getDataFilePath() {
  const configured = process.env.DATA_FILE || './data/posts.json';
  return path.isAbsolute(configured)
    ? configured
    : path.resolve(BACKEND_ROOT, configured);
}

const DEFAULT_POSTS = [
  {
    id: 'post-1',
    title: 'Connecting a React Frontend to an Express API',
    author: 'Maya Lin',
    category: 'Full Stack',
    content:
      'Building a full-stack application comes down to designing clear boundaries between your UI and your server.\n\nOn the backend, Express handles routing, validation, and data persistence while returning predictable JSON responses and HTTP status codes. On the frontend, React manages loading, error, and success states so users always receive immediate feedback.\n\nOnce every endpoint works in Postman or curl, wiring React with fetch becomes straightforward and reliable.',
    createdAt: '2026-12-01T09:30:00.000Z',
    updatedAt: '2026-12-01T09:30:00.000Z',
  },
  {
    id: 'post-2',
    title: 'Handling Loading, Error, and Success States Cleanly',
    author: 'Arjun Patel',
    category: 'Frontend',
    content:
      'Every network request goes through a lifecycle: it starts in a loading state, then resolves to either a success state or an error state.\n\nTreating these three states explicitly in your React components prevents blank screens, stale spinners, and unhandled promise rejections. Keep async state close to the component that triggers the request so updates remain fast and predictable.',
    createdAt: '2026-12-02T14:15:00.000Z',
    updatedAt: '2026-12-02T14:15:00.000Z',
  },
  {
    id: 'post-3',
    title: 'Structuring Node.js APIs with Routes, Controllers, and Storage',
    author: 'Elena Rostova',
    category: 'Backend',
    content:
      'Separating routes, controllers, and database access keeps an Express codebase easy to read and test as it grows.\n\nRoutes only map URLs and HTTP methods to controller functions. Controllers validate incoming payloads and choose the right status code. The storage layer isolates file or database reads and writes so you can swap persistence engines later without touching your HTTP handlers.',
    createdAt: '2026-12-03T11:00:00.000Z',
    updatedAt: '2026-12-03T11:00:00.000Z',
  },
];

let writeQueue = Promise.resolve();

function serializeWrite(task) {
  const result = writeQueue.then(task, task);
  writeQueue = result.catch(() => {});
  return result;
}

async function ensureDataFile() {
  const filePath = getDataFilePath();
  try {
    await fs.access(filePath);
  } catch {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(DEFAULT_POSTS, null, 2), 'utf8');
  }
  return filePath;
}

async function readPostsFile() {
  const filePath = await ensureDataFile();
  const raw = await fs.readFile(filePath, 'utf8');
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
}

async function writePostsFile(posts) {
  const filePath = await ensureDataFile();
  await fs.writeFile(filePath, JSON.stringify(posts, null, 2), 'utf8');
}

/**
 * Return all posts sorted newest-first.
 */
export async function getAllPosts() {
  const posts = await readPostsFile();
  return [...posts].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

/**
 * Find a single post by its ID, or return null if missing.
 */
export async function getPostById(id) {
  const posts = await readPostsFile();
  return posts.find((post) => post.id === id) || null;
}

/**
 * Create and persist a new blog post.
 */
export function createPost({ title, author, category, content }) {
  return serializeWrite(async () => {
    const posts = await readPostsFile();
    const now = new Date().toISOString();
    const newPost = {
      id: randomUUID(),
      title,
      author,
      category: category || 'General',
      content,
      createdAt: now,
      updatedAt: now,
    };
    posts.unshift(newPost);
    await writePostsFile(posts);
    return newPost;
  });
}

/**
 * Update an existing blog post by ID, or return null if not found.
 */
export function updatePost(id, updates) {
  return serializeWrite(async () => {
    const posts = await readPostsFile();
    const index = posts.findIndex((post) => post.id === id);
    if (index === -1) {
      return null;
    }
    const existing = posts[index];
    const updated = {
      ...existing,
      ...updates,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    };
    posts[index] = updated;
    await writePostsFile(posts);
    return updated;
  });
}

/**
 * Delete a post by ID. Returns true if deleted, false if not found.
 */
export function deletePost(id) {
  return serializeWrite(async () => {
    const posts = await readPostsFile();
    const nextPosts = posts.filter((post) => post.id !== id);
    if (nextPosts.length === posts.length) {
      return false;
    }
    await writePostsFile(nextPosts);
    return true;
  });
}

