import { Calendar, Clock, ExternalLink, User, X } from 'lucide-react';
import {
  countWords,
  estimateReadingTime,
  formatBlogDate,
  parseVideoEmbed,
} from '../utils/blogHelpers';

export default function BlogReaderModal({ blog, onClose, onEdit }) {
  if (!blog) return null;

  const video = parseVideoEmbed(blog.videoUrl);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <article className="modal-panel">
        <div className="modal-head">
          <div>
            <span className="cat-tag">{blog.category}</span>
            <h2 style={{ marginTop: 10 }}>{blog.title}</h2>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 14,
                fontSize: '0.82rem',
                color: 'var(--text-muted)',
                marginTop: 8,
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <User size={14} /> {blog.author}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Calendar size={14} /> {formatBlogDate(blog.createdAt)}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Clock size={14} /> {estimateReadingTime(blog.content)} (
                {countWords(blog.content)} words)
              </span>
            </div>
          </div>

          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {blog.imageUrl && (
          <img className="reader-cover" src={blog.imageUrl} alt={blog.title} />
        )}

        {video && (
          <div className="reader-video">
            {(video.kind === 'youtube' || video.kind === 'vimeo') && (
              <iframe
                src={video.src}
                title={`${blog.title} video`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            )}
            {video.kind === 'video' && (
              <video controls src={video.src}>
                Your browser does not support embedded video playback.
              </video>
            )}
            {video.kind === 'link' && (
              <div style={{ padding: 14, background: 'var(--surface-alt)' }}>
                <a
                  href={video.src}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <ExternalLink size={15} /> Open attached video link
                </a>
              </div>
            )}
          </div>
        )}

        <div className="reader-content">{blog.content}</div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 10,
            marginTop: 24,
            paddingTop: 16,
            borderTop: '1px solid var(--border)',
          }}
        >
          <button
            type="button"
            className="btn"
            onClick={() => {
              onClose();
              onEdit(blog);
            }}
          >
            Edit Article
          </button>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Done Reading
          </button>
        </div>
      </article>
    </div>
  );
}
