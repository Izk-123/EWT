/**
 * Earthwide Translations Ltd – Supported Languages Section (Homepage)
 * src/components/home_components/SupportedLanguagesSection.jsx
 */
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import bgImage from "../../assets/images/HomePage/SupportedLanguagesBg2.jpg";

/* ─── Counter ────────────────────────────────────────────── */
function Counter({ target, inView }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let n = 0;
    // Increased denominator to slow down animation (80 steps instead of 60)
    const step = Math.max(1, Math.ceil(target / 80));
    const id = setInterval(() => {
      n = Math.min(n + step, target);
      setVal(n);
      if (n >= target) clearInterval(id);
    }, 16);
    return () => clearInterval(id);
  }, [inView, target]);
  return <>{val}</>;
}

/* ─── useInView ──────────────────────────────────────────── */
function useInView(threshold = 0.12) {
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

/* ─── Icons ──────────────────────────────────────────────── */
const IconArrow = () => (
  <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
    <path d="M3.5 9h11M10 4.5l4.5 4.5L10 13.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ─── Main ───────────────────────────────────────────────── */
export default function SupportedLanguagesSection() {
  const [bandRef, bandInView] = useInView(0.12);

  return (
    <>
      <style>{`
        /* ═══════════════════════════════════════════════════
           PARALLAX STAT BAND
        ═══════════════════════════════════════════════════ */
        .sls {
          position: relative;
          isolation: isolate;
          overflow: hidden;
        }
        .sls__bg {
          position: absolute;
          inset: 0;
          z-index: 0;
          background-size: cover;
          background-position: center center;
          background-attachment: fixed;
          filter: brightness(0.42) saturate(0.85);
        }
        .sls__ov1 {
          position: absolute; inset: 0; z-index: 1;
          background: linear-gradient(
            180deg,
            rgba(16,28,31,0.72) 0%,
            rgba(16,28,31,0.30) 45%,
            rgba(16,28,31,0.78) 100%
          );
        }
        .sls__ov2 {
          position: absolute; inset: 0; z-index: 2;
          background: radial-gradient(ellipse 60% 60% at 50% 45%, rgba(42,159,164,0.16) 0%, transparent 70%);
        }

        .sls__inner {
          position: relative;
          z-index: 10;
          max-width: 720px;
          margin: 0 auto;
          padding: 5.5rem 2rem;
          text-align: center;
        }

        .sls__eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          font-family: 'Mulish', sans-serif;
          font-size: 0.68rem;
          font-weight: 800;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #7dd0d2;
          margin-bottom: 1.4rem;
        }
        .sls__eyebrow::before,
        .sls__eyebrow::after {
          content: '';
          width: 22px; height: 1.5px;
          background: #7dd0d2;
          opacity: 0.55;
        }

        /* ─── Stack number + title vertically ─── */
        .sls__stat {
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-bottom: 0.6rem;
        }
        .sls__num {
          font-family: 'Nunito', sans-serif;
          font-weight: 800;
          font-size: clamp(3.2rem, 8vw, 5rem);
          line-height: 1;
          letter-spacing: -0.03em;
          color: #ffffff;
          text-shadow: 0 0 46px rgba(42,159,164,0.4), 0 2px 10px rgba(0,0,0,0.5);
        }
        .sls__title {
          font-family: 'Nunito', sans-serif;
          font-weight: 800;
          font-size: clamp(1.5rem, 4vw, 2.1rem);
          letter-spacing: -0.02em;
          color: rgba(255,255,255,0.92);
          margin-top: 0.15rem; /* slight breathing room */
        }

        .sls__body {
          font-family: 'Mulish', sans-serif;
          font-size: 0.95rem;
          font-weight: 500;
          color: rgba(255,255,255,0.62);
          line-height: 1.8;
          max-width: 480px;
          margin: 1.3rem auto 2.2rem;
        }

        /* ── CTA button — sharp edges, shine sweep ── */
        .sls__cta {
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
          text-decoration: none;
          font-family: 'Nunito', sans-serif;
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #060e10;
          background: #2a9fa4;
          padding: 0.95rem 2.3rem;
          border-radius: 0;
          position: relative;
          overflow: hidden;
          box-shadow: 0 4px 24px rgba(42,159,164,0.4), inset 0 1px 0 rgba(255,255,255,0.14);
          transition: box-shadow 0.3s ease, transform 0.25s cubic-bezier(.34,1.56,.64,1), background 0.3s ease;
        }
        .sls__cta::before {
          content: '';
          position: absolute;
          top: 0; left: -100%; bottom: 0;
          width: 55%;
          background: linear-gradient(105deg, transparent, rgba(255,255,255,0.25), transparent);
          transition: left 0.48s ease;
        }
        .sls__cta:hover::before { left: 160%; }
        .sls__cta:hover {
          background: #217f85;
          box-shadow: 0 8px 34px rgba(42,159,164,0.55), inset 0 1px 0 rgba(255,255,255,0.14);
          transform: translateY(-2px);
          color: #060e10;
        }
        .sls__cta-arrow {
          display: inline-flex;
          transition: transform 0.25s cubic-bezier(.34,1.56,.64,1);
        }
        .sls__cta:hover .sls__cta-arrow { transform: translateX(4px); }

        .sls__fade {
          opacity: 0;
          transform: translateY(20px);
          transition: opacity 0.7s ease, transform 0.7s ease;
        }
        .sls__fade.in { opacity: 1; transform: translateY(0); }

        /* ═══════════════════════════════════════════════════
           RESPONSIVE
        ═══════════════════════════════════════════════════ */
        @media (max-width: 620px) {
          .sls__inner { padding: 4rem 1.5rem; }
        }
      `}</style>

      {/* ── Parallax stat band ── */}
      <section className="sls" aria-labelledby="sls-heading">
        <div className="sls__bg" style={{ backgroundImage: `url(${bgImage})` }} aria-hidden="true" />
        <div className="sls__ov1" aria-hidden="true" />
        <div className="sls__ov2" aria-hidden="true" />

        <div className="sls__inner" ref={bandRef}>
          <div className={`sls__fade sls__eyebrow${bandInView ? " in" : ""}`} style={{ transitionDelay: "0s" }}>
            Global Reach
          </div>

          <div className={`sls__fade sls__stat${bandInView ? " in" : ""}`} style={{ transitionDelay: "0.08s" }}>
            <span id="sls-heading" className="sls__num" aria-label="200+ Languages Supported">
              <Counter target={200} inView={bandInView} />+
            </span>
            <span className="sls__title">Languages Supported</span>
          </div>

          <p className={`sls__fade sls__body${bandInView ? " in" : ""}`} style={{ transitionDelay: "0.22s" }}>
            All Asian, African, European and American languages. We support virtually all
            global languages with translators who carry at least 5&nbsp;years of experience
            and a degree in language studies or translation and interpretation.
          </p>

          <div className={`sls__fade${bandInView ? " in" : ""}`} style={{ transitionDelay: "0.32s" }}>
            <Link to="/languages" className="sls__cta">
              Find Your Language Here
              <span className="sls__cta-arrow">
                <IconArrow />
              </span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}