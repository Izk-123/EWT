import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAnnouncements } from '../../context/AnnouncementContext';
import DOMPurify from 'dompurify'; // <-- ADD

/* ─────────────────────────────────────────
   Scroll reveal
───────────────────────────────────────── */
function useScrollReveal(deps = []) {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    document.querySelectorAll('.reveal-card').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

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
function excerptOf(html = '', max = 140) {
  // Strip HTML tags for plain-text excerpt
  const plain = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return plain.length > max ? plain.slice(0, max).trim() + '…' : plain;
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
function formatShortDate(d) {
  return new Date(d).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
function readMinutes(content = '') {
  return Math.max(1, Math.ceil((content.split(/\s+/).length || 0) / 200));
}

/* ─────────────────────────────────────────
   Icons
───────────────────────────────────────── */
const IconSearch = () => (
  <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4">
    <circle cx="9" cy="9" r="6.5" stroke="currentColor" strokeWidth="1.6" />
    <path d="M18 18l-4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);
const IconEye = () => (
  <svg viewBox="0 0 20 20" fill="none" className="w-3.5 h-3.5">
    <path d="M1 10s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);
const IconClock = () => (
  <svg viewBox="0 0 20 20" fill="none" className="w-3 h-3">
    <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.4" />
    <path d="M10 5.5V10l3 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const IconChevron = ({ dir = 'left' }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d={dir === 'left' ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6'} />
  </svg>
);

/* Globe + meridian mark — the page's recurring signature */
const GlobeMark = ({ className = '', opacity = 1 }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} style={{ opacity }}>
    <circle cx="32" cy="32" r="21" stroke="currentColor" strokeWidth="1.3" />
    <ellipse cx="32" cy="32" rx="9" ry="21" stroke="currentColor" strokeWidth="1" />
    <ellipse cx="32" cy="32" rx="21" ry="9" stroke="currentColor" strokeWidth="1" />
    <path d="M11 32h42" stroke="currentColor" strokeWidth="1" />
  </svg>
);

/* Thin curved meridian rule used under section headings */
const MeridianRule = ({ width = 96, className = '' }) => (
  <svg width={width} height="10" viewBox={`0 0 ${width} 10`} fill="none" className={className}>
    <path d={`M0 8 Q ${width / 2} -4 ${width} 8`} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/* ─────────────────────────────────────────
   Priority badge — severity told through fill weight, not new hues
───────────────────────────────────────── */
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
   Hero slider
───────────────────────────────────────── */
function HeroSlider({ announcements }) {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef(null);
  const total = announcements.length;

  const goTo = useCallback(
    (index) => setCurrent(((index % total) + total) % total),
    [total]
  );
  const goNext = useCallback(() => setCurrent((prev) => (prev + 1) % total), [total]);

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      if (!isPaused) goNext();
    }, 5500);
    return () => clearInterval(timerRef.current);
  }, [goNext, isPaused]);

  if (total === 0) return null;
  const slide = announcements[current];

  return (
    <div
      className="relative w-full h-[440px] sm:h-[520px] md:h-[600px] overflow-hidden rounded-2xl shadow-xl ring-1 ring-white/10"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {announcements.map((s, idx) => (
        <div
          key={s.id}
          className="absolute inset-0 transition-opacity duration-700 ease-in-out"
          style={{ opacity: idx === current ? 1 : 0, pointerEvents: idx === current ? 'auto' : 'none' }}
        >
          {s.imageUrl ? (
            <img
              src={s.imageUrl}
              alt={s.title}
              className="w-full h-full object-cover"
              onError={(e) => (e.target.style.display = 'none')}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center" style={{ background: gradientFor(s.id + s.title) }}>
              <GlobeMark className="w-28 h-28 text-white" opacity={0.5} />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/25 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/40 via-transparent to-transparent" />

          <div className="absolute inset-0 flex items-end p-8 sm:p-12 md:p-14">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3 mb-4">
                <PriorityBadge priority={s.priority} />
                <span className="text-xs font-semibold text-white/60 tracking-wide">
                  {formatShortDate(s.publishedAt || s.createdAt)}
                </span>
              </div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl md:text-4xl leading-tight tracking-tight text-white mb-3">
                {s.title}
              </h2>
              <p className="text-sm sm:text-base text-white/75 max-w-xl leading-relaxed line-clamp-2 mb-5">
                {excerptOf(s.content, 130)}
              </p>
              <span className="inline-flex items-center gap-2 text-xs font-display font-bold uppercase tracking-widest text-mint-400">
                Read announcement
                <IconChevron dir="right" />
              </span>
            </div>
          </div>
        </div>
      ))}

      {/* Progress ticks — meridian motif, not dots */}
      <div className="absolute bottom-6 left-8 sm:left-12 md:left-14 flex gap-2 z-10">
        {announcements.map((_, idx) => (
          <button
            key={idx}
            className="group py-2"
            onClick={() => goTo(idx)}
            aria-label={`Go to slide ${idx + 1}`}
          >
            <span
              className={`block h-[3px] rounded-full transition-all duration-500 ${
                idx === current ? 'w-9 bg-mint-400' : 'w-4 bg-white/35 group-hover:bg-white/60'
              }`}
            />
          </button>
        ))}
      </div>

      {total > 1 && (
        <>
          <button
            className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white flex items-center justify-center transition"
            onClick={() => goTo(current - 1)}
            aria-label="Previous"
          >
            <IconChevron dir="left" />
          </button>
          <button
            className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white flex items-center justify-center transition"
            onClick={() => goTo(current + 1)}
            aria-label="Next"
          >
            <IconChevron dir="right" />
          </button>
        </>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────
   Announcement card
───────────────────────────────────────── */
function AnnouncementCard({ announcement, index }) {
  const navigate = useNavigate();
  const to = `/announcements/${announcement.id}`;

  return (
    <article
      className="reveal-card group bg-white border border-slate-200 rounded-xl overflow-hidden cursor-pointer flex flex-col
                 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:border-teal-300"
      style={{ transitionDelay: `${Math.min(index, 8) * 60}ms` }}
      onClick={() => navigate(to)}
      role="link"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' ? navigate(to) : null)}
    >
      {/* Hairline sweep — signature accent, appears on hover */}
      <div className="h-[3px] w-0 bg-teal-500 transition-all duration-500 group-hover:w-full" />

      <div className="relative overflow-hidden aspect-[16/10] bg-slate-100">
        {announcement.imageUrl ? (
          <img
            src={announcement.imageUrl}
            alt={announcement.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => (e.target.style.display = 'none')}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center" style={{ background: gradientFor(announcement.id + announcement.title) }}>
            <GlobeMark className="w-16 h-16 text-white" opacity={0.55} />
          </div>
        )}
        {announcement.isPinned && (
          <span className="absolute top-3 left-3 flex items-center gap-1 bg-slate-900/90 backdrop-blur-sm text-white text-[0.6rem] font-display font-extrabold tracking-widest uppercase px-2.5 py-1.5 rounded-full">
            <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 fill-mint-400"><circle cx="6" cy="6" r="6" /></svg>
            Pinned
          </span>
        )}
        <div className="absolute top-3 right-3">
          <PriorityBadge priority={announcement.priority} />
        </div>
      </div>

      <div className="flex-1 p-5 sm:p-6 flex flex-col">
        <div className="flex items-center gap-2 text-[0.7rem] font-semibold text-slate-400 mb-3">
          <span>{formatShortDate(announcement.publishedAt || announcement.createdAt)}</span>
          <span className="w-1 h-1 rounded-full bg-slate-300" />
          <span className="flex items-center gap-1">
            <IconClock /> {readMinutes(announcement.content)} min read
          </span>
        </div>

        <h3 className="font-display font-extrabold text-lg leading-snug tracking-tight text-slate-900 mb-2 transition-colors group-hover:text-teal-600">
          {announcement.title}
        </h3>

        <p className="font-body text-sm text-slate-500 leading-relaxed flex-1 mb-5 line-clamp-3">
          {excerptOf(announcement.content, 140)}
        </p>

        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full bg-teal-50 border border-teal-200 text-teal-700 font-display font-extrabold text-[0.6rem] flex items-center justify-center">
              {initials(announcement.author?.name || 'Admin')}
            </span>
            <span className="font-body text-xs font-bold text-slate-600">
              {announcement.author?.name || 'Admin'}
            </span>
          </div>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
            <IconEye /> {announcement.viewCount || 0}
          </span>
        </div>
      </div>
    </article>
  );
}

/* ─────────────────────────────────────────
   Skeleton loading state
───────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
      <div className="aspect-[16/10] bg-gradient-to-r from-slate-100 via-slate-50 to-slate-100 bg-[length:200%_100%] animate-shimmer" />
      <div className="p-5 sm:p-6 space-y-3">
        <div className="h-2.5 w-2/5 rounded-full bg-slate-100" />
        <div className="h-4 w-11/12 rounded-full bg-slate-100" />
        <div className="h-4 w-10/12 rounded-full bg-slate-100" />
        <div className="h-3 w-3/5 rounded-full bg-slate-100" />
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   Empty / error states
───────────────────────────────────────── */
function StateNotice({ title, body }) {
  return (
    <div className="text-center py-20 px-6">
      <GlobeMark className="w-14 h-14 mx-auto mb-5 text-teal-300" />
      <h3 className="font-display font-extrabold text-xl text-slate-900 mb-1.5">{title}</h3>
      <p className="font-body text-slate-500 max-w-sm mx-auto">{body}</p>
    </div>
  );
}

/* ─────────────────────────────────────────
   Main page
───────────────────────────────────────── */
export default function AnnouncementsPage() {
  const {
    announcements,
    loading,
    error,
    totalPages,
    currentPage,
    fetchAnnouncements,
  } = useAnnouncements();

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchAnnouncements({
      page,
      limit: 9,
      search: search || undefined,
      status: 'published',
      sortBy: 'publishedAt',
      sortOrder: 'DESC',
    });
  }, [page, search, fetchAnnouncements]);

  useScrollReveal([loading, announcements.length]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const sliderItems = announcements.slice(0, 5);

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-teal-900 to-slate-900">
        <GlobeMark className="pointer-events-none absolute -right-24 -top-24 w-[420px] h-[420px] text-teal-500" opacity={0.14} />
        <GlobeMark className="pointer-events-none absolute -left-32 bottom-0 w-[320px] h-[320px] text-mint-400" opacity={0.08} />

        <div className="relative max-w-6xl mx-auto px-6 pt-16 pb-10 md:pt-20 md:pb-14">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-mint-400" />
              <span className="font-display text-xs font-extrabold uppercase tracking-widest text-teal-300">
                Earthwide Translations
              </span>
            </div>
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-white tracking-tight mb-4">
              Announcements
            </h1>
            <MeridianRule className="text-teal-500 mx-auto mb-5" />
            <p className="font-body text-white/60 max-w-lg mx-auto leading-relaxed">
              News, service updates, and notices from our global team — in one place.
            </p>
          </div>

          <form onSubmit={handleSearchSubmit} className="relative max-w-md mx-auto mb-10">
            <input
              type="text"
              className="w-full h-12 bg-white/[0.07] border border-white/15 rounded-full pl-5 pr-14 font-body text-sm text-white
                         placeholder:text-white/35 outline-none transition-all duration-200
                         focus:border-teal-400 focus:bg-white/[0.1] focus:ring-4 focus:ring-teal-500/15"
              placeholder="Search announcements…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search announcements"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 w-9 h-9 bg-teal-500 hover:bg-teal-600 rounded-full flex items-center justify-center text-white transition-colors"
              aria-label="Search"
            >
              <IconSearch />
            </button>
          </form>

          {!loading && sliderItems.length > 0 && <HeroSlider announcements={sliderItems} />}
          {!loading && sliderItems.length === 0 && (
            <div className="text-center text-white/50 py-16 font-body">
              No announcements available at the moment.
            </div>
          )}
          {loading && (
            <div className="w-full h-[440px] sm:h-[520px] md:h-[600px] rounded-2xl bg-white/5 border border-white/10 animate-pulse" />
          )}
        </div>
      </section>

      {/* ── Grid ── */}
      <section className="max-w-6xl mx-auto px-6 py-16 md:py-20">
        {!loading && announcements.length > 0 && (
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="font-display text-xs font-extrabold uppercase tracking-widest text-teal-600">
                Latest updates
              </span>
              <h2 className="font-display font-extrabold text-2xl text-slate-900 tracking-tight mt-1">
                All announcements
              </h2>
            </div>
            <MeridianRule width={72} className="hidden sm:block text-slate-200 mb-1.5" />
          </div>
        )}

        {loading && announcements.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : error ? (
          <StateNotice title="Something went wrong" body={error} />
        ) : announcements.length === 0 ? (
          <StateNotice
            title="No announcements found"
            body="Try adjusting your search, or check back shortly for the latest updates."
          />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {announcements.map((announcement, i) => (
                <AnnouncementCard key={announcement.id} announcement={announcement} index={i} />
              ))}
            </div>

            {totalPages > 1 && (
              <nav className="flex items-center justify-center gap-2 mt-14" aria-label="Pagination">
                <button
                  className="min-w-[40px] h-10 px-3 rounded-full border border-slate-200 bg-white font-display font-bold text-sm text-slate-600
                             transition-colors hover:border-teal-400 hover:text-teal-600 disabled:opacity-40 disabled:cursor-not-allowed"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous page"
                >
                  <IconChevron dir="left" />
                </button>

                {Array.from({ length: totalPages }).map((_, i) => (
                  <button
                    key={i}
                    className={`min-w-[40px] h-10 px-3 rounded-full border font-display font-bold text-sm transition-colors ${
                      currentPage === i + 1
                        ? 'bg-teal-500 border-teal-500 text-white shadow-teal'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-teal-400 hover:text-teal-600'
                    }`}
                    onClick={() => setPage(i + 1)}
                    aria-current={currentPage === i + 1 ? 'page' : undefined}
                  >
                    {i + 1}
                  </button>
                ))}

                <button
                  className="min-w-[40px] h-10 px-3 rounded-full border border-slate-200 bg-white font-display font-bold text-sm text-slate-600
                             transition-colors hover:border-teal-400 hover:text-teal-600 disabled:opacity-40 disabled:cursor-not-allowed"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Next page"
                >
                  <IconChevron dir="right" />
                </button>
              </nav>
            )}
          </>
        )}
      </section>

      <style>{`
        .reveal-card {
          opacity: 0;
          transform: translateY(20px);
          transition: opacity 0.5s ease, transform 0.5s ease, box-shadow 0.3s ease, border-color 0.3s ease, translate 0.3s ease;
        }
        .reveal-card.visible {
          opacity: 1;
          transform: translateY(0);
        }
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        .animate-shimmer {
          animation: shimmer 1.6s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .reveal-card, .animate-shimmer, * {
            animation-duration: 0.001ms !important;
            transition-duration: 0.001ms !important;
          }
        }
      `}</style>
    </div>
  );
              }
