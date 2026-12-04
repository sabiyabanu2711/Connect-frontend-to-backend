import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deletePost, fetchPostById } from '../api/postsApi';
import { estimateReadingTime, formatDate } from '../utils/formatters';
import ConfirmModal from './ConfirmModal';
import StatusMessage from './StatusMessage';

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const loadPost = useCallback(
    async (signal) => {
      setStatus('loading');
      setError('');
      try {
        const data = await fetchPostById(id, signal);
        setPost(data);
        setStatus('success');
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message);
        setStatus('error');
      }
    },
    [id]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadPost(controller.signal);
    return () => controller.abort();
  }, [loadPost]);

  async function handleConfirmDelete() {
    setIsDeleting(true);
    setDeleteError('');
    try {
      await deletePost(id);
      navigate('/', { replace: true });
    } catch (err) {
      setDeleteError(err.message);
      setIsDeleting(false);
    }
  }

  return (
    <section className="page-section narrow">
      <Link to="/" className="back-link">
        &larr; Back to all posts
      </Link>

      {status === 'loading' && (
        <StatusMessage
          type="loading"
          title="Loading post..."
          message="Fetching article details."
        />
      )}

      {status === 'error' && (
        <StatusMessage
          type="error"
          title="Post unavailable"
          message={error}
          onRetry={() => loadPost()}
        />
      )}

      {status === 'success' && post && (
        <article className="article-card">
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

          <h1 className="article-title">{post.title}</h1>

          <div className="article-author-bar">
            <span>
              Written by <strong>{post.author}</strong>
            </span>
            {post.updatedAt && post.updatedAt !== post.createdAt && (
              <span className="updated-note">
                Updated {formatDate(post.updatedAt)}
              </span>
            )}
          </div>

          <div className="article-body">
            {post.content
              .split(/\n+/)
              .filter((para) => para.trim().length > 0)
              .map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
          </div>

          <div className="article-actions">
            <Link to={`/edit/${post.id}`} className="btn btn-secondary">
              Edit Post
            </Link>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                setDeleteError('');
                setConfirmOpen(true);
              }}
            >
              Delete Post
            </button>
          </div>

          <ConfirmModal
            isOpen={confirmOpen}
            title="Delete this post?"
            message={`"${post.title}" will be permanently removed.`}
            isBusy={isDeleting}
            error={deleteError}
            onConfirm={handleConfirmDelete}
            onCancel={() => setConfirmOpen(false)}
          />
        </article>
      )}
    </section>
  );
}

