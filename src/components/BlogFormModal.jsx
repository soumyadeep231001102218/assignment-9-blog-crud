import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { MAX_WORDS, countWords } from '../utils/blogHelpers';

const CATEGORIES = ['Engineering', 'Design', 'Backend & APIs', 'Career', 'Product'];

export default function BlogFormModal({
  isOpen,
  initialBlog,
  isSubmitting,
  onClose,
  onSubmit,
}) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('Engineering');
  const [summary, setSummary] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialBlog) {
      setTitle(initialBlog.title || '');
      setAuthor(initialBlog.author || '');
      setCategory(initialBlog.category || 'Engineering');
      setSummary(initialBlog.summary || '');
      setImageUrl(initialBlog.imageUrl || '');
      setVideoUrl(initialBlog.videoUrl || '');
      setContent(initialBlog.content || '');
    } else {
      setTitle('');
      setAuthor('');
      setCategory('Engineering');
      setSummary('');
      setImageUrl('');
      setVideoUrl('');
      setContent('');
    }
    setError('');
  }, [initialBlog, isOpen]);

  if (!isOpen) return null;

  const wordCount = countWords(content);
  const isOverLimit = wordCount > MAX_WORDS;
  const pct = Math.min(100, Math.round((wordCount / MAX_WORDS) * 100));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Blog title is required.');
      return;
    }
    if (!author.trim()) {
      setError('Author name is required.');
      return;
    }
    if (!content.trim()) {
      setError('Blog content cannot be empty.');
      return;
    }
    if (isOverLimit) {
      setError(
        `Blog content exceeds the ${MAX_WORDS}-word limit (${wordCount} words). Please shorten it before publishing.`
      );
      return;
    }

    onSubmit({
      title: title.trim(),
      author: author.trim(),
      category,
      summary: summary.trim() || content.trim().slice(0, 150) + '...',
      imageUrl: imageUrl.trim(),
      videoUrl: videoUrl.trim(),
      content: content.trim(),
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-panel">
        <div className="modal-head">
          <h2>{initialBlog ? 'Edit Blog Post' : 'Publish New Blog Post'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="blog-title">Post Title *</label>
            <input
              id="blog-title"
              className="input"
              type="text"
              placeholder="Enter an engaging headline..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="blog-author">Author *</label>
              <input
                id="blog-author"
                className="input"
                type="text"
                placeholder="Your name"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="blog-category">Category</label>
              <select
                id="blog-category"
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="blog-summary">Short Summary</label>
            <input
              id="blog-summary"
              className="input"
              type="text"
              placeholder="Brief teaser shown on the blog feed card"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="blog-image">Cover Image URL (Optional)</label>
              <input
                id="blog-image"
                className="input"
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="blog-video">Video URL — YouTube / Vimeo / MP4 (Optional)</label>
              <input
                id="blog-video"
                className="input"
                type="url"
                placeholder="https://www.youtube.com/watch?v=..."
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="blog-content">
              Article Content * (Maximum {MAX_WORDS} words enforced)
            </label>
            <textarea
              id="blog-content"
              className="textarea"
              rows={9}
              placeholder="Write your article text here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
            <div className={`word-counter ${isOverLimit ? 'over' : ''}`}>
              <span>
                {wordCount} / {MAX_WORDS} words
              </span>
              <span>
                {isOverLimit
                  ? `${wordCount - MAX_WORDS} words over limit`
                  : `${MAX_WORDS - wordCount} words remaining`}
              </span>
            </div>
            <div className="progress-track">
              <div
                className={`progress-fill ${isOverLimit ? 'over' : ''}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {error && <div className="form-error">{error}</div>}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting || isOverLimit}
            >
              {isSubmitting
                ? 'Saving...'
                : initialBlog
                  ? 'Update Post'
                  : 'Publish Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
