import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createPost, fetchPostById, updatePost } from '../api/postsApi';
import StatusMessage from './StatusMessage';

const CATEGORY_OPTIONS = [
  'Full Stack',
  'Frontend',
  'Backend',
  'Tutorial',
  'General',
];

const INITIAL_FORM = {
  title: '',
  author: '',
  category: 'Full Stack',
  content: '',
};

export default function PostForm() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [loadStatus, setLoadStatus] = useState(isEditing ? 'loading' : 'success');
  const [loadError, setLoadError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadPost = useCallback(
    async (signal) => {
      if (!isEditing) {
        setForm(INITIAL_FORM);
        setLoadStatus('success');
        setLoadError('');
        setValidationErrors({});
        setSubmitError('');
        return;
      }

      setLoadStatus('loading');
      setLoadError('');
      try {
        const post = await fetchPostById(id, signal);
        setForm({
          title: post.title || '',
          author: post.author || '',
          category: post.category || 'General',
          content: post.content || '',
        });
        setLoadStatus('success');
      } catch (err) {
        if (err.name === 'AbortError') return;
        setLoadError(err.message);
        setLoadStatus('error');
      }
    },
    [id, isEditing]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadPost(controller.signal);
    return () => controller.abort();
  }, [loadPost]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  function validate() {
    const errors = {};
    if (!form.title.trim()) errors.title = 'Please enter a post title.';
    if (!form.author.trim()) errors.author = 'Please enter an author name.';
    if (!form.content.trim()) errors.content = 'Please write your post content.';
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const payload = {
        title: form.title.trim(),
        author: form.author.trim(),
        category: form.category.trim() || 'General',
        content: form.content.trim(),
      };

      const saved = isEditing
        ? await updatePost(id, payload)
        : await createPost(payload);

      navigate(`/posts/${saved.id}`);
    } catch (err) {
      setSubmitError(err.message);
      setIsSubmitting(false);
    }
  }

  const categoryChoices = CATEGORY_OPTIONS.includes(form.category)
    ? CATEGORY_OPTIONS
    : [form.category, ...CATEGORY_OPTIONS];

  return (
    <section className="page-section narrow">
      <Link to={isEditing ? `/posts/${id}` : '/'} className="back-link">
        &larr; {isEditing ? 'Back to post' : 'Back to all posts'}
      </Link>

      {loadStatus === 'loading' && (
        <StatusMessage
          type="loading"
          title="Loading post for editing..."
          message="Fetching current article fields."
        />
      )}

      {loadStatus === 'error' && (
        <StatusMessage
          type="error"
          title="Unable to load post"
          message={loadError}
          onRetry={() => loadPost()}
        />
      )}

      {loadStatus === 'success' && (
        <div className="form-card">
          <h1>{isEditing ? 'Edit Post' : 'Create New Post'}</h1>
          <p className="form-subtitle">
            {isEditing
              ? 'Update your article details and save changes to the API.'
              : 'Publish a new article to the blog.'}
          </p>

          {submitError && (
            <div className="alert-error" role="alert">
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="post-title">Title</label>
              <input
                id="post-title"
                name="title"
                type="text"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g., Building REST APIs with Express"
                disabled={isSubmitting}
              />
              {validationErrors.title && (
                <span className="field-error">{validationErrors.title}</span>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="post-author">Author</label>
                <input
                  id="post-author"
                  name="author"
                  type="text"
                  value={form.author}
                  onChange={handleChange}
                  placeholder="Your name"
                  disabled={isSubmitting}
                />
                {validationErrors.author && (
                  <span className="field-error">{validationErrors.author}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="post-category">Category</label>
                <select
                  id="post-category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  disabled={isSubmitting}
                >
                  {categoryChoices.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="post-content">Content</label>
              <textarea
                id="post-content"
                name="content"
                rows={9}
                value={form.content}
                onChange={handleChange}
                placeholder="Write your article here. Separate paragraphs with a blank line."
                disabled={isSubmitting}
              />
              {validationErrors.content && (
                <span className="field-error">{validationErrors.content}</span>
              )}
            </div>

            <div className="form-actions">
              <Link
                to={isEditing ? `/posts/${id}` : '/'}
                className="btn btn-secondary"
              >
                Cancel
              </Link>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? isEditing
                    ? 'Saving...'
                    : 'Publishing...'
                  : isEditing
                  ? 'Save Changes'
                  : 'Publish Post'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}

