import {
  createPost,
  deletePost,
  getAllPosts,
  getPostById,
  updatePost,
} from '../config/db.js';

const REQUIRED_FIELDS = ['title', 'author', 'content'];

/**
 * Validate and normalize incoming post payload.
 * Returns `{ value, error }` without throwing.
 */
function parsePostPayload(body, { partial = false } = {}) {
  if (!body || typeof body !== 'object') {
    return { error: 'Request body must be a JSON object.' };
  }

  const normalized = {};

  for (const field of REQUIRED_FIELDS) {
    const raw = body[field];
    if (raw === undefined) {
      if (!partial) {
        return { error: `Field "${field}" is required.` };
      }
      continue;
    }
    if (typeof raw !== 'string' || raw.trim().length === 0) {
      return { error: `Field "${field}" must be a non-empty string.` };
    }
    normalized[field] = raw.trim();
  }

  if (body.category !== undefined) {
    if (typeof body.category !== 'string') {
      return { error: 'Field "category" must be a string.' };
    }
    normalized.category = body.category.trim() || 'General';
  } else if (!partial) {
    normalized.category = 'General';
  }

  if (partial && Object.keys(normalized).length === 0) {
    return { error: 'Provide at least one field to update.' };
  }

  return { value: normalized };
}

export async function listPosts(req, res, next) {
  try {
    let posts = await getAllPosts();
    const { search, category } = req.query;

    if (typeof category === 'string' && category.trim() && category.trim().toLowerCase() !== 'all') {
      const target = category.trim().toLowerCase();
      posts = posts.filter((post) => post.category.toLowerCase() === target);
    }

    if (typeof search === 'string' && search.trim()) {
      const term = search.trim().toLowerCase();
      posts = posts.filter(
        (post) =>
          post.title.toLowerCase().includes(term) ||
          post.author.toLowerCase().includes(term) ||
          post.content.toLowerCase().includes(term)
      );
    }

    res.json({ success: true, count: posts.length, data: posts });
  } catch (err) {
    next(err);
  }
}

export async function getSinglePost(req, res, next) {
  try {
    const post = await getPostById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found.' });
    }
    res.json({ success: true, data: post });
  } catch (err) {
    next(err);
  }
}

export async function addPost(req, res, next) {
  try {
    const { value, error } = parsePostPayload(req.body, { partial: false });
    if (error) {
      return res.status(400).json({ success: false, error });
    }
    const post = await createPost(value);
    res.status(201).json({ success: true, data: post });
  } catch (err) {
    next(err);
  }
}

export async function editPost(req, res, next) {
  try {
    const { value, error } = parsePostPayload(req.body, { partial: true });
    if (error) {
      return res.status(400).json({ success: false, error });
    }
    const updated = await updatePost(req.params.id, value);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Post not found.' });
    }
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function removePost(req, res, next) {
  try {
    const deleted = await deletePost(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Post not found.' });
    }
    res.json({
      success: true,
      message: 'Post deleted successfully.',
      data: { id: req.params.id },
    });
  } catch (err) {
    next(err);
  }
}

