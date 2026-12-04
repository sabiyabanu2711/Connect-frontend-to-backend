import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchPosts } from '../api/postsApi';
import PostCard from './PostCard';
import StatusMessage from './StatusMessage';

export default function PostList() {
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const loadPosts = useCallback(async (signal) => {
    setStatus('loading');
    setError('');
    try {
      const data = await fetchPosts({}, signal);
      setPosts(data);
      setStatus('success');
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadPosts(controller.signal);
    return () => controller.abort();
  }, [loadPosts]);

  function handlePostDeleted(deletedId) {
    setPosts((prev) => prev.filter((item) => item.id !== deletedId));
  }

  const categories = [
    'All',
    ...new Set(posts.map((post) => post.category || 'General')),
  ];
  const activeCategory = categories.includes(selectedCategory)
    ? selectedCategory
    : 'All';

  const normalizedSearch = search.trim().toLowerCase();
  const visiblePosts = posts.filter((post) => {
    const matchesCategory =
      activeCategory === 'All' ||
      (post.category || 'General') === activeCategory;
    const matchesSearch =
      !normalizedSearch ||
      post.title.toLowerCase().includes(normalizedSearch) ||
      post.author.toLowerCase().includes(normalizedSearch) ||
      post.content.toLowerCase().includes(normalizedSearch);
    return matchesCategory && matchesSearch;
  });

  return (
    <section className="page-section">
      <div className="hero-banner">
        <div>
          <h1>Engineering &amp; Learning Notes</h1>
          <p className="hero-subtitle">
            Browse, publish, edit, and manage blog articles powered by React and
            Express.
          </p>
        </div>
      </div>

      {status === 'loading' && (
        <StatusMessage
          type="loading"
          title="Loading posts..."
          message="Fetching latest articles from the API."
        />
      )}

      {status === 'error' && (
        <StatusMessage
          type="error"
          title="Could not load blog posts"
          message={error}
          onRetry={() => loadPosts()}
        />
      )}

      {status === 'success' && (
        <>
          <div className="toolbar">
            <input
              type="search"
              className="search-input"
              placeholder="Search posts by title, author, or topic..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search blog posts"
            />
            <div className="category-pills" role="group" aria-label="Filter by category">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`pill ${activeCategory === category ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {posts.length === 0 ? (
            <div className="empty-state">
              <h2>No posts published yet</h2>
              <p>Create your first article to see it listed here.</p>
              <Link to="/new" className="btn btn-primary">
                Write First Post
              </Link>
            </div>
          ) : visiblePosts.length === 0 ? (
            <div className="empty-state">
              <h2>No matching posts</h2>
              <p>Try clearing your search filter or picking another category.</p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('All');
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="posts-grid">
              {visiblePosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onDeleted={handlePostDeleted}
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

