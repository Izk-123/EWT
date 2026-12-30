import { useEffect, useMemo, useRef, useState } from "react";
import { useMilestones } from "../../context/MilestoneContext";
import DOMPurify from 'dompurify'; // <-- ADD

/* ══════════════════════════════════════════════════════════════════════
   Earthwide Translations Ltd — Translation Milestones Page
   src/pages/public_pages/MilestonesPage.jsx
   ══════════════════════════════════════════════════════════════════════ */

/* ─── useInView ─────────────────────────────────────────────────────── */
function useInView(threshold = 0.1) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, visible];
}

/* ─── Falling stones — decorative hero background ───────────────────── */
const STONES = [
  { left: "4%",  size: 22, delay: 0,    duration: 17, drift: "14px",  rot: "70deg",  opacity: 0.22, variant: 0 },
  { left: "11%", size: 14, delay: 3.2,  duration: 13, drift: "-10px", rot: "-50deg", opacity: 0.16, variant: 1 },
  { left: "18%", size: 30, delay: 1.1,  duration: 21, drift: "20px",  rot: "40deg",  opacity: 0.26, variant: 2 },
  { left: "26%", size: 12, delay: 6.4,  duration: 12, drift: "-8px",  rot: "90deg",  opacity: 0.15, variant: 1 },
  { left: "34%", size: 20, delay: 2.6,  duration: 18, drift: "16px",  rot: "-60deg", opacity: 0.2,  variant: 0 },
  { left: "41%", size: 26, delay: 8.1,  duration: 19, drift: "-18px", rot: "35deg",  opacity: 0.24, variant: 2 },
  { left: "49%", size: 16, delay: 0.6,  duration: 15, drift: "10px",  rot: "-45deg", opacity: 0.18, variant: 1 },
  { left: "57%", size: 24, delay: 4.8,  duration: 20, drift: "-14px", rot: "80deg",  opacity: 0.23, variant: 0 },
  { left: "64%", size: 13, delay: 9.6,  duration: 11, drift: "12px",  rot: "-30deg", opacity: 0.15, variant: 1 },
  { left: "71%", size: 28, delay: 2.0,  duration: 22, drift: "18px",  rot: "55deg",  opacity: 0.25, variant: 2 },
  { left: "78%", size: 18, delay: 7.3,  duration: 16, drift: "-12px", rot: "-70deg", opacity: 0.19, variant: 0 },
  { left: "85%", size: 15, delay: 5.5,  duration: 14, drift: "9px",   rot: "40deg",  opacity: 0.17, variant: 1 },
  { left: "91%", size: 23, delay: 0.9,  duration: 19, drift: "-16px", rot: "-40deg", opacity: 0.22, variant: 2 },
  { left: "96%", size: 11, delay: 10.4, duration: 13, drift: "8px",   rot: "60deg",  opacity: 0.14, variant: 1 },
];

const STONE_PATHS = [
  "M19.5 2.3c5.4.6 9.9 4 11.9 9 2.2 5.5.9 12-3.2 16.1-4.4 4.4-11.4 5.8-17 3-5.4-2.7-8.7-8.7-8-14.7C4 9.7 9 4.4 15 2.7c1.5-.4 3-.6 4.5-.4z",
  "M15.8 1.6c4.6-.5 9 1.9 11.3 5.9 2.5 4.4 2.2 10.1-1 14-3.4 4.2-9.4 6-14.5 4-5-2-8.3-7.2-7.7-12.6.6-5.2 4.7-9.7 9.8-10.9.7-.2 1.4-.3 2.1-.4z",
  "M18 1c5.9.2 11 4.6 12.6 10.3 1.7 6-.9 12.8-6.1 16.3-5 3.4-12 3.2-16.8-.5-4.6-3.6-6.8-9.9-5.1-15.5C4.2 6.2 9.5 1.8 15.4 1.1 16.3 1 17.1 1 18 1z",
];

function StoneField() {
  return (
    <div className="mlp-stones" aria-hidden="true">
      {STONES.map((s, i) => (
        <svg
          key={i}
          className="mlp-stone"
          viewBox="0 0 36 34"
          style={{
            left: s.left,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.duration}s`,
            "--drift": s.drift,
            "--rot": s.rot,
            "--stone-opacity": s.opacity,
          }}
        >
          <path d={STONE_PATHS[s.variant]} fill="currentColor" />
        </svg>
      ))}
    </div>
  );
}

/* ─── Icons ───────────────────────────────────────────────────────────── */
const IconFlag = () => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M5 17.5V2.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M5 3.3h9.2c.9 0 1.3 1 .7 1.6l-2.4 2.4 2.4 2.4c.6.6.2 1.6-.7 1.6H5" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);
const IconArrowRight = () => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M3.5 10h13M11 4.5 17 10l-6 5.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const IconCheck = () => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M4 10.5 8 14.5 16 5.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ─── Filter pills ────────────────────────────────────────────────────*/
function FilterBar({ tags, active, onChange }) {
  return (
    <div className="mlp-filters" role="tablist" aria-label="Filter case files by category">
      <button
        role="tab"
        aria-selected={active === "all"}
        className={`mlp-filter${active === "all" ? " mlp-filter--active" : ""}`}
        onClick={() => onChange("all")}
      >
        All Milestones
      </button>
      {tags.map((t) => (
        <button
          key={t}
          role="tab"
          aria-selected={active === t}
          className={`mlp-filter${active === t ? " mlp-filter--active" : ""}`}
          onClick={() => onChange(t)}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

/* ─── Skeleton entry ──────────────────────────────────────────────────*/
function SkeletonEntry() {
  return (
    <div className="mlp-entry mlp-entry--skeleton" aria-hidden="true">
      <div className="mlp-entry__node">
        <span className="mlp-entry__dot mlp-entry__dot--skeleton" />
      </div>
      <div className="mlp-card mlp-card--skeleton">
        <div className="mlp-skel mlp-skel--head" />
        <div className="mlp-skel mlp-skel--title" />
        <div className="mlp-skel mlp-skel--row" />
        <div className="mlp-skel mlp-skel--row" />
        <div className="mlp-skel mlp-skel--row" style={{ width: "60%" }} />
      </div>
    </div>
  );
}

/* ─── Milestone ledger card with image ──────────────────────────────*/
function LedgerCard({ m, position }) {
  const [ref, visible] = useInView(0.08);
  const caseNumber = String(m.index ?? position + 1).padStart(3, "0");
  const rows = [
    { key: "challenge", label: "Challenge", Icon: IconFlag, text: m.challenge },
    { key: "solution", label: "Solution", Icon: IconArrowRight, text: m.solution },
    { key: "impact", label: "Impact", Icon: IconCheck, text: m.impact },
  ];

  return (
    <div
      ref={ref}
      className="mlp-entry"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateX(0)" : "translateX(-18px)",
        transition: "opacity 0.65s ease, transform 0.65s ease",
      }}
    >
      <div className="mlp-entry__node" aria-hidden="true">
        <span className="mlp-entry__dot" />
      </div>

      <div className="mlp-card">
        <div className="mlp-card__head">
          <span className="mlp-card__case">N&deg;{caseNumber}</span>
          {m.tag && <span className="mlp-card__tag">{m.tag}</span>}
        </div>

        <h3 className="mlp-card__title">{m.title}</h3>

        {/* ─── Image under title ──────────────────────────────────── */}
        {m.imageUrl && (
          <div className="mlp-card__image-wrapper">
            <img 
              src={m.imageUrl} 
              alt={m.title} 
              className="mlp-card__image"
              loading="lazy"
            />
          </div>
        )}

        <div className="mlp-card__flow">
          {rows.map((r, i) => (
            <div key={r.key} className="mlp-card__flow-row">
              <div className="mlp-card__flow-marker">
                <span className="mlp-card__flow-icon">
                  <r.Icon />
                </span>
                {i < rows.length - 1 && <span className="mlp-card__flow-line" />}
              </div>
              <div className="mlp-card__flow-body">
                <span className="mlp-card__flow-label">{r.label}</span>
                <div
                  className="mlp-card__flow-text"
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(r.text) }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Page ────────────────────────────────────────────────────────────*/
export default function MilestonesPage() {
  const { milestones, fetchMilestones, loading, error } = useMilestones();

  const [heroRef, heroVisible] = useInView(0.05);
  const [introRef, introVisible] = useInView(0.1);
  const [ctaRef, ctaVisible] = useInView(0.15);

  const [activeTag, setActiveTag] = useState("all");

  useEffect(() => {
    fetchMilestones({ page: 1, limit: 50, active: true });
  }, [fetchMilestones]);

  const tags = useMemo(() => {
    const set = new Set(milestones.map((m) => m.tag).filter(Boolean));
    return Array.from(set);
  }, [milestones]);

  const filtered = useMemo(() => {
    if (activeTag === "all") return milestones;
    return milestones.filter((m) => m.tag === activeTag);
  }, [milestones, activeTag]);

  return (
    <>
      <style>{`
        .mlp { font-family: var(--font-family-body); background: var(--color-bg-page); }

        /* ══════════════ HERO ══════════════ */
        .mlp-hero {
          position: relative;
          overflow: hidden;
          background: linear-gradient(155deg, #0a2528 0%, #0f3438 42%, #154d53 78%, #1a6168 100%);
          padding: 108px 40px 76px;
        }
        .mlp-hero__glow {
          position: absolute;
          top: -180px; right: -120px;
          width: 520px; height: 520px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(78,205,196,0.14) 0%, transparent 70%);
          pointer-events: none;
        }

        .mlp-stones {
          position: absolute; inset: 0;
          overflow: hidden;
          pointer-events: none;
        }
        .mlp-stone {
          position: absolute;
          top: -8%;
          color: #7ee8d8;
          filter: drop-shadow(0 6px 10px rgba(0,0,0,0.25));
          opacity: 0;
          animation-name: mlpStoneFall;
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;
        }
        @keyframes mlpStoneFall {
          0%   { transform: translate3d(0, 0, 0) rotate(0deg); opacity: 0; }
          8%   { opacity: var(--stone-opacity); }
          92%  { opacity: var(--stone-opacity); }
          100% { transform: translate3d(var(--drift), 132vh, 0) rotate(var(--rot)); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .mlp-stone { animation: none; opacity: var(--stone-opacity); top: 6%; }
        }

        .mlp-hero__inner {
          position: relative; z-index: 1;
          max-width: 900px; margin: 0 auto;
          text-align: center;
        }
        .mlp-hero__eyebrow {
          display: inline-flex; align-items: center; gap: 12px;
          font-family: var(--font-family-heading);
          font-size: 11px; font-weight: 700; letter-spacing: 0.18em;
          text-transform: uppercase; color: #7ee8d8; margin-bottom: 22px;
          opacity: 0; transform: translateY(10px);
        }
        .mlp-hero__eyebrow::before, .mlp-hero__eyebrow::after {
          content: ''; width: 26px; height: 1.5px; background: #7ee8d8; opacity: 0.65;
        }
        .mlp-hero__title {
          font-family: var(--font-family-heading);
          font-size: clamp(2.3rem, 5.4vw, 4.6rem);
          font-weight: 800; line-height: 1.08; letter-spacing: -0.03em;
          color: #fff; margin: 0 0 18px;
          opacity: 0; transform: translateY(16px);
        }
        .mlp-hero__title em {
          font-style: normal; color: #7ee8d8; position: relative;
        }
        .mlp-hero__sub {
          font-size: 16px; line-height: 1.8; color: rgba(255,255,255,0.75);
          max-width: 560px; margin: 0 auto;
          opacity: 0; transform: translateY(14px);
        }
        .mlp-hero__eyebrow, .mlp-hero__title, .mlp-hero__sub {
          animation: mlpFadeUp 0.7s ease forwards;
        }
        .mlp-hero__title { animation-delay: 0.12s; }
        .mlp-hero__sub { animation-delay: 0.26s; }
        @keyframes mlpFadeUp { to { opacity: 1; transform: translateY(0); } }

        /* ══════════════ INTRO ══════════════ */
        .mlp-intro {
          background: linear-gradient(180deg, var(--color-teal-50) 0%, #fff 100%);
          padding: 72px 40px 36px;
          text-align: center;
        }
        .mlp-intro__inner { max-width: 700px; margin: 0 auto; }
        .mlp-intro__eyebrow {
          display: inline-flex; align-items: center; gap: 10px;
          font-family: var(--font-family-heading);
          font-size: 11px; font-weight: 700; letter-spacing: 0.16em;
          text-transform: uppercase; color: var(--color-teal-500);
          margin-bottom: 14px;
        }
        .mlp-intro__eyebrow::before, .mlp-intro__eyebrow::after {
          content: ''; width: 24px; height: 1.5px; background: var(--color-teal-400); opacity: 0.6;
        }
        .mlp-intro__title {
          font-family: var(--font-family-heading);
          font-size: clamp(1.8rem, 3.8vw, 2.5rem);
          font-weight: 800; letter-spacing: -0.03em; line-height: 1.15;
          color: var(--color-text-heading); margin: 0 0 1rem;
        }
        .mlp-intro__title em { font-style: normal; color: var(--color-teal-500); }
        .mlp-intro__sub {
          font-size: 15px; line-height: 1.78; color: var(--color-text-muted);
        }

        .mlp-filterbar {
          position: sticky; top: 0; z-index: 30;
          background: rgba(255,255,255,0.92);
          backdrop-filter: blur(8px);
          border-bottom: 1px solid var(--color-border);
          padding: 14px 40px;
        }
        .mlp-filters {
          display: flex; flex-wrap: nowrap; gap: 10px;
          justify-content: center;
          max-width: 900px; margin: 0 auto;
          overflow-x: auto;
          scrollbar-width: none;
        }
        .mlp-filters::-webkit-scrollbar { display: none; }
        .mlp-filter {
          flex-shrink: 0;
          font-family: var(--font-family-heading);
          font-size: 11px; font-weight: 700; letter-spacing: 0.07em;
          text-transform: uppercase;
          padding: 8px 17px;
          border-radius: var(--radius-full);
          border: 1px solid var(--color-border);
          background: transparent;
          color: var(--color-text-muted);
          cursor: pointer;
          transition: background var(--transition-base), color var(--transition-base),
                      border-color var(--transition-base), box-shadow var(--transition-base);
        }
        .mlp-filter:hover { border-color: var(--color-teal-300); color: var(--color-teal-700); }
        .mlp-filter--active {
          background: var(--color-brand); border-color: var(--color-brand);
          color: #fff; box-shadow: 0 3px 12px rgba(42,159,164,0.28);
        }

        /* ══════════════ LEDGER ══════════════ */
        .mlp-ledger {
          background: #fff;
          padding: 52px 40px 100px;
        }
        .mlp-ledger__inner {
          max-width: 880px; margin: 0 auto;
          position: relative;
        }

        .mlp-ledger__inner::before {
          content: '';
          position: absolute;
          left: 15px; top: 6px; bottom: 6px;
          width: 1.5px;
          background: linear-gradient(
            to bottom,
            transparent 0%,
            var(--color-teal-200) 6%,
            var(--color-teal-200) 94%,
            transparent 100%
          );
        }

        .mlp-entry {
          display: grid;
          grid-template-columns: 32px 1fr;
          gap: 4px;
          margin-bottom: 28px;
        }
        .mlp-entry__node {
          display: flex; justify-content: center; padding-top: 30px;
          position: relative; z-index: 1;
        }
        .mlp-entry__dot {
          width: 9px; height: 9px; border-radius: 50%;
          background: var(--color-teal-500);
          box-shadow: 0 0 0 5px #fff, 0 0 0 6.5px var(--color-teal-100), 0 2px 6px rgba(42,159,164,0.35);
        }
        .mlp-entry__dot--skeleton {
          background: var(--color-slate-300);
          box-shadow: 0 0 0 5px #fff, 0 0 0 6.5px var(--color-slate-100);
        }

        .mlp-card {
          background: #fff;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: 30px 32px 32px;
          box-shadow: 0 1px 3px rgba(15,52,56,0.04);
          transition: box-shadow var(--transition-base), border-color var(--transition-base), transform var(--transition-base);
        }
        .mlp-card:hover {
          box-shadow: 0 18px 44px rgba(15,52,56,0.10);
          border-color: var(--color-border-strong);
          transform: translateY(-3px);
        }

        .mlp-card__head {
          display: flex; align-items: center; flex-wrap: wrap; gap: 12px;
          margin-bottom: 16px;
        }
        .mlp-card__case {
          font-family: var(--font-family-mono);
          font-size: 11px; font-weight: 500;
          color: var(--color-teal-400);
          letter-spacing: 0.06em;
        }
        .mlp-card__tag {
          display: inline-flex; align-items: center;
          padding: 3px 12px;
          background: var(--color-teal-50);
          border: 1px solid var(--color-teal-200);
          border-radius: var(--radius-full);
          font-family: var(--font-family-heading);
          font-size: 10.5px; font-weight: 700; letter-spacing: 0.09em;
          text-transform: uppercase; color: var(--color-teal-700);
        }

        .mlp-card__title {
          font-family: var(--font-family-heading);
          font-size: 1.32rem; font-weight: 800;
          color: var(--color-text-heading);
          letter-spacing: -0.02em; line-height: 1.3;
          margin: 0 0 24px;
          padding-bottom: 22px;
          border-bottom: 1px solid var(--color-slate-100);
        }

        /* ─── Image under title ──────────────────────────────────── */
        .mlp-card__image-wrapper {
          margin: -8px 0 24px 0;
          border-radius: var(--radius-md);
          overflow: hidden;
          background: var(--color-slate-50);
        }
        .mlp-card__image {
          width: 100%;
          height: auto;
          max-height: 320px;
          object-fit: cover;
          display: block;
          transition: transform 0.4s ease;
        }
        .mlp-card:hover .mlp-card__image {
          transform: scale(1.02);
        }

        .mlp-card__flow { display: flex; flex-direction: column; }
        .mlp-card__flow-row {
          display: grid;
          grid-template-columns: 26px 1fr;
          gap: 16px;
        }
        .mlp-card__flow-marker {
          display: flex; flex-direction: column; align-items: center;
        }
        .mlp-card__flow-icon {
          width: 22px; height: 22px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          border-radius: 50%;
          background: var(--color-teal-50);
          color: var(--color-teal-500);
        }
        .mlp-card__flow-icon svg { width: 11px; height: 11px; }
        .mlp-card__flow-line {
          width: 1px; flex: 1;
          background: var(--color-slate-200);
          margin: 4px 0;
          min-height: 16px;
        }
        .mlp-card__flow-body { padding-bottom: 20px; }
        .mlp-card__flow-label {
          display: block;
          font-family: var(--font-family-heading);
          font-size: 10px; font-weight: 800; letter-spacing: 0.14em;
          text-transform: uppercase; color: var(--color-teal-500);
          margin-bottom: 5px; margin-top: 2px;
        }
        .mlp-card__flow-text {
          font-size: 14.5px; line-height: 1.78; color: var(--color-text-body);
          margin: 0;
        }
        .mlp-card__flow-text p { margin: 0 0 0.5rem 0; }
        .mlp-card__flow-text p:last-child { margin-bottom: 0; }
        .mlp-card__flow-text ul,
        .mlp-card__flow-text ol { margin: 0.3rem 0 0.5rem 1.5rem; }

        .mlp-card--skeleton { cursor: default; }
        .mlp-card--skeleton:hover { transform: none; box-shadow: var(--shadow-xs); border-color: var(--color-border); }
        .mlp-skel {
          border-radius: var(--radius-sm);
          background: linear-gradient(90deg, var(--color-slate-100) 0%, var(--color-slate-200) 50%, var(--color-slate-100) 100%);
          background-size: 200% 100%;
          animation: mlpShimmer 1.6s ease-in-out infinite;
        }
        .mlp-skel--head { width: 30%; height: 12px; margin-bottom: 16px; }
        .mlp-skel--title { width: 70%; height: 20px; margin-bottom: 24px; }
        .mlp-skel--row { width: 90%; height: 12px; margin-bottom: 12px; }
        @keyframes mlpShimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        .mlp-ledger__status {
          text-align: center; padding: 3rem 1rem;
          color: var(--color-text-muted); font-size: 14px;
          margin-left: 32px;
        }
        .mlp-ledger__status--error { color: #c0392b; }

        /* ══════════════ CTA ══════════════ */
        .mlp-cta {
          background: linear-gradient(135deg, #0a4a50 0%, #1a6168 100%);
          padding: 76px 40px; text-align: center;
        }
        .mlp-cta__inner {
          max-width: 640px; margin: 0 auto;
          opacity: 0; transform: translateY(18px);
          transition: opacity 0.65s ease, transform 0.65s ease;
        }
        .mlp-cta__inner--visible { opacity: 1; transform: translateY(0); }
        .mlp-cta__title {
          font-family: var(--font-family-heading);
          font-size: clamp(1.7rem, 3.6vw, 2.4rem);
          font-weight: 800; color: #fff; letter-spacing: -0.03em;
          line-height: 1.2; margin: 0 0 14px;
        }
        .mlp-cta__title em { font-style: normal; color: #7ee8d8; }
        .mlp-cta__sub {
          font-size: 15px; color: rgba(255,255,255,0.78); line-height: 1.75;
          margin-bottom: 2rem;
        }
        .mlp-cta__btns { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; }
        .mlp-cta__primary {
          display: inline-flex; align-items: center; padding: 13px 30px;
          background: #fff; color: #0a4a50; border-radius: 999px;
          font-family: var(--font-family-heading); font-size: 13px; font-weight: 700;
          letter-spacing: 0.04em; text-decoration: none;
          box-shadow: 0 4px 16px rgba(0,0,0,0.18);
          transition: transform 0.15s, box-shadow 0.2s;
        }
        .mlp-cta__primary:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(0,0,0,0.24); color: #0a4a50; }
        .mlp-cta__ghost {
          display: inline-flex; align-items: center; padding: 13px 30px;
          background: transparent; color: #fff; border-radius: 999px;
          font-family: var(--font-family-heading); font-size: 13px; font-weight: 700;
          letter-spacing: 0.04em; border: 1.5px solid rgba(255,255,255,0.5); text-decoration: none;
          transition: border-color 0.15s, background 0.15s;
        }
        .mlp-cta__ghost:hover { border-color: #fff; background: rgba(255,255,255,0.1); color: #fff; }

        /* ══════════════ RESPONSIVE ══════════════ */
        @media (max-width: 640px) {
          .mlp-hero { padding: 88px 22px 60px; }
          .mlp-intro { padding: 52px 22px 28px; }
          .mlp-filterbar { padding: 12px 18px; }
          .mlp-ledger { padding: 40px 18px 72px; }
          .mlp-cta { padding: 56px 22px; }
          .mlp-card { padding: 22px 18px 24px; }
          .mlp-ledger__inner::before { left: 11px; }
          .mlp-entry { grid-template-columns: 24px 1fr; }
          .mlp-card__image { max-height: 200px; }
        }
      `}</style>

      <div className="mlp">

        {/* ══════════════ HERO ══════════════ */}
        <section className="mlp-hero" aria-labelledby="mlp-hero-heading">
          <StoneField />
          <div className="mlp-hero__glow" aria-hidden="true" />

          <div ref={heroRef} className="mlp-hero__inner">
            <div className="mlp-hero__eyebrow">Case Studies</div>
            <h1 className="mlp-hero__title" id="mlp-hero-heading">
              Milestones, <em>laid down in every language</em> we speak
            </h1>
            <p className="mlp-hero__sub">
              Each entry below is a real project on record — the brief we were given,
              the approach we took, and the outcome our client measured afterwards.
            </p>
          </div>
        </section>

        {/* ══════════════ INTRO ══════════════ */}
        <section className="mlp-intro">
          <div
            ref={introRef}
            className="mlp-intro__inner"
            style={{
              opacity: introVisible ? 1 : 0,
              transform: introVisible ? "translateY(0)" : "translateY(18px)",
              transition: "opacity 0.65s ease, transform 0.65s ease",
            }}
          >
            <div className="mlp-intro__eyebrow">The Record</div>
            <h2 className="mlp-intro__title">
              Browse by the <em>kind of problem</em> we solved
            </h2>
            <p className="mlp-intro__sub">
              Every milestone follows the same discipline — a clear challenge, a
              deliberate solution, a measurable impact. Filter to the discipline
              closest to your own project.
            </p>
          </div>
        </section>

        {/* ══════════════ STICKY FILTER BAR ══════════════ */}
        {tags.length > 0 && (
          <div className="mlp-filterbar">
            <FilterBar tags={tags} active={activeTag} onChange={setActiveTag} />
          </div>
        )}

        {/* ══════════════ LEDGER ══════════════ */}
        <section className="mlp-ledger" aria-label="Translation milestones">
          <div className="mlp-ledger__inner">
            {loading && milestones.length === 0 ? (
              Array.from({ length: 3 }).map((_, i) => <SkeletonEntry key={i} />)
            ) : error ? (
              <div className="mlp-ledger__status mlp-ledger__status--error">{error}</div>
            ) : filtered.length > 0 ? (
              filtered.map((m, i) => (
                <LedgerCard key={m.id ?? `${m.title}-${i}`} m={m} position={i} />
              ))
            ) : (
              <div className="mlp-ledger__status">No milestones filed under this category yet.</div>
            )}
          </div>
        </section>

        {/* ══════════════ CTA ══════════════ */}
        <section className="mlp-cta" ref={ctaRef}>
          <div className={`mlp-cta__inner${ctaVisible ? " mlp-cta__inner--visible" : ""}`}>
            <h2 className="mlp-cta__title">
              Ready to become <em>our next milestone?</em>
            </h2>
            <p className="mlp-cta__sub">
              Tell us what you're translating and where it needs to land. We'll
              scope it the same way we scoped every project on this page.
            </p>
            <div className="mlp-cta__btns">
              <a href="/contact" className="mlp-cta__primary">Start a Project</a>
              <a href="/services" className="mlp-cta__ghost">View Our Services</a>
            </div>
          </div>
        </section>

      </div>
    </>
  );
}