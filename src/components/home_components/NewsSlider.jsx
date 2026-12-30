/**
 * Earthwide Translations Ltd – Simple News Carousel (Homepage)
 * src/components/home_components/NewsSlider.jsx
 *
 * Shows cards from announcements + articles in a horizontal carousel.
 */
import { useEffect, useState, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAnnouncements } from "../../context/AnnouncementContext";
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

// Strips HTML tags for safe plain‑text excerpts
function excerptOf(text = "", max = 120) {
  if (!text) return "Read more…";
  const plain = text.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return plain.length > max ? plain.slice(0, max).trim() + "…" : plain || "Read more…";
}

function formatShortDate(d) {
  if (!d) return "Recent";
  return new Date(d).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// Counts words after stripping HTML
function readMinutes(content = "") {
  const plain = content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const words = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function initials(name = "") {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase())
      .join("") || "EW"
  );
}

/* ─── Icons ──────────────────────────────────────────────── */
const IconClock = () => (
  <svg viewBox="0 0 20 20" fill="none" className="w-3 h-3" aria-hidden="true">
    <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.4" />
    <path d="M10 5.5V10l3 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const IconEye = () => (
  <svg viewBox="0 0 20 20" fill="none" className="w-3.5 h-3.5" aria-hidden="true">
    <path d="M1 10s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);
const IconChevron = ({ dir = "left" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
    <path d={dir === "left" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6"} />
  </svg>
);

/* ─── Priority Badge ──────────────────────────────────────── */
function PriorityBadge({ priority }) {
  const meta = {
    low: { label: "Low", className: "bg-slate-100 text-slate-500" },
    medium: { label: "Medium", className: "bg-teal-50 text-teal-700 border border-teal-200" },
    high: { label: "High", className: "bg-teal-100 text-teal-800 border border-teal-300" },
    urgent: { label: "Urgent", className: "bg-slate-900 text-white" },
  };
  const m = meta[priority] || meta.medium;
  return (
    <span className={`inline-flex items-center gap-1.5 text-[0.6rem] font-display font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full ${m.className}`}>
      {priority === "urgent" && <span className="w-1.5 h-1.5 rounded-full bg-mint-400 animate-pulse" />}
      {m.label}
    </span>
  );
}

/* ─── Card component ──────────────────────────────────────── */
function NewsCard({ item, type }) {
  const to = type === "announcement" ? `/announcements/${item.id}` : `/blog/${item.slug || item.id}`;
  const isAnnouncement = type === "announcement";
  // Use the resolved image URL we stored during combine
  const imageUrl = item._imageUrl || null;
  const title = item.title || "Untitled";
  const content = item.content || "";
  const publishedAt = item.publishedAt || item.createdAt;
  const viewCount = item.viewCount || 0;

  return (
    <Link
      to={to}
      className="group flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-xl hover:border-teal-300/40 transition-all duration-300 hover:-translate-y-1"
      style={{ textDecoration: "none", color: "inherit" }}
    >
      <div className="relative overflow-hidden aspect-[16/10] bg-slate-100">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          // Gradient placeholder with globe icon
          <div className="w-full h-full flex items-center justify-center" style={{ background: gradientFor(item.id + title) }}>
            <svg viewBox="0 0 64 64" fill="none" className="w-1/3 opacity-90">
              <circle cx="32" cy="32" r="21" stroke="white" strokeWidth="1.6" opacity=".85" />
              <path d="M11 32h42M32 11c8 6 8 38 0 42M32 11c-8 6-8 38 0 42" stroke="white" strokeWidth="1.3" opacity=".7" />
            </svg>
          </div>
        )}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="bg-white/90 backdrop-blur-sm text-slate-800 text-[0.6rem] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full shadow-sm">
            {isAnnouncement ? "📢" : "📰"}
          </span>
          {isAnnouncement && item.isPinned && (
            <span className="bg-slate-900/90 backdrop-blur-sm text-white text-[0.6rem] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full">
              📌
            </span>
          )}
        </div>
        {isAnnouncement && item.priority && (
          <div className="absolute top-3 right-3">
            <PriorityBadge priority={item.priority} />
          </div>
        )}
      </div>

      <div className="flex-1 p-4 sm:p-5 flex flex-col">
        <div className="flex items-center gap-1.5 text-[0.7rem] font-semibold text-slate-400 mb-2.5">
          <span>{formatShortDate(publishedAt)}</span>
          <span className="w-1 h-1 rounded-full bg-slate-300" />
          <span className="flex items-center gap-1">
            <IconClock /> {readMinutes(content)} min read
          </span>
        </div>
        <h3 className="font-display font-extrabold text-base sm:text-lg leading-snug tracking-tight text-slate-900 mb-1.5 line-clamp-2 group-hover:text-teal-600 transition-colors">
          {title}
        </h3>
        <p className="font-body text-sm text-slate-500 leading-relaxed flex-1 mb-4 line-clamp-3">
          {excerptOf(content, 120)}
        </p>
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-teal-50 border border-teal-200 text-teal-700 font-display font-extrabold text-[0.6rem] flex items-center justify-center">
              {initials(item.author?.name || "Admin")}
            </span>
            <span className="font-body text-xs font-bold text-slate-600 truncate max-w-[90px]">
              {item.author?.name || "Admin"}
            </span>
          </div>
          <span className="flex items-center gap-1 text-xs font-semibold text-slate-400">
            <IconEye /> {viewCount}
          </span>
        </div>
      </div>
    </Link>
  );
}

/* ─── Main Carousel ────────────────────────────────────────── */
export default function NewsSlider() {
  const {
    announcements,
    loading: loadingAnn,
    error: errorAnn,
    fetchAnnouncements,
  } = useAnnouncements();

  const {
    articles,
    loading: loadingArt,
    error: errorArt,
    fetchArticles,
    getArticleImage,   // ← import the image resolver
  } = useArticles();

  const [items, setItems] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef(null);

  // Fetch data
  useEffect(() => {
    fetchAnnouncements({
      page: 1,
      limit: 10,
      status: "published",
      sortBy: "publishedAt",
      sortOrder: "DESC",
    });
    fetchArticles({
      page: 1,
      limit: 10,
      published: true,
      sortBy: "publishedAt",
      sortOrder: "DESC",
    });
  }, [fetchAnnouncements, fetchArticles]);

  // Combine and sort – resolve images now
  useEffect(() => {
    const annItems = (announcements || []).map((a) => ({
      ...a,
      _type: "announcement",
      _imageUrl: a.imageUrl || null,
    }));
    const artItems = (articles || []).map((a) => ({
      ...a,
      _type: "article",
      _imageUrl: getArticleImage(a) || null, // use the same logic as the article detail page
    }));
    const combined = [...annItems, ...artItems];
    combined.sort((a, b) => {
      const dateA = new Date(a.publishedAt || a.createdAt);
      const dateB = new Date(b.publishedAt || b.createdAt);
      return dateB - dateA;
    });
    setItems(combined.slice(0, 12));
  }, [announcements, articles, getArticleImage]);

  // Autoplay
  const slides = items.length;
  const cardsPerSlide = 3; // desktop
  const totalSlides = Math.ceil(slides / cardsPerSlide);

  const goTo = useCallback((index) => {
    setCurrentIndex(((index % totalSlides) + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goNext = useCallback(() => {
    goTo(currentIndex + 1);
  }, [currentIndex, goTo]);

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (slides === 0 || totalSlides <= 1) return;
    timerRef.current = setInterval(() => {
      if (!isPaused) goNext();
    }, 6000);
    return () => clearInterval(timerRef.current);
  }, [goNext, isPaused, slides, totalSlides]);

  // Loading / empty states
  if (loadingAnn || loadingArt) return null;
  if (errorAnn || errorArt) return null;
  if (items.length === 0) return null;

  const getVisibleItems = () => {
    const start = currentIndex * cardsPerSlide;
    return items.slice(start, start + cardsPerSlide);
  };

  return (
    <section className="relative bg-slate-50 border-t border-slate-200 py-16 md:py-20 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-teal-600">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
              Stay informed
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 tracking-tight mt-1">
              Latest News
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/announcements"
              className="text-sm font-bold text-teal-600 hover:text-teal-700 transition"
            >
              Announcements →
            </Link>
            <span className="text-slate-300">|</span>
            <Link
              to="/blog"
              className="text-sm font-bold text-teal-600 hover:text-teal-700 transition"
            >
              Articles →
            </Link>
          </div>
        </div>

        {/* Carousel */}
        <div
          className="relative"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 transition-opacity duration-300">
            {getVisibleItems().map((item) => (
              <NewsCard key={item.id + item._type} item={item} type={item._type} />
            ))}
          </div>

          {/* Navigation */}
          {totalSlides > 1 && (
            <>
              <button
                className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white border border-slate-200 shadow-md hover:bg-slate-50 text-slate-700 flex items-center justify-center transition"
                onClick={() => goTo(currentIndex - 1)}
                aria-label="Previous"
              >
                <IconChevron dir="left" />
              </button>
              <button
                className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white border border-slate-200 shadow-md hover:bg-slate-50 text-slate-700 flex items-center justify-center transition"
                onClick={() => goTo(currentIndex + 1)}
                aria-label="Next"
              >
                <IconChevron dir="right" />
              </button>

              <div className="flex justify-center gap-2 mt-8">
                {Array.from({ length: totalSlides }).map((_, idx) => (
                  <button
                    key={idx}
                    className="group py-2"
                    onClick={() => goTo(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                  >
                    <span
                      className={`block h-[3px] rounded-full transition-all duration-300 ${
                        idx === currentIndex ? "w-8 bg-teal-500" : "w-4 bg-slate-300 group-hover:bg-slate-400"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}