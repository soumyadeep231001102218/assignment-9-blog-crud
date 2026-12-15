import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Edit3,
  FileText,
  Image as ImageIcon,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  Video,
} from 'lucide-react';
import {
  createBlog,
  deleteBlog,
  fetchBlogs,
  getSimulateFailure,
  getTransportMode,
  resetSeedBlogs,
  setSimulateFailure,
  updateBlog,
} from './api/blogApi';
import BlogFormModal from './components/BlogFormModal';
import BlogReaderModal from './components/BlogReaderModal';
import { countWords, estimateReadingTime, formatBlogDate } from './utils/blogHelpers';

export default function App() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [transport, setTransport] = useState('json-server');
  const [simulateError, setSimulateError] = useState(false);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);
  const [readingBlog, setReadingBlog] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadBlogs = useCallback(async (keyword = '') => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchBlogs(keyword);
      setBlogs(data);
      setTransport(getTransportMode());
    } catch (err) {
      setError(
        err?.message || 'Unable to reach JSON Server / REST API. Please retry.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadBlogs(searchQuery);
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery, loadBlogs]);

  const categories = useMemo(() => {
    const set = new Set(blogs.map((b) => b.category).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [blogs]);

  const visibleBlogs = useMemo(() => {
    if (activeCategory === 'All') return blogs;
    return blogs.filter((b) => b.category === activeCategory);
  }, [blogs, activeCategory]);

  const handleToggleFailure = () => {
    const next = !getSimulateFailure();
    setSimulateFailure(next);
    setSimulateError(next);
    loadBlogs(searchQuery);
  };

  const handleSaveBlog = async (payload) => {
    setSubmitting(true);
    setError('');
    try {
      if (editingBlog) {
        const updated = await updateBlog(editingBlog.id, {
          ...editingBlog,
          ...payload,
        });
        setBlogs((prev) =>
          prev.map((item) => (item.id === editingBlog.id ? updated : item))
        );
      } else {
        const created = await createBlog(payload);
        setBlogs((prev) => [created, ...prev]);
      }
      setIsFormOpen(false);
      setEditingBlog(null);
      setTransport(getTransportMode());
    } catch (err) {
      setError(err?.message || 'Failed to save blog post.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteBlog = async (id) => {
    setError('');
    try {
      await deleteBlog(id);
      setBlogs((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err?.message || 'Failed to delete blog post.');
    }
  };

  const handleResetDemo = async () => {
    setLoading(true);
    setError('');
    try {
      const seeded = await resetSeedBlogs();
      setBlogs(seeded);
      setSearchQuery('');
      setActiveCategory('All');
    } catch (err) {
      setError(err?.message || 'Failed to restore sample articles.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <header className="masthead">
        <div className="brand-wrap">
          <div className="brand-mark">
            <BookOpen size={22} />
          </div>
          <div>
            <h1>InkPulse Editorial CMS</h1>
            <p>
              Axios REST CRUD • Text, Image &amp; Video Posts • 1,000-Word Guardrail
            </p>
          </div>
        </div>

        <div className="masthead-actions">
          <span className="status-pill" title="REST transport status">
            <span className={`status-dot ${simulateError ? 'error' : ''}`} />
            {simulateError
              ? 'Simulated API Error'
              : transport === 'json-server'
                ? 'JSON Server :3001'
                : 'Static Demo Mirror (db.json)'}
          </span>

          <button
            type="button"
            className={`btn btn-danger ${simulateError ? 'active' : ''}`}
            onClick={handleToggleFailure}
          >
            <AlertTriangle size={15} />
            {simulateError ? 'Recover API' : 'Test API Error'}
          </button>

          <button type="button" className="btn" onClick={handleResetDemo}>
            <RotateCcw size={15} />
            Reset Seed
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditingBlog(null);
              setIsFormOpen(true);
            }}
          >
            <Plus size={16} />
            New Blog Post
          </button>
        </div>
      </header>

      <div className="toolbar">
        <div className="search-box">
          <Search size={17} />
          <input
            aria-label="Search blogs by keyword"
            className="input"
            type="text"
            placeholder="Search blogs by keyword, author, or topic..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="category-chips">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`chip ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="state-panel" role="status">
          <div className="spinner" />
          <h3>Fetching articles via Axios...</h3>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            Loading posts from the REST API collection.
          </p>
        </div>
      ) : error ? (
        <div className="state-panel error" role="alert">
          <AlertTriangle size={36} color="#dc2626" />
          <h3 style={{ marginTop: 12 }}>API Request Failed</h3>
          <p style={{ color: 'var(--text-muted)' }}>{error}</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              if (simulateError) {
                setSimulateFailure(false);
                setSimulateError(false);
              }
              loadBlogs(searchQuery);
            }}
          >
            <RefreshCw size={15} />
            Retry Fetch
          </button>
        </div>
      ) : visibleBlogs.length === 0 ? (
        <div className="state-panel">
          <FileText size={38} color="var(--text-muted)" />
          <h3 style={{ marginTop: 12 }}>No Blogs Available</h3>
          <p style={{ color: 'var(--text-muted)' }}>
            {searchQuery
              ? `No blog posts matched "${searchQuery}". Try another keyword.`
              : 'Your blog collection is currently empty. Publish your first post!'}
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditingBlog(null);
              setIsFormOpen(true);
            }}
          >
            <Plus size={15} />
            Create First Blog
          </button>
        </div>
      ) : (
        <main className="blog-grid">
          {visibleBlogs.map((blog) => (
            <article key={blog.id} className="blog-card">
              <div className="card-cover">
                {blog.imageUrl ? (
                  <img src={blog.imageUrl} alt={blog.title} />
                ) : (
                  <div className="card-cover-placeholder">
                    <FileText size={34} />
                  </div>
                )}
                <div className="media-badges">
                  {blog.imageUrl && (
                    <span className="media-pill">
                      <ImageIcon size={12} /> Image
                    </span>
                  )}
                  {blog.videoUrl && (
                    <span className="media-pill">
                      <Video size={12} /> Video
                    </span>
                  )}
                </div>
              </div>

              <div className="card-body">
                <div className="card-meta">
                  <span className="cat-tag">{blog.category}</span>
                  <span>
                    {countWords(blog.content)} words •{' '}
                    {estimateReadingTime(blog.content)}
                  </span>
                </div>

                <h2 className="card-title" onClick={() => setReadingBlog(blog)}>
                  {blog.title}
                </h2>
                <p className="card-summary">{blog.summary}</p>

                <div className="card-footer">
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <strong>{blog.author}</strong> •{' '}
                    {formatBlogDate(blog.createdAt)}
                  </div>

                  <div className="icon-actions">
                    <button
                      type="button"
                      className="btn"
                      style={{ padding: '6px 11px', fontSize: '0.8rem' }}
                      onClick={() => setReadingBlog(blog)}
                    >
                      View
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => {
                        setEditingBlog(blog);
                        setIsFormOpen(true);
                      }}
                      aria-label={`Edit ${blog.title}`}
                    >
                      <Edit3 size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn delete"
                      onClick={() => handleDeleteBlog(blog.id)}
                      aria-label={`Delete ${blog.title}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </main>
      )}

      <BlogFormModal
        isOpen={isFormOpen}
        initialBlog={editingBlog}
        isSubmitting={submitting}
        onClose={() => {
          setIsFormOpen(false);
          setEditingBlog(null);
        }}
        onSubmit={handleSaveBlog}
      />

      <BlogReaderModal
        blog={readingBlog}
        onClose={() => setReadingBlog(null)}
        onEdit={(blog) => {
          setEditingBlog(blog);
          setIsFormOpen(true);
        }}
      />
    </div>
  );
}
