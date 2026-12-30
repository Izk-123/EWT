import { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAnnouncements } from '../../context/AnnouncementContext';
import DOMPurify from 'dompurify'; // <-- ADD

/* ─────────────────────────────────────────
   Helpers
───────────────────────────────────────── */
const PLACEHOLDER_GRADIENTS = [
  'linear-gradient(140deg, var(--color-teal-700), var(--color-teal-900))',
  'linear-gradient(140deg, var(--color-teal-400), var(--color-teal-700))',
  'linear-gradient(140deg, var(--color-slate-700), var(--color-slate-900))',
  'linear-gradient(140deg, var(--color-mint-400), var(--color-teal-600))',
  'linear-gradient(140deg, var(--color-teal-300), var(--color-teal-600))',
  'linear-gradient(140deg, var(--color-slate-500), var(--color-teal-800))',
];
function gradientFor(seed = '') {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return PLACEHOLDER_GRADIENTS[h % PLACEHOLDER_GRADIENTS.length];
}
function initials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase())
      .join('') || 'EW'
  );
}
function readMinutes(content = '') {
  return Math.max(1, Math.ceil((content.split(/\s+/).length || 0) / 200));
}

/* ─────────────────────────────────────────
   Icons + signature marks (shared language with the list page)
───────────────────────────────────────── */
const IconClock = () => (
  <svg viewBox="0 0 20 20" fill="none" className="w-3.5 h-3.5">
    <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.4" />
    <path d="M10 5.5V10l3 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const IconEye = () => (
  <svg viewBox="0 0 20 20" fill="none" className="w-3.5 h-3.5">
    <path d="M1 10s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);
const IconArrowLeft = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </svg>
);
const IconLink = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 17H7a5 5 0 0 1 0-10h2M15 7h2a5 5 0 0 1 0 10h-2M8 12h8" />
  </svg>
);
const IconCheck = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6L9 17l-5-5" />
  </svg>
);
const IconTwitter = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.9 3H22l-7.4 8.46L23.3 21h-6.86l-5.37-7.02L4.96 21H1.84l7.92-9.05L1 3h7.04l4.86 6.43L18.9 3zm-1.2 16.17h1.7L7.4 4.74H5.58l12.12 14.43z" />
  </svg>
);
const IconLinkedIn = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.03-1.84-3.03-1.85 0-2.14 1.45-2.14 2.94v5.66H9.37V9h3.41v1.56h.05c.47-.9 1.64-1.85 3.38-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z" />
  </svg>
);
const GlobeMark = ({ className = '', opacity = 1 }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} style={{ opacity }}>
    <circle cx="32" cy="32" r="21" stroke="currentColor" strokeWidth="1.3" />
    <ellipse cx="32" cy="32" rx="9" ry="21" stroke="currentColor" strokeWidth="1" />
    <ellipse cx="32" cy="32" rx="21" ry="9" stroke="currentColor" strokeWidth="1" />
    <path d="M11 32h42" stroke="currentColor" strokeWidth="1" />
  </svg>
);
const MeridianRule = ({ width = 96, className = '' }) => (
  <svg width={width} height="10" viewBox={`0 0 ${width} 10`} fill="none" className={className}>
    <path d={`M0 8 Q ${width / 2} -4 ${width} 8`} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/* Priority badge — same weighted-fill system as the list page */
function PriorityBadge({ priority }) {
  const meta = {
    low: { label: 'Low priority', className: 'bg-slate-100 text-slate-500' },
    medium: { label: 'Medium priority', className: 'bg-teal-50 text-teal-700 border border-teal-200' },
    high: { label: 'High priority', className: 'bg-teal-100 text-teal-800 border border-teal-300' },
    urgent: { label: 'Urgent', className: 'bg-slate-900 text-white' },
  };
  const m = meta[priority] || meta.medium;
  return (
    <span className={`inline-flex items-center gap-1.5 text-[0.62rem] font-display font-extrabold uppercase tracking-widest px-3 py-1.5 rounded-full ${m.className}`}>
      {priority === 'urgent' && <span className="w-1.5 h-1.5 rounded-full bg-mint-400 animate-pulse" />}
      {m.label}
    </span>
  );
}

/* ─────────────────────────────────────────
   Loading state
───────────────────────────────────────── */
function LoadingState() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6">
      <div className="text-center">
        <div className="relative w-14 h-14 mx-auto mb-5">
          <div className="absolute inset-0 rounded-full border-2 border-teal-100" />
          <div className="absolute inset-0 rounded-full border-2 border-teal-500 border-t-transparent animate-spin" />
        </div>
        <p className="font-body text-sm font-semibold text-slate-400 tracking-wide">Loading announcement…</p>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   Error / not-found state
───────────────────────────────────────── */
function NotFoundState({ error }) {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6">
      <div className="text-center max-w-sm">
        <GlobeMark className="w-14 h-14 mx-auto mb-5 text-teal-300" />
        <h2 className="font-display font-extrabold text-xl text-slate-900 mb-2">Announcement not found</h2>
        <p className="font-body text-slate-500 mb-7 leading-relaxed">
          {error || 'The announcement you’re looking for doesn’t exist, or may have been removed.'}
        </p>
        <Link to="/announcements" className="ets-btn-primary">
          Back to announcements
        </Link>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   Main page
───────────────────────────────────────── */
export default function AnnouncementDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getAnnouncement, incrementView, formatDate } = useAnnouncements();

  const [announcement, setAnnouncement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const copyTimeout = useRef(null);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      clearTimeout(copyTimeout.current);
      copyTimeout.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable — fail silently
    }
  };

  useEffect(() => () => clearTimeout(copyTimeout.current), []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      const result = await getAnnouncement(id);
      if (cancelled) return;
      if (result.success) {
        setAnnouncement(result.data);
        incrementView(id);
      } else {
        setError(result.error);
      }
      setLoading(false);
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [id, getAnnouncement, incrementView]);

  if (loading) return <LoadingState />;
  if (error || !announcement) return <NotFoundState error={error} />;

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* ── Hero header ── */}
      <div className="relative h-72 sm:h-96 md:h-[26rem] overflow-hidden bg-slate-900">
        {announcement.imageUrl ? (
          <img
            src={announcement.imageUrl}
            alt={announcement.title}
            className="w-full h-full object-cover"
            onError={(e) => (e.target.style.display = 'none')}
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center"
            style={{ background: gradientFor(announcement.id + announcement.title) }}
          >
            <GlobeMark className="w-24 h-24 text-white" opacity={0.45} />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/95 via-slate-900/45 to-slate-900/10" />

        {/* Breadcrumb */}
        <div className="absolute top-0 left-0 right-0 pt-6 px-6">
          <div className="max-w-3xl mx-auto">
            <Link
              to="/announcements"
              className="inline-flex items-center gap-2 text-xs font-display font-bold uppercase tracking-widest text-white/70 hover:text-white transition-colors"
            >
              <IconArrowLeft />
              Announcements
            </Link>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10">
          <div className="max-w-4xl mx-auto">
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl md:text-4xl leading-tight tracking-tight text-white max-w-3xl">
              {announcement.title}
            </h1>
          </div>
        </div>
      </div>

      {/* ── Content — full-width editorial layout ── */}
      <section className="w-full bg-white border-b border-slate-200">
        <div className="w-full px-6 sm:px-10 lg:px-16 py-12 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_296px] gap-x-16 gap-y-12 max-w-[1400px] mx-auto">

            {/* Main article column */}
            <article className="min-w-0">
              {/* Header row: badges + meta */}
              <div className="flex flex-wrap items-center gap-3 mb-8 pb-8 border-b border-slate-100">
                <PriorityBadge priority={announcement.priority} />
                {announcement.isPinned && (
                  <span className="inline-flex items-center gap-1.5 bg-slate-900 text-white text-[0.62rem] font-display font-extrabold uppercase tracking-widest px-3 py-1.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-mint-400" />
                    Pinned
                  </span>
                )}
                <span className="text-xs font-semibold text-slate-400 tracking-wide">
                  {formatDate(announcement.publishedAt || announcement.createdAt)}
                </span>
                <span className="w-1 h-1 rounded-full bg-slate-300" />
                <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                  <IconClock /> {readMinutes(announcement.content)} min read
                </span>
              </div>

              {/* ── RICH HTML CONTENT ── */}
              <div
                className="ets-article max-w-[68ch]"
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(announcement.content) }}
              />

              {/* Tags */}
              {announcement.tags?.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 mt-10 pt-8 border-t border-slate-100">
                  <span className="text-xs font-display font-bold uppercase tracking-widest text-slate-400 mr-1">
                    Topics
                  </span>
                  {announcement.tags.map((tag) => (
                    <span
                      key={tag}
                      className="bg-slate-50 border border-slate-200 text-slate-500 text-xs font-semibold px-3 py-1.5 rounded-full hover:border-teal-300 hover:text-teal-600 hover:bg-teal-50 transition-colors"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Share */}
              <div className="flex items-center gap-3 mt-10 pt-8 border-t border-slate-100">
                <span className="text-xs font-display font-extrabold uppercase tracking-widest text-slate-400 mr-1">
                  Share
                </span>
                <a
                  className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:border-teal-400 hover:text-teal-600 hover:-translate-y-0.5 transition-all"
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}&text=${encodeURIComponent(announcement.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on Twitter"
                >
                  <IconTwitter />
                </a>
                <a
                  className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:border-teal-400 hover:text-teal-600 hover:-translate-y-0.5 transition-all"
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on LinkedIn"
                >
                  <IconLinkedIn />
                </a>
                <button
                  className="relative w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:border-teal-400 hover:text-teal-600 hover:-translate-y-0.5 transition-all"
                  onClick={handleCopyLink}
                  aria-label="Copy link"
                >
                  {copied ? <IconCheck /> : <IconLink />}
                  {copied && (
                    <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-900 text-white text-[0.65rem] font-semibold px-2 py-1 rounded">
                      Link copied
                    </span>
                  )}
                </button>
              </div>

              {/* Back link */}
              <div className="mt-8 pt-8 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => navigate(-1)}
                  className="group inline-flex items-center gap-2 font-display font-bold text-sm text-teal-600 hover:text-teal-700 transition-colors"
                >
                  <span className="transition-transform group-hover:-translate-x-0.5">
                    <IconArrowLeft />
                  </span>
                  Back to announcements
                </button>
                <MeridianRule width={64} className="hidden sm:block text-slate-200" />
              </div>
            </article>

            {/* Sidebar */}
            <aside className="lg:sticky lg:top-8 self-start space-y-6">
              {/* Author card */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                <span className="text-[0.65rem] font-display font-extrabold uppercase tracking-widest text-slate-400 block mb-4">
                  Published by
                </span>
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-full bg-teal-500 text-white font-display font-extrabold text-sm flex items-center justify-center shadow-teal shrink-0">
                    {initials(announcement.author?.name || 'Admin')}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display font-bold text-sm text-slate-900 truncate">
                      {announcement.author?.name || 'Admin'}
                    </p>
                    <p className="font-body text-xs text-slate-500">Earthwide Translations</p>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="border border-slate-200 rounded-xl p-5 divide-y divide-slate-100">
                <div className="flex items-center justify-between py-2.5 first:pt-0">
                  <span className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <IconEye /> Views
                  </span>
                  <span className="font-display font-extrabold text-sm text-slate-900">
                    {announcement.viewCount || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <IconClock /> Read time
                  </span>
                  <span className="font-display font-extrabold text-sm text-slate-900">
                    {readMinutes(announcement.content)} min
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5 last:pb-0">
                  <span className="text-xs font-semibold text-slate-500">Published</span>
                  <span className="font-display font-extrabold text-sm text-slate-900">
                    {formatDate(announcement.publishedAt || announcement.createdAt)}
                  </span>
                </div>
              </div>

              {/* Brand CTA */}
              <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-slate-900 via-teal-900 to-slate-900 p-5">
                <GlobeMark className="pointer-events-none absolute -right-6 -bottom-6 w-24 h-24 text-teal-400" opacity={0.18} />
                <p className="relative font-display font-extrabold text-sm text-white mb-1.5">
                  Need something translated?
                </p>
                <p className="relative font-body text-xs text-white/60 leading-relaxed mb-4">
                  Our team works across 40+ languages, on deadline, every time.
                </p>
                <Link
                  to="/contact"
                  className="relative inline-flex items-center justify-center w-full h-9 bg-teal-500 hover:bg-teal-600 rounded-full text-white font-display font-bold text-xs tracking-wide transition-colors"
                >
                  Get a quote
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <style>{`
        .ets-article {
          font-family: var(--font-family-body);
          font-size: 1.09rem;
          line-height: 1.85;
          color: var(--color-slate-700);
        }
        .ets-article p {
          margin: 0 0 1.5rem 0;
        }
        .ets-article p:last-child {
          margin-bottom: 0;
        }
        .ets-article h2 {
          font-family: var(--font-family-heading);
          font-weight: var(--font-weight-extrabold);
          font-size: 1.6rem;
          margin-top: 2.5rem;
          margin-bottom: 0.75rem;
          color: var(--color-slate-900);
        }
        .ets-article ul,
        .ets-article ol {
          margin: 0 0 1.5rem 1.5rem;
        }
        .ets-article li {
          margin-bottom: 0.25rem;
        }
        .ets-article a {
          color: var(--color-teal-600);
          text-decoration: underline;
          text-decoration-thickness: 1.5px;
          text-underline-offset: 2px;
        }
        .ets-article a:hover {
          color: var(--color-teal-700);
        }
        .ets-article blockquote {
          border-left: 4px solid var(--color-teal-400);
          padding: 0.5rem 0 0.5rem 1.5rem;
          margin: 0 0 1.5rem 0;
          font-style: italic;
          color: var(--color-slate-600);
          background: var(--color-slate-50);
          border-radius: 0 6px 6px 0;
        }
        .ets-article img {
          max-width: 100%;
          height: auto;
          border-radius: 12px;
          margin: 1.5rem 0;
        }
        .ets-article .dropcap:first-of-type::first-letter {
          font-family: var(--font-family-heading);
          font-weight: var(--font-weight-extrabold);
          font-size: 3.4rem;
          line-height: 0.8;
          float: left;
          padding-right: 0.55rem;
          padding-top: 0.35rem;
          color: var(--color-teal-600);
        }
        @media (max-width: 640px) {
          .ets-article {
            font-size: 1rem;
          }
          .ets-article h2 {
            font-size: 1.3rem;
          }
        }
      `}</style>
    </div>
  );
}