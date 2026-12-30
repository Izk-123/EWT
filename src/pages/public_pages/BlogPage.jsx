import { useEffect, useRef, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useArticles } from "../../context/ArticleContext";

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
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("") || "EW";
}
function excerptOf(article) {
  if (article.excerpt) return article.excerpt;
  const plain = (article.content || "").replace(/\s+/g, " ").trim();
  return plain.length > 160 ? plain.slice(0, 160).trim() + "…" : plain;
}

/* ─── Icons ──────────────────────────────────────────────── */
const IconSearch = () => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="w-4 h-4">
    <circle cx="9" cy="9" r="6.5" stroke="currentColor" strokeWidth="1.6" />
    <path d="M18 18l-4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);
const IconEye = () => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="w-3.5 h-3.5">
    <path d="M1 10s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);
const IconClock = () => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="w-3 h-3">
    <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.4" />
    <path d="M10 5.5V10l3 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const IconArrow = () => (
  <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" className="w-4 h-4">
    <path d="M3.5 9h11M10 4.5l4.5 4.5L10 13.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ─── Article Media ──────────────────────────────────────── */
function ArticleMedia({ article, getArticleImage, tag }) {
  const [broken, setBroken] = useState(false);
  const src = getArticleImage(article);
  const showImage = src && !broken;
  return (
    <div className="relative overflow-hidden aspect-[16/10] bg-slate-200">
      {showImage ? (
        <img
          src={src}
          alt={article.title}
          loading="lazy"
          onError={() => setBroken(true)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div
          className="w-full h-full flex items-center justify-center transition-transform duration-500 group-hover:scale-105"
          style={{ background: gradientFor(article.title || article.id) }}
        >
          <svg viewBox="0 0 64 64" fill="none" className="w-1/3 opacity-90">
            <circle cx="32" cy="32" r="21" stroke="white" strokeWidth="1.6" opacity=".85" />
            <path d="M11 32h42M32 11c8 6 8 38 0 42M32 11c-8 6-8 38 0 42" stroke="white" strokeWidth="1.3" opacity=".7" />
          </svg>
        </div>
      )}
      {tag && (
        <span className="absolute top-3 left-3 bg-teal-500 text-white text-[0.6rem] font-extrabold tracking-[0.1em] uppercase px-2.5 py-1 rounded-sm">
          {tag}
        </span>
      )}
    </div>
  );
}

/* ─── Article Card ───────────────────────────────────────── */
function ArticleCard({ article, index, inView, getArticleImage, getAuthorName, formatDate }) {
  const navigate = useNavigate();
  const to = `/blog/${article.slug || article.id}`;

  return (
    <article
      className="group bg-white border border-slate-200 rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:border-teal-300/40 flex flex-col"
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(22px)",
        transition: `opacity 0.55s ease ${0.05 + index * 0.05}s, transform 0.55s ease ${0.05 + index * 0.05}s`,
      }}
      onClick={() => navigate(to)}
    >
      <ArticleMedia article={article} getArticleImage={getArticleImage} tag={article.category} />

      <div className="flex-1 p-4 sm:p-5 flex flex-col">
        <div className="flex items-center gap-1.5 text-[0.7rem] font-semibold text-slate-400 mb-2.5">
          <span>{formatDate(article.publishedAt || article.createdAt)}</span>
          <span className="w-1 h-1 rounded-full bg-slate-300" />
          <span className="flex items-center"><IconClock /></span>
          <span>{readTime(article.content)} min</span>
        </div>

        <h3 className="font-display font-extrabold text-base sm:text-lg leading-snug tracking-tight text-slate-900 mb-1.5 transition-colors group-hover:text-teal-600">
          {article.title}
        </h3>

        <p className="font-body text-sm text-slate-500 leading-relaxed flex-1 mb-4">
          {excerptOf(article)}
        </p>

        <div className="flex items-center justify-between pt-3 border-t border-slate-200">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-teal-100/60 border border-teal-300/40 text-teal-700 font-display font-extrabold text-[0.6rem] flex items-center justify-center">
              {initials(getAuthorName(article))}
            </span>
            <span className="font-body text-xs font-bold text-slate-600">
              {getAuthorName(article)}
            </span>
          </div>
          <span className="flex items-center gap-1 text-xs font-semibold text-slate-400">
            <IconEye /> {article.viewCount || 0}
          </span>
        </div>
      </div>

      <Link to={to} className="absolute inset-0 z-10" aria-label={`Read ${article.title}`} onClick={(e) => e.stopPropagation()} />
    </article>
  );
}

/* ─── Skeleton ───────────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
      <div className="aspect-[16/10] bg-gradient-to-r from-slate-100 via-slate-50 to-slate-100 animate-pulse" />
      <div className="p-4 sm:p-5 space-y-3">
        <div className="h-2.5 w-2/5 rounded bg-slate-100 animate-pulse" />
        <div className="h-4 w-11/12 rounded bg-slate-100 animate-pulse" />
        <div className="h-4 w-10/12 rounded bg-slate-100 animate-pulse" />
        <div className="h-3 w-3/5 rounded bg-slate-100 animate-pulse" />
      </div>
    </div>
  );
}

/* ─── Translation Ticker ────────────────────────────────── */
const TICKER_LINES = [
  { text: "“Hello, world.”", lang: "EN" },
  { text: "« Bonjour, le monde. »", lang: "FR" },
  { text: "“Hola, mundo.”", lang: "ES" },
  { text: "„Hallo, Welt.“", lang: "DE" },
  { text: "「こんにちは、世界」", lang: "JA" },
  { text: "«Привет, мир.»", lang: "RU" },
  { text: "“Muli Bwanji Nonse.”", lang: "NY" }, // Chichewa
];

function TranslationTicker() {
  return (
    <div className="h-7 overflow-hidden relative mx-auto max-w-[480px]">
      <ul className="list-none m-0 p-0 animate-[ticker_14s_infinite]">
        {TICKER_LINES.map((line) => (
          <li key={line.lang} className="h-7 flex items-center justify-center gap-2 font-serif italic font-semibold text-base text-white/80">
            {line.text}
            <span className="font-sans not-italic font-bold text-[0.55rem] tracking-[0.08em] uppercase text-teal-400 border border-teal-400/30 rounded-full px-2 py-0.5">
              {line.lang}
            </span>
          </li>
        ))}
      </ul>
      <style>{`
        @keyframes ticker {
          0%, 10% { transform: translateY(0); }
          14.2%, 24.2% { transform: translateY(-1.75rem); }
          28.4%, 38.4% { transform: translateY(-3.5rem); }
          42.6%, 52.6% { transform: translateY(-5.25rem); }
          56.8%, 66.8% { transform: translateY(-7rem); }
          71%, 81% { transform: translateY(-8.75rem); }
          85.2%, 95.2% { transform: translateY(-10.5rem); }
          100% { transform: translateY(-12.25rem); }
        }
      `}</style>
    </div>
  );
}

/* ─── Main Component ────────────────────────────────────── */
export default function BlogPage() {
  const {
    articles,
    loading,
    error,
    totalPages,
    currentPage,
    fetchArticles,
    getCategories,
    getArticleImage,
    getAuthorName,
    formatDate,
  } = useArticles();

  const [heroRef, heroVisible] = useInView(0.1);
  const [gridRef, gridVisible] = useInView(0.05);

  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    (async () => {
      const res = await getCategories();
      if (res.success) setCategories(res.data || []);
    })();
  }, [getCategories]);

  useEffect(() => {
    fetchArticles({
      page,
      limit: 9,
      search: search || undefined,
      category: activeCategory === "all" ? undefined : activeCategory,
      published: true,
      sortBy: "publishedAt",
      sortOrder: "DESC",
    });
  }, [page, search, activeCategory, fetchArticles]);

  const handleSearchSubmit = useCallback((e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }, [searchInput]);

  const handleCategoryClick = (cat) => {
    setActiveCategory(cat);
    setPage(1);
  };

  return (
    <>
      {/* ─── Hero ──────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-[#122428] to-slate-900 py-20 md:py-28 px-6">
        {/* Decorative blobs */}
        <div className="absolute -top-36 -right-36 w-96 h-96 rounded-full border-[60px] border-teal-500/5 pointer-events-none" />
        <div className="absolute -bottom-24 -left-10 w-80 h-80 rounded-full bg-teal-400/5 blur-3xl pointer-events-none" />

        <div
          ref={heroRef}
          className={`relative z-10 max-w-2xl mx-auto text-center transition-all duration-700 ${
            heroVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          <div className="inline-flex items-center gap-2.5 text-teal-400 text-[0.65rem] font-bold tracking-[0.2em] uppercase mb-3">
            <span className="w-6 h-[1.5px] bg-teal-400/50" />
            The Journal
            <span className="w-6 h-[1.5px] bg-teal-400/50" />
          </div>

          <h1 className="font-display font-extrabold text-4xl sm:text-5xl md:text-6xl leading-[1.1] tracking-tight text-white mb-2">
            Insights on <em className="not-italic font-serif italic text-teal-300">language</em>,<br />
            culture &amp; the craft.
          </h1>

          <TranslationTicker />

          <p className="font-body text-base text-white/40 max-w-lg mx-auto leading-relaxed mb-6">
            Field notes from our translators, interpreters and localization strategists —
            on the industries, languages and stories we work with every day.
          </p>

          <form onSubmit={handleSearchSubmit} className="relative max-w-sm mx-auto">
            <input
              type="text"
              className="w-full h-12 bg-white/5 border border-white/10 rounded-sm pl-4 pr-12 font-body text-sm text-white placeholder:text-white/25 outline-none transition focus:border-teal-500 focus:bg-teal-500/5 focus:shadow-[0_0_0_3px_rgba(42,159,164,0.12)]"
              placeholder="Search articles…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search articles"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 w-9 h-9 bg-teal-500 rounded-sm flex items-center justify-center text-white transition hover:bg-teal-600"
              aria-label="Search"
            >
              <IconSearch />
            </button>
          </form>
        </div>
      </section>

      {/* ─── Filters ───────────────────────────────────────── */}
      <div className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-3 flex gap-2 overflow-x-auto scrollbar-hide">
          <button
            className={`flex-shrink-0 px-4 py-1.5 rounded-full border-2 font-display font-bold text-xs tracking-wide transition ${
              activeCategory === "all"
                ? "bg-teal-500 border-teal-500 text-white"
                : "border-slate-200 text-slate-600 hover:border-teal-500 hover:text-teal-600"
            }`}
            onClick={() => handleCategoryClick("all")}
          >
            All Articles
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full border-2 font-display font-bold text-xs tracking-wide capitalize transition ${
                activeCategory === cat
                  ? "bg-teal-500 border-teal-500 text-white"
                  : "border-slate-200 text-slate-600 hover:border-teal-500 hover:text-teal-600"
              }`}
              onClick={() => handleCategoryClick(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* ─── Article Grid ──────────────────────────────────── */}
      <section ref={gridRef} className="max-w-6xl mx-auto px-6 py-12 md:py-16">
        {loading && articles.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : error ? (
          <div className="text-center py-16">
            <h3 className="font-display font-extrabold text-xl text-slate-900">Something went wrong</h3>
            <p className="text-slate-500">{error}</p>
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-16">
            <h3 className="font-display font-extrabold text-xl text-slate-900">No articles found</h3>
            <p className="text-slate-500">Try a different search term or browse another category.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((article, i) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  index={i}
                  inView={gridVisible}
                  getArticleImage={getArticleImage}
                  getAuthorName={getAuthorName}
                  formatDate={formatDate}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-12">
                <button
                  className="min-w-[40px] h-10 px-3 rounded-md border border-slate-200 bg-white font-display font-bold text-sm text-slate-600 transition hover:border-teal-500 hover:text-teal-600 disabled:opacity-40 disabled:cursor-not-allowed"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous page"
                >
                  ‹
                </button>
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button
                    key={i}
                    className={`min-w-[40px] h-10 px-2 rounded-md border font-display font-bold text-sm transition ${
                      currentPage === i + 1
                        ? "bg-teal-500 border-teal-500 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:border-teal-500 hover:text-teal-600"
                    }`}
                    onClick={() => setPage(i + 1)}
                    aria-current={currentPage === i + 1 ? "page" : undefined}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  className="min-w-[40px] h-10 px-3 rounded-md border border-slate-200 bg-white font-display font-bold text-sm text-slate-600 transition hover:border-teal-500 hover:text-teal-600 disabled:opacity-40 disabled:cursor-not-allowed"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Next page"
                >
                  ›
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Utility to hide scrollbar on filters */}
      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </>
  );
}