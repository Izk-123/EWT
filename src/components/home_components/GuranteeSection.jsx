import { useEffect, useRef, useState } from "react";

const guarantees = [
  {
    id: "accuracy",
    number: "01",
    title: "Accuracy",
    body: "100% human translation. Zero machine translation — ever.",
    icon: (
      <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="1.5" />
        <path d="M12 20.5l5.5 5.5 10.5-11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "naturalness",
    number: "02",
    title: "Naturalness",
    body: "Native-language experts who understand nuance, idiom, and cultural context.",
    icon: (
      <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M8 28C8 18 15 10 20 8c5 2 12 10 12 20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <ellipse cx="20" cy="27" rx="12" ry="5" stroke="currentColor" strokeWidth="1.5" />
        <line x1="20" y1="8" x2="20" y2="32" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="8" y1="22" x2="32" y2="22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "professionalism",
    number: "03",
    title: "Professionalism",
    body: "We follow international translation guidelines and ISO Quality standards.",
    icon: (
      <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="8" y="10" width="24" height="22" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M14 8v4M26 8v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M13 20h14M13 25h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
];

const specialisms = [
  { label: "Religious / Theological", sub: "Books, brochures, lessons, presentations, research", icon: "ti-book" },
  { label: "Legal", sub: "Contracts, Patents, Trademarks, Copyright, Taxation & Customs", icon: "ti-scale" },
  { label: "Medical", sub: "Equipment, Cardiology, Dentistry, Health Care, Pharmaceuticals", icon: "ti-heartbeat" },
  { label: "Financial", sub: "Accounting, Audit, Banking, Business, e-Commerce, Finance", icon: "ti-chart-bar" },
  { label: "Marketing / PR", sub: "Advertising, Public Relations, Brand communications", icon: "ti-speakerphone" },
  { label: "Science", sub: "Biology, Geology, Mathematics, Statistics, Physics", icon: "ti-flask" },
  { label: "Computers", sub: "Software, Hardware, Systems, Networks", icon: "ti-cpu" },
  { label: "Engineering", sub: "Chemistry, Civil, Electrical, Electronics, Mechanical, Nuclear", icon: "ti-settings" },
  { label: "Video Games", sub: "Localisation, UI strings, narrative", icon: "ti-device-gamepad-2" },
  { label: "Art / Literary", sub: "Creative writing, cultural texts, manuscripts", icon: "ti-palette" },
];

function useInView(threshold = 0.15) {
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

function GuaranteeCard({ item, index, inView }) {
  return (
    <div
      className="guarantee-card"
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(32px)",
        transition: `opacity 0.65s ease ${index * 0.14}s, transform 0.65s ease ${index * 0.14}s`,
      }}
    >
      <div className="guarantee-card__number">{item.number}</div>
      <div className="guarantee-card__icon">{item.icon}</div>
      <h3 className="guarantee-card__title">{item.title}</h3>
      <p className="guarantee-card__body">{item.body}</p>
      <div className="guarantee-card__line" />
    </div>
  );
}

function SpecialismCard({ item, index, inView }) {
  const num = String(index + 1).padStart(2, "0");
  return (
    <div
      className="sp-card"
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(24px)",
        transition: `opacity 0.55s ease ${0.05 + index * 0.055}s, transform 0.55s ease ${0.05 + index * 0.055}s`,
      }}
    >
      <div className="sp-card__top">
        <span className="sp-card__num">{num}</span>
        <span className="sp-card__icon-wrap" aria-hidden="true">
          <i className={`ti ${item.icon}`} />
        </span>
      </div>
      <div className="sp-card__label">{item.label}</div>
      <div className="sp-card__sub">{item.sub}</div>
      <div className="sp-card__accent" />
    </div>
  );
}

export default function GuranteeSection() {
  const [heroRef, heroVisible] = useInView(0.1);
  const [cardsRef, cardsVisible] = useInView(0.1);
  const [specialRef, specialVisible] = useInView(0.08);

  return (
    <>
      <style>{`
        @import url('https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@3.x/dist/tabler-icons.min.css');

        .guarantee-section {
          position: relative;
          overflow: hidden;
          background: #2a9fa4;
        }

        .guarantee-section::before {
          content: '';
          position: absolute;
          top: -120px;
          right: -120px;
          width: 420px;
          height: 420px;
          border-radius: 50%;
          border: 60px solid rgba(255,255,255,0.08);
          pointer-events: none;
          z-index: 0;
        }

        .guarantee-section::after {
          content: '';
          position: absolute;
          bottom: -80px;
          left: -80px;
          width: 300px;
          height: 300px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255,255,255,0.04) 0%, transparent 70%);
          pointer-events: none;
          z-index: 0;
        }

        .guarantee-hero {
          position: relative;
          z-index: 1;
          text-align: center;
          padding: 3.5rem 1.5rem 2.5rem;
          max-width: 720px;
          margin: 0 auto;
        }

        .guarantee-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-family: 'Mulish', sans-serif;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.75);
          margin-bottom: 1rem;
        }

        .guarantee-eyebrow::before,
        .guarantee-eyebrow::after {
          content: '';
          display: block;
          width: 28px;
          height: 1.5px;
          background: rgba(255,255,255,0.5);
        }

        .guarantee-heading {
          font-family: 'Nunito', sans-serif;
          font-size: clamp(2rem, 4.5vw, 3rem);
          font-weight: 800;
          line-height: 1.1;
          letter-spacing: -0.03em;
          color: #ffffff;
          margin: 0 0 0.6rem;
        }

        .guarantee-heading em {
          font-style: normal;
          color: #d9f2f2;
        }

        .guarantee-subhead {
          font-family: 'Mulish', sans-serif;
          font-size: 0.95rem;
          color: rgba(255,255,255,0.75);
          line-height: 1.6;
          max-width: 520px;
          margin: 0 auto;
        }

        .guarantee-cards {
          position: relative;
          z-index: 1;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 0;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1.5rem 3rem;
        }

        .guarantee-card {
          position: relative;
          padding: 2rem 1.5rem;
          border-top: 1.5px solid rgba(255,255,255,0.2);
          cursor: default;
          transition: background 0.25s ease;
        }

        .guarantee-card:not(:last-child) {
          border-right: 1.5px solid rgba(255,255,255,0.2);
        }

        .guarantee-card:hover {
          background: rgba(255,255,255,0.1);
        }

        .guarantee-card__number {
          font-family: 'Nunito', sans-serif;
          font-size: 0.65rem;
          font-weight: 800;
          letter-spacing: 0.16em;
          color: rgba(255,255,255,0.5);
          margin-bottom: 0.8rem;
        }

        .guarantee-card__icon {
          width: 34px;
          height: 34px;
          color: #ffffff;
          margin-bottom: 0.8rem;
        }

        .guarantee-card__title {
          font-family: 'Nunito', sans-serif;
          font-size: 1.2rem;
          font-weight: 800;
          color: #ffffff;
          margin: 0 0 0.4rem;
          letter-spacing: -0.02em;
        }

        .guarantee-card__body {
          font-family: 'Mulish', sans-serif;
          font-size: 0.85rem;
          color: rgba(255,255,255,0.75);
          line-height: 1.6;
          margin: 0;
        }

        .guarantee-card__line {
          position: absolute;
          bottom: 0;
          left: 2rem;
          width: 0;
          height: 2px;
          background: #ffffff;
          transition: width 0.4s ease;
          border-radius: 2px;
        }

        .guarantee-card:hover .guarantee-card__line {
          width: calc(100% - 4rem);
        }

        /* ─── Specialisms ──────────────────────────────────────── */
        .guarantee-specialisms {
          position: relative;
          z-index: 1;
          background: #0d1a1c;
          padding: 3.5rem 1.5rem 4rem;
          border-top: 1px solid rgba(255,255,255,0.05);
        }

        .guarantee-specialisms::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image: 
            radial-gradient(circle at 20% 50%, rgba(42,159,164,0.04) 0%, transparent 50%),
            radial-gradient(circle at 80% 50%, rgba(42,159,164,0.04) 0%, transparent 50%);
          pointer-events: none;
        }

        .guarantee-specialisms__inner {
          position: relative;
          z-index: 1;
          max-width: 1200px;
          margin: 0 auto;
        }

        .sp-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 2rem;
          margin-bottom: 2.5rem;
          flex-wrap: wrap;
        }

        .sp-header__left {
          flex: 1;
        }

        .sp-header__eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-family: 'Mulish', sans-serif;
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #2a9fa4;
          margin-bottom: 0.5rem;
        }

        .sp-header__eyebrow::before {
          content: '';
          display: block;
          width: 20px;
          height: 1.5px;
          background: #2a9fa4;
          opacity: 0.4;
        }

        .sp-header__title {
          font-family: 'Nunito', sans-serif;
          font-size: clamp(1.6rem, 3.5vw, 2.4rem);
          font-weight: 800;
          color: #ffffff;
          letter-spacing: -0.03em;
          line-height: 1.15;
          margin: 0;
        }

        .sp-header__title em {
          font-style: normal;
          color: #2a9fa4;
        }

        .sp-header__right {
          text-align: right;
          flex-shrink: 0;
          padding: 0.6rem 1.5rem 0.6rem 2rem;
          background: rgba(42,159,164,0.08);
          border-radius: 12px;
          border: 1px solid rgba(42,159,164,0.12);
        }

        .sp-header__count {
          font-family: 'Nunito', sans-serif;
          font-size: 2.6rem;
          font-weight: 800;
          color: #2a9fa4;
          line-height: 1;
          display: block;
          letter-spacing: -0.04em;
        }

        .sp-header__count-label {
          font-family: 'Mulish', sans-serif;
          font-size: 0.65rem;
          color: rgba(42,159,164,0.5);
          letter-spacing: 0.08em;
          text-transform: uppercase;
          display: block;
          margin-top: 0.1rem;
        }

        /* ── Cards grid ── */
        .sp-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 1rem;
        }

        .sp-card {
          position: relative;
          background: rgba(255,255,255,0.03);
          padding: 1.25rem 1.25rem 1.25rem;
          border-radius: 14px;
          border: 1px solid rgba(255,255,255,0.06);
          cursor: default;
          overflow: hidden;
          transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .sp-card:hover {
          background: rgba(255,255,255,0.06);
          transform: translateY(-3px);
          border-color: rgba(42,159,164,0.2);
          box-shadow: 0 12px 40px rgba(0,0,0,0.3);
        }

        .sp-card__accent {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 3px;
          background: linear-gradient(90deg, #2a9fa4, #7dd0d2);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .sp-card:hover .sp-card__accent {
          transform: scaleX(1);
        }

        .sp-card__top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 0.7rem;
        }

        .sp-card__num {
          font-family: 'Nunito', sans-serif;
          font-size: 0.6rem;
          font-weight: 800;
          letter-spacing: 0.15em;
          color: rgba(255,255,255,0.15);
          transition: color 0.3s ease;
        }

        .sp-card:hover .sp-card__num {
          color: rgba(255,255,255,0.3);
        }

        .sp-card__icon-wrap {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: rgba(42,159,164,0.1);
          border: 1px solid rgba(42,159,164,0.15);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #2a9fa4;
          font-size: 15px;
          transition: all 0.35s ease;
        }

        .sp-card:hover .sp-card__icon-wrap {
          background: rgba(42,159,164,0.2);
          border-color: rgba(42,159,164,0.3);
          color: #45b8bc;
          transform: scale(1.05);
        }

        /* ─── Increased font sizes ────────────────────────────── */
        .sp-card__label {
          font-family: 'Nunito', sans-serif;
          font-size: 0.92rem;          /* increased from 0.85rem */
          font-weight: 800;
          color: #ffffff;
          letter-spacing: -0.01em;
          line-height: 1.25;
          margin-bottom: 0.2rem;
          transition: color 0.25s ease;
        }

        .sp-card:hover .sp-card__label {
          color: #e8f4f4;
        }

        .sp-card__sub {
          font-family: 'Mulish', sans-serif;
          font-size: 0.75rem;          /* increased from 0.68rem */
          color: rgba(255,255,255,0.35);
          line-height: 1.5;
          transition: color 0.25s ease;
        }

        .sp-card:hover .sp-card__sub {
          color: rgba(255,255,255,0.5);
        }

        /* ── Responsive ── */
        @media (max-width: 1024px) {
          .sp-grid { grid-template-columns: repeat(3, 1fr); }
        }

        @media (max-width: 768px) {
          .guarantee-card:not(:last-child) { border-right: none; }
          .guarantee-section::before {
            width: 240px;
            height: 240px;
            top: -60px;
            right: -60px;
            border-width: 36px;
            border-color: rgba(255,255,255,0.08);
          }
          .sp-header { flex-direction: column; align-items: flex-start; }
          .sp-header__right { 
            text-align: left; 
            padding: 0.5rem 1.25rem;
            width: 100%;
            display: flex;
            align-items: center;
            justify-content: space-between;
          }
          .sp-header__count { font-size: 2rem; }
          .sp-grid { grid-template-columns: repeat(2, 1fr); gap: 0.75rem; }
          .sp-card { padding: 1.25rem 1rem; }
        }

        @media (max-width: 480px) {
          .sp-grid { grid-template-columns: 1fr; }
          .sp-card { padding: 1rem 0.9rem; }
          .sp-header__right { 
            flex-direction: column; 
            align-items: flex-start;
            gap: 0.15rem;
          }
          .sp-card__icon-wrap { width: 28px; height: 28px; font-size: 13px; }
          .sp-card__label { font-size: 0.85rem; }   /* increased from 0.78rem */
          .sp-card__sub { font-size: 0.7rem; }      /* increased from 0.62rem */
        }
      `}</style>

      <section className="guarantee-section" aria-labelledby="guarantee-heading">

        <div
          ref={heroRef}
          className="guarantee-hero"
          style={{
            opacity: heroVisible ? 1 : 0,
            transform: heroVisible ? "translateY(0)" : "translateY(24px)",
            transition: "opacity 0.7s ease, transform 0.7s ease",
          }}
        >
          <div className="guarantee-eyebrow">Our Promise</div>
          <h2 className="guarantee-heading" id="guarantee-heading">
            We <em>guarantee</em><br />your translation.
          </h2>
          <p className="guarantee-subhead">
            Every project we deliver is backed by three uncompromising standards that distinguish professional translation from everything else.
          </p>
        </div>

        <div ref={cardsRef} className="guarantee-cards">
          {guarantees.map((item, i) => (
            <GuaranteeCard key={item.id} item={item} index={i} inView={cardsVisible} />
          ))}
        </div>

        <div className="guarantee-specialisms" ref={specialRef}>
          <div className="guarantee-specialisms__inner">

            <div
              className="sp-header"
              style={{
                opacity: specialVisible ? 1 : 0,
                transform: specialVisible ? "translateY(0)" : "translateY(20px)",
                transition: "opacity 0.6s ease, transform 0.6s ease",
              }}
            >
              <div className="sp-header__left">
                <span className="sp-header__eyebrow">Industry Expertise</span>
                <h3 className="sp-header__title">Every field.<br /><em>Every language.</em></h3>
              </div>
              <div className="sp-header__right">
                <span className="sp-header__count">10</span>
                <span className="sp-header__count-label">specialist fields</span>
              </div>
            </div>

            <div className="sp-grid">
              {specialisms.map((item, i) => (
                <SpecialismCard key={item.label} item={item} index={i} inView={specialVisible} />
              ))}
            </div>

          </div>
        </div>

      </section>
    </>
  );
}