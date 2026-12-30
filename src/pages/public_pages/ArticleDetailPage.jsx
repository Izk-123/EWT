import { useEffect, useRef, useState, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useArticles } from "../../context/ArticleContext";
import DOMPurify from 'dompurify';

/* ─── useInView ─────────────────────────────────────────── */
function useInView(threshold = 0.1) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, visible];
}

/* ─── Reading progress bar ───────────────────────────────── */
function useReadingProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return progress;
}

/* ─── Brand gradient placeholder (used if no image / image fails) ── */
const PLACEHOLDER_GRADIENTS = [
  "linear-gradient(140deg, var(--color-teal-700,#1a6168), var(--color-teal-900,#0f3438))",
  "linear-gradient(140deg, var(--color-teal-400,#45b8bc), var(--color-teal-700,#1a6168))",
  "linear-gradient(140deg, var(--color-slate-700,#344e54), var(--color-slate-900,#101c1f))",
  "linear-gradient(140deg, var(--color-mint-400,#4ecdc4), var(--color-teal-600,#217f85))",
  "linear-gradient(140deg, var(--color-teal-300,#7dd0d2), var(--color-teal-600,#217f85))",
  "linear-gradient(140deg, var(--color-slate-500,#6b8a90), var(--color-teal-800,#154d53))",
];
function gradientFor(seed = "") {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return PLACEHOLDER_GRADIENTS[h % PLACEHOLDER_GRADIENTS.length];
}
function ArticleMedia({ article, getArticleImage, className = "" }) {
  const [broken, setBroken] = useState(false);
  const src = getArticleImage(article);
  const showImage = src && !broken;
  return showImage ? (
    <img src={src} alt={article.title} onError={() => setBroken(true)} />
  ) : (
    <div className={`ad-ph ${className}`} style={{ background: gradientFor(article.title || article.id) }} aria-hidden="true">
      <svg viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="21" stroke="white" strokeWidth="1.6" opacity=".85" />
        <path d="M11 32h42M32 11c8 6 8 38 0 42M32 11c-8 6-8 38 0 42" stroke="white" strokeWidth="1.3" opacity=".7" />
      </svg>
    </div>
  );
}

/* ─── Icons ──────────────────────────────────────────────── */
const IconEye = () => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M1 10s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);
const IconClock = () => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.4" />
    <path d="M10 5.5V10l3 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const IconArrowLeft = () => (
  <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
    <path d="M14.5 9h-11M7.5 4.5L3 9l4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const IconLink = () => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M8.5 11.5a3 3 0 0 0 4.3.3l2-2a3 3 0 0 0-4.24-4.24l-1.15 1.13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M11.5 8.5a3 3 0 0 0-4.3-.3l-2 2A3 3 0 0 0 9.44 14.4l1.15-1.13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);
const IconLinkedIn = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.03-1.84-3.03-1.85 0-2.14 1.45-2.14 2.94v5.66H9.37V9h3.41v1.56h.05c.47-.9 1.64-1.85 3.38-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z" />
  </svg>
);
const IconTwitter = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.9 3H22l-7.4 8.46L23.3 21h-6.86l-5.37-7.02L4.96 21H1.84l7.92-9.05L1 3h7.04l4.86 6.43L18.9 3zm-1.2 16.17h1.7L7.4 4.74H5.58l12.12 14.43z" />
  </svg>
);

/* ─── Helpers ────────────────────────────────────────────── */
function readTime(content = "") {
  const plain = (content || "").replace(/<[^>]*>/g, " ");
  const words = plain.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
function initials(name = "") {
  return name.split(" ").filter(Boolean).slice(0, 2).map((n) => n[0]?.toUpperCase()).join("") || "EW";
}
function timeAgo(dateStr) {
  const d = new Date(dateStr);
  const diff = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 2592000) return `${Math.floor(diff / 86400)}d ago`;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

/* ─── Comments storage (local — no backend comment API yet) ── */
function loadComments(articleId) {
  try {
    const raw = localStorage.getItem(`ets_comments_${articleId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
function saveComments(articleId, comments) {
  try {
    localStorage.setItem(`ets_comments_${articleId}`, JSON.stringify(comments));
  } catch {
    /* storage unavailable — comment will still render for this session */
  }
}

/* ─── Comment item ───────────────────────────────────────── */
function CommentItem({ comment }) {
  return (
    <div className="ad-comment">
      <div className="ad-comment__avatar">{initials(comment.name)}</div>
      <div className="ad-comment__body">
        <div className="ad-comment__head">
          <span className="ad-comment__name">{comment.name}</span>
          <span className="ad-comment__time">{timeAgo(comment.date)}</span>
        </div>
        <p className="ad-comment__text">{comment.text}</p>
      </div>
    </div>
  );
}

/* ─── Related article card ───────────────────────────────── */
function RelatedCard({ article, getArticleImage, getAuthorName, formatDate }) {
  return (
    <Link className="ad-related__card" to={`/blog/${article.slug || article.id}`}>
      <div className="ad-related__media">
        <ArticleMedia article={article} getArticleImage={getArticleImage} />
      </div>
      <div className="ad-related__body">
        <span className="ad-related__meta">{formatDate(article.publishedAt || article.createdAt)} · {readTime(article.content)} min read</span>
        <h4>{article.title}</h4>
        <span className="ad-related__author">{getAuthorName(article)}</span>
      </div>
    </Link>
  );
}

/* ─── Main ───────────────────────────────────────────────── */
export default function ArticleDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { getArticleBySlug, getAuthorName, formatDate, incrementView, getArticleImage, fetchArticles } = useArticles();

  const [article, setArticle] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | notfound | error
  const [comments, setComments] = useState([]);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [related, setRelated] = useState([]);

  const [heroRef, heroVisible] = useInView(0.05);
  const viewedRef = useRef(false);
  const progress = useReadingProgress();

  useEffect(() => {
    let active = true;
    setStatus("loading");
    setRelated([]);
    viewedRef.current = false;
    (async () => {
      const res = await getArticleBySlug(slug);
      if (!active) return;
      if (res.success) {
        setArticle(res.data);
        setComments(loadComments(res.data.id));
        setStatus("ready");
        if (!viewedRef.current) {
          viewedRef.current = true;
          incrementView(res.data.id);
        }
        if (res.data.category) {
          const relRes = await fetchArticles({
            page: 1,
            limit: 4,
            category: res.data.category,
            published: true,
            sortBy: "publishedAt",
            sortOrder: "DESC",
          });
          if (active && relRes.success) {
            setRelated((relRes.data.items || []).filter((a) => a.id !== res.data.id).slice(0, 3));
          }
        }
      } else {
        setStatus("notfound");
      }
    })();
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const handleCopyLink = useCallback(() => {
    navigator.clipboard?.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }, []);

  const handlePostComment = useCallback((e) => {
    e.preventDefault();
    if (!name.trim() || !text.trim() || !article) return;
    setPosting(true);
    const newComment = {
      id: `${Date.now()}`,
      name: name.trim(),
      text: text.trim(),
      date: new Date().toISOString(),
    };
    const updated = [newComment, ...comments];
    setTimeout(() => {
      setComments(updated);
      saveComments(article.id, updated);
      setText("");
      setPosting(false);
    }, 350);
  }, [name, text, comments, article]);

  if (status === "loading") {
    return (
      <>
        <style>{`
          .ad-loading { min-height: 70vh; display: flex; align-items: center; justify-content: center; }
          .ad-spinner { width: 36px; height: 36px; border: 3px solid var(--color-slate-200,#e4eaec); border-top-color: var(--color-teal-500,#2a9fa4); border-radius: 50%; animation: ad-spin 0.8s linear infinite; }
          @keyframes ad-spin { to { transform: rotate(360deg); } }
        `}</style>
        <div className="ad-loading"><div className="ad-spinner" /></div>
      </>
    );
  }

  if (status === "notfound" || status === "error") {
    return (
      <div style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1rem", fontFamily: "'Mulish', sans-serif", padding: "2rem", textAlign: "center" }}>
        <h2 style={{ fontFamily: "'Nunito', sans-serif", fontWeight: 800, fontSize: "1.6rem", color: "var(--color-slate-900,#101c1f)" }}>Article not found</h2>
        <p style={{ color: "var(--color-slate-500,#6b8a90)" }}>The article you're looking for may have been moved or removed.</p>
        <Link to="/blog" style={{ color: "var(--color-teal-500,#2a9fa4)", fontWeight: 700 }}>← Back to the Journal</Link>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&family=Mulish:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&display=swap');

        /* ── Reading progress ── */
        .ad-progress-track {
          position: fixed; top: 0; left: 0; right: 0; height: 3px;
          background: transparent; z-index: 60; pointer-events: none;
        }
        .ad-progress-bar {
          height: 100%;
          background: linear-gradient(90deg, var(--color-teal-400,#45b8bc), var(--color-teal-600,#217f85));
          transition: width 0.1s linear;
        }

        .ad-hero { position: relative; padding: 7.5rem 1.5rem 0; background: #fff; }
        .ad-back { max-width: 720px; margin: 0 auto 2rem; display: flex; }
        .ad-back a {
          display: inline-flex; align-items: center; gap: 8px;
          font-family: 'Nunito', sans-serif;
          font-size: 0.78rem; font-weight: 700;
          letter-spacing: 0.04em; text-transform: uppercase;
          color: var(--color-slate-500,#6b8a90);
          transition: color 0.2s;
        }
        .ad-back a:hover { color: var(--color-teal-500,#2a9fa4); }
        .ad-back svg { width: 15px; height: 15px; }

       .ad-hero__inner {
  max-width: 780px; margin: 0 auto; text-align: center;
  opacity: 1; transform: translateY(8px);
  transition: opacity 0.65s ease, transform 0.65s ease;
}
.ad-hero__inner.in { opacity: 1; transform: translateY(0); }
        
        
        
        .ad-hero__tag {
          display: inline-block;
          background: rgba(42,159,164,0.1);
          color: var(--color-teal-700,#1a6168);
          font-family: 'Nunito', sans-serif;
          font-size: 0.68rem; font-weight: 800;
          letter-spacing: 0.1em; text-transform: uppercase;
          padding: 0.4rem 0.9rem; border-radius: 999px;
          margin-bottom: 1.4rem;
        }
        .ad-hero__title {
          font-family: 'Nunito', sans-serif;
          font-weight: 800;
          font-size: clamp(2rem, 5vw, 3.1rem);
          line-height: 1.15;
          letter-spacing: -0.03em;
          color: var(--color-slate-900,#101c1f);
          margin: 0 0 1.5rem;
        }
        .ad-hero__meta {
          display: flex; align-items: center; justify-content: center;
          gap: 1.1rem; flex-wrap: wrap;
          font-family: 'Mulish', sans-serif;
          font-size: 0.85rem; color: var(--color-slate-500,#6b8a90);
          margin-bottom: 3rem;
        }
        .ad-hero__author { display: flex; align-items: center; gap: 9px; }
        .ad-hero__avatar {
          width: 32px; height: 32px; border-radius: 50%;
          background: rgba(42,159,164,0.12);
          border: 1px solid rgba(42,159,164,0.25);
          color: var(--color-teal-700,#1a6168);
          font-family: 'Nunito', sans-serif;
          font-size: 0.68rem; font-weight: 800;
          display: flex; align-items: center; justify-content: center;
        }
        .ad-hero__author-name { font-weight: 700; color: var(--color-slate-700,#344e54); }
        .ad-hero__dot { width: 3px; height: 3px; border-radius: 50%; background: var(--color-slate-300,#cdd7db); }
        .ad-hero__stat { display: flex; align-items: center; gap: 5px; }
        .ad-hero__stat svg { width: 13px; height: 13px; }

        .ad-hero__media {
          max-width: 980px; margin: 0 auto;
          border-radius: 20px; overflow: hidden;
          aspect-ratio: 16/8;
          background: var(--color-slate-200,#e4eaec);
          box-shadow: 0 20px 50px -20px rgba(16,28,31,0.35);
        }
        .ad-hero__media img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .ad-ph {
          width: 100%; height: 100%; position: relative;
          display: flex; align-items: center; justify-content: center;
        }
        .ad-ph svg { width: 20%; opacity: 0.9; }
        .ad-ph::after { content: ''; position: absolute; inset: 0; background: linear-gradient(160deg, rgba(255,255,255,.14), transparent 55%); }

        /* ── Body — reading column ── */
        .ad-body { max-width: 740px; margin: 0 auto; padding: 3.75rem 1.5rem 1rem; }

        /* Fine-tune the shared .article-rich-content typography specifically
           for the long-form reading context of this page (wider images bleed
           slightly, bigger heading rhythm, more generous quote treatment). */
        .ad-body .article-rich-content { font-size: 1.13rem; }
        .ad-body .article-rich-content h2 {
          padding-top: 0.25rem;
          border-top: 1px solid var(--color-slate-200,#e4eaec);
          margin-top: 3rem;
        }
        .ad-body .article-rich-content h2:first-child { border-top: none; margin-top: 0; padding-top: 0; }
        .ad-body .article-rich-content img {
          border-radius: 14px;
          box-shadow: 0 16px 40px -18px rgba(16,28,31,0.3);
        }
        .ad-body .article-rich-content blockquote {
          font-family: 'Cormorant Garamond', serif;
          font-size: 1.28rem;
          font-weight: 600;
          padding: 1.1rem 1.6rem;
        }
        .ad-body .article-rich-content a { text-decoration-thickness: 1.5px; }

        .ad-tags { display: flex; flex-wrap: wrap; gap: 0.55rem; margin: 2.5rem 0 2.5rem; padding-top: 2rem; border-top: 1px solid var(--color-slate-200,#e4eaec); }
        .ad-tag { font-family: 'Nunito', sans-serif; font-size: 0.72rem; font-weight: 700; color: var(--color-slate-600,#4a6970); background: var(--color-slate-100,#f1f4f5); padding: 0.4rem 0.85rem; border-radius: 999px; transition: background 0.2s, color 0.2s; }
        .ad-tag:hover { background: var(--color-teal-50,#f0fafa); color: var(--color-teal-700,#1a6168); }

        .ad-share { display: flex; align-items: center; gap: 0.9rem; padding: 1.6rem 0 3rem; border-top: 1px solid var(--color-slate-200,#e4eaec); }
        .ad-share__label { font-family: 'Nunito', sans-serif; font-size: 0.72rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: var(--color-slate-400,#9ab0b5); }
        .ad-share__btn {
          width: 36px; height: 36px; border-radius: 50%;
          border: 1.5px solid var(--color-slate-200,#e4eaec);
          background: #fff;
          display: flex; align-items: center; justify-content: center;
          color: var(--color-slate-600,#4a6970);
          cursor: pointer; transition: all 0.2s; position: relative;
        }
        .ad-share__btn svg { width: 15px; height: 15px; }
        .ad-share__btn:hover { border-color: var(--color-teal-500,#2a9fa4); color: var(--color-teal-500,#2a9fa4); transform: translateY(-2px); }
        .ad-share__copied {
          position: absolute; bottom: -28px; left: 50%; transform: translateX(-50%);
          font-family: 'Mulish', sans-serif; font-size: 0.68rem; font-weight: 700;
          color: #fff; background: var(--color-slate-900,#101c1f); padding: 0.25rem 0.55rem; border-radius: 4px;
          white-space: nowrap;
        }

        /* ── Related ── */
        .ad-related { max-width: 980px; margin: 0 auto; padding: 1rem 1.5rem 5rem; }
        .ad-related__heading { font-family: 'Nunito', sans-serif; font-weight: 800; font-size: 1.3rem; color: var(--color-slate-900,#101c1f); margin: 0 0 1.4rem; }
        .ad-related__grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
        .ad-related__card {
          display: block; background: #fff; border: 1px solid var(--color-slate-200,#e4eaec); border-radius: 12px; overflow: hidden;
          transition: transform 0.3s cubic-bezier(.16,1,.3,1), box-shadow 0.3s ease, border-color 0.3s ease;
        }
        .ad-related__card:hover { transform: translateY(-4px); box-shadow: var(--shadow-md, 0 4px 16px rgba(16,28,31,.10)); border-color: rgba(42,159,164,0.3); }
        .ad-related__media { aspect-ratio: 16/10; overflow: hidden; }
        .ad-related__body { padding: 1rem 1.1rem 1.2rem; }
        .ad-related__meta { display: block; font-family: 'Mulish', sans-serif; font-size: 0.72rem; color: var(--color-slate-400,#9ab0b5); margin-bottom: 0.5rem; }
        .ad-related__body h4 {
          font-family: 'Nunito', sans-serif; font-weight: 800; font-size: 0.98rem; line-height: 1.3;
          color: var(--color-slate-900,#101c1f); margin: 0 0 0.5rem;
        }
        .ad-related__author { font-family: 'Mulish', sans-serif; font-size: 0.78rem; font-weight: 600; color: var(--color-slate-500,#6b8a90); }

        /* ── Comments ── */
        .ad-comments { max-width: 720px; margin: 0 auto; padding: 0 1.5rem 6rem; }
        .ad-comments__heading { font-family: 'Nunito', sans-serif; font-weight: 800; font-size: 1.4rem; color: var(--color-slate-900,#101c1f); margin: 0 0 0.4rem; }
        .ad-comments__sub { font-family: 'Mulish', sans-serif; font-size: 0.88rem; color: var(--color-slate-400,#9ab0b5); margin: 0 0 2rem; }

        .ad-form { background: var(--color-bg-subtle,#f8fafb); border: 1px solid var(--color-slate-200,#e4eaec); border-radius: 12px; padding: 1.6rem; margin-bottom: 2.5rem; }
        .ad-form__row { margin-bottom: 1rem; }
        .ad-form label {
          display: block; font-family: 'Mulish', sans-serif; font-size: 0.7rem; font-weight: 700;
          letter-spacing: 0.08em; text-transform: uppercase; color: var(--color-slate-500,#6b8a90); margin-bottom: 0.45rem;
        }
        .ad-form input, .ad-form textarea {
          width: 100%; background: #fff; border: 1.5px solid var(--color-slate-200,#e4eaec); border-radius: 6px;
          padding: 0.7rem 0.9rem; font-family: 'Mulish', sans-serif; font-size: 0.92rem; color: var(--color-slate-900,#101c1f);
          outline: none; transition: border-color 0.2s, box-shadow 0.2s; resize: vertical;
        }
        .ad-form input:focus, .ad-form textarea:focus {
          border-color: var(--color-teal-500,#2a9fa4); box-shadow: 0 0 0 3px rgba(42,159,164,0.12);
        }
        .ad-form__submit {
          display: inline-flex; align-items: center; gap: 8px;
          height: 44px; padding: 0 1.6rem;
          background: var(--color-teal-500,#2a9fa4); color: #fff; border: none; border-radius: 6px;
          font-family: 'Nunito', sans-serif; font-size: 0.78rem; font-weight: 800;
          letter-spacing: 0.08em; text-transform: uppercase; cursor: pointer; transition: background 0.2s;
        }
        .ad-form__submit:hover:not(:disabled) { background: var(--color-teal-600,#217f85); }
        .ad-form__submit:disabled { opacity: 0.55; cursor: not-allowed; }

        .ad-comment-list { display: flex; flex-direction: column; gap: 1.5rem; }
        .ad-comment { display: flex; gap: 0.9rem; }
        .ad-comment__avatar {
          width: 38px; height: 38px; border-radius: 50%; flex-shrink: 0;
          background: rgba(42,159,164,0.12); border: 1px solid rgba(42,159,164,0.25);
          color: var(--color-teal-700,#1a6168);
          font-family: 'Nunito', sans-serif; font-size: 0.7rem; font-weight: 800;
          display: flex; align-items: center; justify-content: center;
        }
        .ad-comment__body { flex: 1; }
        .ad-comment__head { display: flex; align-items: baseline; gap: 0.6rem; margin-bottom: 0.3rem; }
        .ad-comment__name { font-family: 'Nunito', sans-serif; font-size: 0.88rem; font-weight: 800; color: var(--color-slate-900,#101c1f); }
        .ad-comment__time { font-family: 'Mulish', sans-serif; font-size: 0.75rem; color: var(--color-slate-400,#9ab0b5); }
        .ad-comment__text { font-family: 'Mulish', sans-serif; font-size: 0.92rem; color: var(--color-slate-600,#4a6970); line-height: 1.7; margin: 0; }

        .ad-no-comments { text-align: center; padding: 2rem 1rem; font-family: 'Mulish', sans-serif; color: var(--color-slate-400,#9ab0b5); font-size: 0.9rem; }

        @media (prefers-reduced-motion: reduce) {
          .ad-hero__inner, .ad-related__card { transition: none !important; }
        }

        @media (max-width: 800px) {
          .ad-related__grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 600px) {
          .ad-hero { padding: 6rem 1.25rem 0; }
          .ad-hero__media { border-radius: 12px; aspect-ratio: 4/3; }
          .ad-body { padding: 2.5rem 1.25rem 1rem; }
          .ad-body .article-rich-content { font-size: 1.05rem; }
          .ad-comments { padding: 0 1.25rem 4rem; }
          .ad-related { padding: 0.5rem 1.25rem 3.5rem; }
          .ad-related__grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 600px) {
  .ad-hero__inner {
    text-align: left; /* Override center alignment on mobile */
  }
  
  .ad-hero__meta {
    justify-content: flex-start; /* Left align meta items */
  }
  
  .ad-hero__title {
    text-align: left;
  }
}
        
      `}</style>

      <div className="ad-progress-track">
        <div className="ad-progress-bar" style={{ width: `${progress}%` }} />
      </div>

      <article>
        <div className="ad-hero">
          <div className="ad-back">
            <Link to="/blog"><IconArrowLeft /> Back to the Journal</Link>
          </div>

          <div ref={heroRef} className={`ad-hero__inner${heroVisible ? " in" : ""}`}>
            {article.category && <span className="ad-hero__tag">{article.category}</span>}
            <h1 className="ad-hero__title">{article.title}</h1>
            <div className="ad-hero__meta">
              <div className="ad-hero__author">
                <span className="ad-hero__avatar">{initials(getAuthorName(article))}</span>
                <span className="ad-hero__author-name">{getAuthorName(article)}</span>
              </div>
              <span className="ad-hero__dot" />
              <span>{formatDate(article.publishedAt || article.createdAt)}</span>
              <span className="ad-hero__dot" />
              <span className="ad-hero__stat"><IconClock /> {readTime(article.content)} min read</span>
              <span className="ad-hero__dot" />
              <span className="ad-hero__stat"><IconEye /> {article.viewCount || 0} views</span>
            </div>
          </div>

          <div className="ad-hero__media">
            <ArticleMedia article={article} getArticleImage={getArticleImage} />
          </div>
        </div>

        <div className="ad-body">
          <div
            className="article-rich-content article-rich-content--dropcap"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(article.content || '') }}
          />

          {article.tags && article.tags.length > 0 && (
            <div className="ad-tags">
              {article.tags.map((tag) => <span key={tag} className="ad-tag">#{tag}</span>)}
            </div>
          )}

          <div className="ad-share">
            <span className="ad-share__label">Share</span>
            <a
              className="ad-share__btn"
              href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(article.title)}`}
              target="_blank" rel="noopener noreferrer" aria-label="Share on Twitter"
            ><IconTwitter /></a>
            <a
              className="ad-share__btn"
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`}
              target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn"
            ><IconLinkedIn /></a>
            <button className="ad-share__btn" onClick={handleCopyLink} aria-label="Copy link">
              <IconLink />
              {copied && <span className="ad-share__copied">Link copied</span>}
            </button>
          </div>
        </div>

        {related.length > 0 && (
          <div className="ad-related">
            <h3 className="ad-related__heading">More on {article.category}</h3>
            <div className="ad-related__grid">
              {related.map((r) => (
                <RelatedCard
                  key={r.id}
                  article={r}
                  getArticleImage={getArticleImage}
                  getAuthorName={getAuthorName}
                  formatDate={formatDate}
                />
              ))}
            </div>
          </div>
        )}

        <div className="ad-comments">
          <h3 className="ad-comments__heading">{comments.length} Comment{comments.length !== 1 ? "s" : ""}</h3>
          <p className="ad-comments__sub">Join the discussion — we'd love to hear your thoughts.</p>

          <form className="ad-form" onSubmit={handlePostComment}>
            <div className="ad-form__row">
              <label htmlFor="comment-name">Name</label>
              <input
                id="comment-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                required
              />
            </div>
            <div className="ad-form__row">
              <label htmlFor="comment-text">Comment</label>
              <textarea
                id="comment-text"
                rows={4}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Share your thoughts on this article…"
                required
              />
            </div>
            <button type="submit" className="ad-form__submit" disabled={posting}>
              {posting ? "Posting…" : "Post Comment"}
            </button>
          </form>

          {comments.length === 0 ? (
            <div className="ad-no-comments">Be the first to comment on this article.</div>
          ) : (
            <div className="ad-comment-list">
              {comments.map((c) => <CommentItem key={c.id} comment={c} />)}
            </div>
          )}
        </div>
      </article>
    </>
  );
}