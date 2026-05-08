import { useParams, useLocation } from "wouter";
import { useEffect, useRef, useMemo } from "react";
import { Link } from "wouter";
import { getChapterBySlug, getNextChapter, getPrevChapter, partChapters } from "../lib/book";
import { renderMarkdown } from "../lib/markdown";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";

const partColors: Record<number, string> = {
  1: "#5a9e4a",
  2: "#d4a853",
  3: "#e07830",
  4: "#5878d8",
  5: "#9858c8",
};

export default function ChapterPage() {
  const { slug } = useParams<{ slug: string }>();
  const [, setLocation] = useLocation();
  const contentRef = useRef<HTMLDivElement>(null);

  const chapter = useMemo(() => getChapterBySlug(slug), [slug]);
  const html = useMemo(() => chapter ? renderMarkdown(chapter.content) : "", [chapter]);
  const next = useMemo(() => chapter ? getNextChapter(chapter) : undefined, [chapter]);
  const prev = useMemo(() => chapter ? getPrevChapter(chapter) : undefined, [chapter]);

  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = 0;
    }
    window.scrollTo(0, 0);
  }, [slug]);

  if (!chapter) {
    return (
      <div className="chapter-notfound">
        <h1>Page not found</h1>
        <Link to="/">← Back to home</Link>
      </div>
    );
  }

  const partColor = partColors[chapter.part] || "var(--accent)";
  const partInfo = partChapters.find(p => p.num === chapter.part);

  return (
    <div className="chapter-page">
      {/* Header */}
      <header className="chapter-header">
        {chapter.chapterLabel && (
          <div className="chapter-eyebrow">
            {partInfo && (
              <span className="chapter-part" style={{ color: partColor }}>
                Part {chapter.part}: {partInfo.title}
              </span>
            )}
            {partInfo && <span className="chapter-eyebrow-sep">·</span>}
            <span className="chapter-label">{chapter.chapterLabel}</span>
          </div>
        )}
        {!chapter.chapterLabel && (
          <div className="chapter-eyebrow">
            <span className="chapter-label" style={{ color: partColor }}>
              {chapter.part === 99 ? "Reference" : ""}
            </span>
          </div>
        )}
        <h1 className="chapter-title">{chapter.title}</h1>
        {chapter.subtitle && (
          <p className="chapter-subtitle">{chapter.subtitle}</p>
        )}
        <div className="chapter-title-bar" style={{ background: partColor }} />
      </header>

      {/* Content */}
      <div
        ref={contentRef}
        className="prose chapter-content"
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {/* Navigation */}
      <nav className="chapter-nav">
        {prev ? (
          <Link to={`/read/${prev.slug}`}>
            <div className="chapter-nav-btn chapter-nav-prev">
              <ArrowLeft size={14} />
              <div>
                <div className="chapter-nav-label">Previous</div>
                <div className="chapter-nav-title">{prev.chapterLabel ? `${prev.chapterLabel}: ` : ""}{prev.title}</div>
              </div>
            </div>
          </Link>
        ) : <div />}

        {next ? (
          <Link to={`/read/${next.slug}`}>
            <div className="chapter-nav-btn chapter-nav-next">
              <div>
                <div className="chapter-nav-label">Next</div>
                <div className="chapter-nav-title">{next.chapterLabel ? `${next.chapterLabel}: ` : ""}{next.title}</div>
              </div>
              <ArrowRight size={14} />
            </div>
          </Link>
        ) : <div />}
      </nav>

      <style>{`
        .chapter-notfound {
          padding: 4rem 2rem;
          color: var(--text-muted);
          max-width: 600px;
          margin: 0 auto;
        }

        .chapter-page {
          max-width: 780px;
          margin: 0 auto;
          padding: 3rem 2.5rem 5rem;
          animation: fadeIn 0.3s ease;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .chapter-header {
          margin-bottom: 3rem;
          padding-bottom: 2rem;
          border-bottom: 1px solid var(--border);
        }
        .chapter-eyebrow {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1rem;
          flex-wrap: wrap;
        }
        .chapter-part {
          font-size: 0.75rem;
          font-family: 'JetBrains Mono', monospace;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }
        .chapter-eyebrow-sep {
          color: var(--border);
          font-size: 0.8rem;
        }
        .chapter-label {
          font-size: 0.75rem;
          font-family: 'JetBrains Mono', monospace;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: var(--text-muted);
        }
        .chapter-title {
          font-family: 'Playfair Display', serif;
          font-size: clamp(1.8rem, 4vw, 2.8rem);
          font-weight: 900;
          color: var(--text);
          margin: 0 0 0.8rem;
          line-height: 1.15;
        }
        .chapter-subtitle {
          font-size: 1.05rem;
          color: var(--text-muted);
          margin: 0 0 1.2rem;
          font-style: italic;
          font-family: 'Lora', serif;
        }
        .chapter-title-bar {
          height: 3px;
          width: 60px;
          border-radius: 2px;
          margin-top: 1.2rem;
        }

        /* Override prose h1 inside content since we have our own header */
        .chapter-content h1 { display: none; }

        /* First paragraph (italic subtitle line) already in header */
        .chapter-content > p:first-of-type {
          display: none;
        }

        /* Chapter nav */
        .chapter-nav {
          display: flex;
          justify-content: space-between;
          gap: 1rem;
          margin-top: 4rem;
          padding-top: 2rem;
          border-top: 1px solid var(--border);
        }
        .chapter-nav-btn {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 1rem 1.2rem;
          cursor: pointer;
          transition: border-color 0.2s, background 0.2s;
          text-decoration: none;
          max-width: 48%;
        }
        .chapter-nav-btn:hover {
          border-color: var(--accent);
          background: var(--surface-raised);
        }
        .chapter-nav-next { margin-left: auto; text-align: right; }
        .chapter-nav-label {
          font-size: 0.7rem;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--text-muted);
          margin-bottom: 0.2rem;
          font-family: 'JetBrains Mono', monospace;
        }
        .chapter-nav-title {
          font-size: 0.85rem;
          color: var(--text);
          line-height: 1.3;
          font-family: 'Lora', serif;
        }

        @media (max-width: 600px) {
          .chapter-page { padding: 2rem 1.2rem 3rem; }
          .chapter-nav { flex-direction: column; }
          .chapter-nav-btn { max-width: 100%; }
        }
      `}</style>
    </div>
  );
}
