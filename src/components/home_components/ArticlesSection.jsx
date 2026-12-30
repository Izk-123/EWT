/**
 * Earthwide Translations Ltd – Articles Section (Homepage)
 * src/components/home_components/ArticlesSection.jsx
 */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useArticles } from "../../context/ArticleContext";

/* ─── Helpers ────────────────────────────────────────────── */
const PLACEHOLDER_GRADIENTS = [
  "linear-gradient(140deg, var(--color-teal-700), var(--color-teal-900))",
  "linear-gradient(140deg, var(--color-teal-400), var(--color-teal-700))",
  "linear-gradient(140deg, var(--color-slate-700), var(--color-slate-900))",
  "linear-gradient(140deg, var(--color-mint-400), var(--color-teal-600))",
  "linear-gradient(140deg, var(--color-teal-300), var(--color-teal-600))",
  "linear-gradient(140deg, var(--color-slate-500), var(--color-teal-800))",
];
function gradientFor(seed = "") {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return PLACEHOLDER_GRADIENTS[h % PLACEHOLDER_GRADIENTS.length];
}
function readTime(content = "") {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
function initials(name = "") {
  return (
    name.split(" ").filter(Boolean).slice(0, 2).map((n) => n[0]?.toUpperCase()).join("") || "EW"
  );
}
function excerptOf(article) {
  if (article.excerpt) return article.excerpt;
  const plain = (article.content || "").replace(/\s+/g, " ").trim();
  return plain.length > 130 ? plain.slice(0, 130).trim() + "…" : plain || "Read more…";
}
function formatDateShort(d) {
  if (!d) return "Recent";
  return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

/* ─── Icons ──────────────────────────────────────────────── */
const IconClock = () => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.4" /><path d="M10 5.5V10l3 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const IconEye = () => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M1 10s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /><circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.4" /></svg>
);
const IconArrow = () => (
  <svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M3.5 9h11M10 4.5l4.5 4.5L10 13.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/* ─── Card ───────────────────────────────────────────────── */
function ArticleCard({ article, getArticleImage, getAuthorName }) {
  const to = `/blog/${article.slug || article.id}`;
  const [broken, setBroken] = useState(false);
  const imageSrc = getArticleImage(article);
  const showImage = imageSrc && !broken;

  return (
    <Link to={to} className="art-card">
      <div className="art-card__media">
        {showImage ? (
          <img src={imageSrc} alt={article.title || "Article image"} loading="lazy" onError={() => setBroken(true)} />
        ) : (
          <div className="art-card__media-fallback" style={{ background: gradientFor(article.title || article.id) }}>
            <svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="21" stroke="white" strokeWidth="1.6" opacity=".85" /><path d="M11 32h42M32 11c8 6 8 38 0 42M32 11c-8 6-8 38 0 42" stroke="white" strokeWidth="1.3" opacity=".7" /></svg>
          </div>
        )}
        {article.category && <span className="art-card__category">{article.category}</span>}
      </div>

      <div className="art-card__body">
        <div className="art-card__meta">
          <span>{formatDateShort(article.publishedAt || article.createdAt)}</span>
          <span className="art-card__dot" />
          <IconClock />
          <span>{readTime(article.content || "")} min read</span>
        </div>

        <h3 className="art-card__title">{article.title || "Untitled"}</h3>
        <p className="art-card__excerpt">{excerptOf(article)}</p>

        <div className="art-card__footer">
          <div className="art-card__author">
            <span className="art-card__avatar">{initials(getAuthorName(article))}</span>
            <span className="art-card__author-name">{getAuthorName(article) || "Author"}</span>
          </div>
          <span className="art-card__views"><IconEye /> {article.viewCount || 0}</span>
        </div>
      </div>
    </Link>
  );
}

/* ─── Main ───────────────────────────────────────────────── */
export default function ArticlesSection() {
  const { articles, loading, error, fetchArticles, getArticleImage, getAuthorName } = useArticles();

  useEffect(() => {
    fetchArticles({ page: 1, limit: 3, published: true, sortBy: "publishedAt", sortOrder: "DESC" });
  }, [fetchArticles]);

  if (loading) return null;
  if (error || !articles || articles.length === 0) return null;

  return (
    <>
      <style>{`
        .art-section {
          position: relative;
          background: #ffffff;
          padding: 4.5rem 1.5rem 4.5rem;
          overflow: hidden;
        }
        .art-section::before {
          content: '';
          position: absolute;
          top: -60px; left: 50%;
          transform: translateX(-50%);
          width: 900px; height: 220px;
          background: radial-gradient(ellipse at center, rgba(42,159,164,0.045) 0%, transparent 70%);
          pointer-events: none;
        }
        .art-inner { position: relative; z-index: 1; max-width: 1200px; margin: 0 auto; }

        .art-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 1.5rem;
          flex-wrap: wrap;
          margin-bottom: 2.75rem;
          padding-bottom: 1.75rem;
          border-bottom: 1.5px solid #e4eaec;
        }
        .art-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          font-family: 'Mulish', sans-serif;
          font-size: 0.68rem;
          font-weight: 800;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #2a9fa4;
          margin-bottom: 0.6rem;
        }
        .art-eyebrow::before { content: ''; width: 22px; height: 1.5px; background: #2a9fa4; opacity: 0.5; }
        .art-title {
          font-family: 'Nunito', sans-serif;
          font-size: clamp(1.6rem, 3.2vw, 2.15rem);
          font-weight: 800;
          letter-spacing: -0.02em;
          color: #101c1f;
          margin: 0;
        }
        .art-title em { font-style: normal; color: #2a9fa4; }
        .art-viewall {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-family: 'Nunito', sans-serif;
          font-size: 0.82rem;
          font-weight: 800;
          color: #217f85;
          text-decoration: none;
          padding-bottom: 2px;
          border-bottom: 1.5px solid transparent;
          transition: border-color 0.2s ease, color 0.2s ease;
          flex-shrink: 0;
        }
        .art-viewall svg { width: 15px; height: 15px; transition: transform 0.2s ease; }
        .art-viewall:hover { color: #154d53; border-color: #2a9fa4; }
        .art-viewall:hover svg { transform: translateX(3px); }

        .art-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.75rem;
        }

        .art-card {
          display: flex;
          flex-direction: column;
          background: #ffffff;
          border-radius: 14px;
          border: 1px solid #e4eaec;
          overflow: hidden;
          text-decoration: none;
          color: inherit;
          transition: transform 0.3s cubic-bezier(0.16,1,0.3,1), box-shadow 0.3s ease, border-color 0.3s ease;
        }
        .art-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 20px 48px rgba(16,28,31,0.10);
          border-color: rgba(42,159,164,0.35);
        }

        .art-card__media { position: relative; aspect-ratio: 16/10; overflow: hidden; background: #e4eaec; }
        .art-card__media img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.6s cubic-bezier(0.16,1,0.3,1); }
        .art-card:hover .art-card__media img { transform: scale(1.06); }
        .art-card__media-fallback { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; transition: transform 0.6s cubic-bezier(0.16,1,0.3,1); }
        .art-card__media-fallback svg { width: 34%; opacity: 0.9; }
        .art-card:hover .art-card__media-fallback { transform: scale(1.06); }
        .art-card__category {
          position: absolute; top: 12px; left: 12px;
          background: #2a9fa4; color: #fff;
          font-family: 'Nunito', sans-serif;
          font-size: 0.6rem; font-weight: 800;
          letter-spacing: 0.1em; text-transform: uppercase;
          padding: 5px 10px; border-radius: 4px;
        }

        .art-card__body { display: flex; flex-direction: column; flex: 1; padding: 1.35rem 1.4rem 1.4rem; }
        .art-card__meta {
          display: flex; align-items: center; gap: 6px;
          font-family: 'Mulish', sans-serif;
          font-size: 0.7rem; font-weight: 700;
          color: #9ab0b5; margin-bottom: 0.7rem;
        }
        .art-card__meta svg { width: 11px; height: 11px; }
        .art-card__dot { width: 3px; height: 3px; border-radius: 50%; background: #cdd7db; }

        .art-card__title {
          font-family: 'Nunito', sans-serif;
          font-size: 1.08rem; font-weight: 800;
          line-height: 1.32; letter-spacing: -0.01em;
          color: #101c1f; margin: 0 0 0.55rem;
          display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
          transition: color 0.2s ease;
        }
        .art-card:hover .art-card__title { color: #1a6168; }

        .art-card__excerpt {
          font-family: 'Mulish', sans-serif;
          font-size: 0.86rem; color: #6b8a90; line-height: 1.65;
          flex: 1; margin: 0 0 1.1rem;
          display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
        }

        .art-card__footer {
          display: flex; align-items: center; justify-content: space-between;
          padding-top: 0.9rem; border-top: 1px solid #f1f4f5;
        }
        .art-card__author { display: flex; align-items: center; gap: 8px; }
        .art-card__avatar {
          width: 24px; height: 24px; border-radius: 50%;
          background: #f0fafa; border: 1px solid #b3e5e6; color: #1a6168;
          font-family: 'Nunito', sans-serif; font-size: 0.58rem; font-weight: 800;
          display: flex; align-items: center; justify-content: center;
        }
        .art-card__author-name {
          font-family: 'Mulish', sans-serif; font-size: 0.76rem; font-weight: 700; color: #4a6970;
          max-width: 100px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .art-card__views {
          display: flex; align-items: center; gap: 4px;
          font-family: 'Mulish', sans-serif; font-size: 0.72rem; font-weight: 700; color: #9ab0b5;
        }
        .art-card__views svg { width: 13px; height: 13px; }

        @media (max-width: 900px) {
          .art-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 620px) {
          .art-section { padding: 3.5rem 1.25rem; }
          .art-grid { grid-template-columns: 1fr; gap: 1.25rem; }
          .art-header { margin-bottom: 2rem; padding-bottom: 1.25rem; }
        }
      `}</style>

      <section className="art-section" aria-labelledby="art-heading">
        <div className="art-inner">
          <div className="art-header">
            <div>
              <div className="art-eyebrow">The Journal</div>
              <h2 className="art-title" id="art-heading">Latest <em>articles</em></h2>
            </div>
            <Link to="/blog" className="art-viewall">
              View all articles <IconArrow />
            </Link>
          </div>

          <div className="art-grid">
            {articles.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                getArticleImage={getArticleImage}
                getAuthorName={getAuthorName}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}