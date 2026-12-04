import { useState } from 'react';
import { Link } from 'react-router-dom';
import { deletePost } from '../api/postsApi';
import {
  estimateReadingTime,
  formatDate,
  getExcerpt,
} from '../utils/formatters';
import ConfirmModal from './ConfirmModal';

export default function PostCard({ post, onDeleted }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  async function handleConfirmDelete() {
    setIsDeleting(true);
    setDeleteError('');
    try {
      await deletePost(post.id);
      setConfirmOpen(false);
      onDeleted(post.id);
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <article className="post-card">
      <div className="post-meta-row">
        <span className="badge">{post.category || 'General'}</span>
        <span className="meta-dot" aria-hidden="true">
          &bull;
        </span>
        <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
        <span className="meta-dot" aria-hidden="true">
          &bull;
        </span>
        <span>{estimateReadingTime(post.content)}</span>
      </div>

      <h2 className="post-card-title">
        <Link to={`/posts/${post.id}`}>{post.title}</Link>
      </h2>

      <p className="post-excerpt">{getExcerpt(post.content)}</p>

      <div className="post-card-footer">
        <span className="author-name">By {post.author}</span>
        <div className="card-actions">
          <Link to={`/posts/${post.id}`} className="action-link">
            Read
          </Link>
          <Link to={`/edit/${post.id}`} className="action-link">
            Edit
          </Link>
          <button
            type="button"
            className="action-link action-danger"
            onClick={() => {
              setDeleteError('');
              setConfirmOpen(true);
            }}
          >
            Delete
          </button>
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmOpen}
        title="Delete this post?"
        message={`"${post.title}" will be permanently removed from the blog.`}
        isBusy={isDeleting}
        error={deleteError}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </article>
  );
}

