import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useMilestones } from "../../context/MilestoneContext";
import DOMPurify from 'dompurify';

/* ─── useInView ─────────────────────────────────────────────────────── */
function useInView(threshold = 0.08) {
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

/* ─── Principles data (static) ────────────────────────────────────── */
const principles = [
  {
    id: "medical",
    image: "https://images.pexels.com/photos/6098057/pexels-photo-6098057.jpeg",
    alt: "Medical professional reviewing documents",
    category: "Healthcare",
    title: "Medical & Pharmaceutical Translation",
    excerpt:
      "Critical principles that improve translation accuracy and produce versions that are conceptually equivalent to the source material.",
  },
  {
    id: "legal",
    image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&q=80",
    alt: "Legal documents and gavel",
    category: "Legal",
    title: "Legal & Certified Translation",
    excerpt:
      "Precision is non-negotiable. Our certified translators follow strict terminology standards so every clause survives the translation intact.",
  },
  {
    id: "localisation",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=80",
    alt: "Diverse team collaborating",
    category: "Culture",
    title: "Localisation & Cultural Adaptation",
    excerpt:
      "True localisation goes beyond words. Cultural consultants embed in every project so tone and meaning resonate naturally.",
  },
  {
    id: "technical",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80",
    alt: "Technical engineering components",
    category: "Engineering",
    title: "Technical Document Translation",
    excerpt:
      "From engineering manuals to software interfaces, subject-matter expertise meets linguistic precision that works in the field.",
  },
];

/* ─── Principle card – premium ────────────────────────────────────── */
function PrincipleCard({ p, index, visible }) {
  const number = String(index + 1).padStart(2, "0");
  return (
    <div
      className="pms-pc"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(28px)",
        transition: `opacity 0.65s ease ${0.06 + index * 0.1}s, transform 0.65s ease ${0.06 + index * 0.1}s`,
      }}
    >
      <div className="pms-pc__img-wrap">
        <img src={p.image} alt={p.alt} className="pms-pc__img" loading="lazy" />
        <div className="pms-pc__scrim" />
        <span className="pms-pc__number">{number}</span>
        <span className="pms-pc__category">{p.category}</span>
      </div>
      <div className="pms-pc__body">
        <h3 className="pms-pc__title">{p.title}</h3>
        <p className="pms-pc__excerpt">{p.excerpt}</p>
        <div className="pms-pc__foot">
          <span className="pms-pc__foot-line" />
          <span className="pms-pc__foot-label">Our standard</span>
        </div>
      </div>
    </div>
  );
}

/* ─── Milestone row – image-anchored editorial layout ─────────────── */
function MilestoneRow({ m, index }) {
  const [ref, visible] = useInView(0.07);
  const hasImage = !!m.imageUrl;

  const stages = [
    { key: "challenge", label: "Challenge", content: m.challenge },
    { key: "solution", label: "Solution", content: m.solution },
    { key: "impact", label: "Impact", content: m.impact },
  ].filter((s) => s.content);

  return (
    <div
      ref={ref}
      className="pms-mr"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(32px)",
        transition: `opacity 0.7s ease ${index * 0.1}s, transform 0.7s ease ${index * 0.1}s`,
      }}
    >
      <div className={`pms-mr__frame ${!hasImage ? "pms-mr__frame--no-image" : ""}`}>

        {hasImage && (
          <div className="pms-mr__visual">
            <img src={m.imageUrl} alt={m.title} className="pms-mr__visual-img" loading="lazy" />
            <div className="pms-mr__visual-scrim" />
            <div className="pms-mr__visual-tag">
              {m.tag && <span className="pms-mr__tag">{m.tag}</span>}
            </div>
            <div className="pms-mr__visual-meta">
              <span className="pms-mr__index">{m.index}</span>
              <h3 className="pms-mr__title pms-mr__title--onimage">{m.title}</h3>
            </div>
          </div>
        )}

        <div className="pms-mr__content">
          {!hasImage && (
            <div className="pms-mr__top-row">
              <span className="pms-mr__index pms-mr__index--plain">{m.index}</span>
              {m.tag && <span className="pms-mr__tag">{m.tag}</span>}
            </div>
          )}
          {!hasImage && <h3 className="pms-mr__title">{m.title}</h3>}

          <div className="pms-mr__timeline">
            {stages.map((s, i) => (
              <div className="pms-mr__stage" key={s.key}>
                <div className="pms-mr__stage-rail">
                  <span className={`pms-mr__stage-dot pms-mr__stage-dot--${s.key}`} />
                  {i < stages.length - 1 && <span className="pms-mr__stage-line" />}
                </div>
                <div className="pms-mr__stage-body">
                  <span className="pms-mr__row-label">{s.label}</span>
                  <div
                    className="pms-mr__row-text"
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(s.content) }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

/* ─── Arrow icon ────────────────────────────────────────────────────── */
const ArrowIcon = () => (
  <svg className="pms-m__arrow" viewBox="0 0 18 18" fill="none" aria-hidden="true">
    <path
      d="M3.5 9h11M10 4.5l4.5 4.5L10 13.5"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/* ─── Main export ────────────────────────────────────────────────────── */
export default function ProjectMilestoneSection({
  limit = 3,
  showSeeMore = true,
  viewAllLink = "/milestones",
  viewAllLabel = "View All Milestones",
  eyebrow = "Recent Projects",
  title = "Latest <em>Milestones</em>",
  subtitle = "A preview of the challenges we've solved.",
}) {
  const { milestones, fetchMilestones, loading, error } = useMilestones();

  const [displayedMilestones, setDisplayedMilestones] = useState([]);
  const [isFirstLoad, setIsFirstLoad] = useState(true);

  useEffect(() => {
    if (milestones.length === 0 && isFirstLoad) return;
    if (isFirstLoad) {
      setDisplayedMilestones(milestones);
      setIsFirstLoad(false);
    } else {
      setDisplayedMilestones((prev) => {
        const existingIds = new Set(prev.map((m) => m.id));
        const newItems = milestones.filter((m) => !existingIds.has(m.id));
        return [...prev, ...newItems];
      });
    }
  }, [milestones, isFirstLoad]);

  useEffect(() => {
    setIsFirstLoad(true);
    fetchMilestones({ page: 1, limit, active: true });
  }, [limit]);

  const [pHeaderRef, pHeaderVisible] = useInView(0.1);
  const [pGridRef, pGridVisible] = useInView(0.06);
  const [mHeaderRef, mHeaderVisible] = useInView(0.1);

  return (
    <>
      <style>{`
        .pms {
          background: #ffffff;
          padding: 4rem 0 0;
          overflow: hidden;
        }
        .pms__inner {
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 1.5rem;
        }
        .pms__eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-family: 'Mulish', sans-serif;
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #2a9fa4;
          margin-bottom: 1.1rem;
        }
        .pms__eyebrow::before,
        .pms__eyebrow::after {
          content: '';
          display: block;
          width: 28px;
          height: 1.5px;
          background: #45b8bc;
          opacity: 0.6;
        }
        .pms__heading {
          font-family: 'Nunito', sans-serif;
          font-size: clamp(2rem, 4.5vw, 3.2rem);
          font-weight: 800;
          line-height: 1.08;
          letter-spacing: -0.03em;
          color: #101c1f;
          margin: 0 0 0.85rem;
          position: relative;
        }
        .pms__heading em {
          font-style: normal;
          color: #2a9fa4;
          position: relative;
        }
        .pms__heading em::after {
          content: '';
          position: absolute;
          left: 0;
          bottom: -3px;
          width: 100%;
          height: 3px;
          background: linear-gradient(90deg, #2a9fa4, #7dd0d2);
          border-radius: 2px;
        }
        .pms__subhead {
          font-family: 'Mulish', sans-serif;
          font-size: 0.97rem;
          color: #6b8a90;
          line-height: 1.75;
          max-width: 500px;
        }

        /* ═══════════════════════════════════════════════════════════
           PRINCIPLES — premium cards
        ═══════════════════════════════════════════════════════════ */
        .pms-p {
          background: #ffffff;
          padding: 1.5rem 0 0.5rem;
          margin-bottom: 2rem;
        }
        .pms-p__header {
          margin-bottom: 2.25rem;
          padding: 0 0.25rem;
        }
        .pms-p__grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem;
        }

        .pms-pc {
          display: flex;
          flex-direction: column;
          border-radius: 16px;
          overflow: hidden;
          background: #ffffff;
          border: 1px solid #eaedee;
          box-shadow: 0 2px 8px rgba(16,28,31,0.04);
          transition: box-shadow 0.4s cubic-bezier(0.16,1,0.3,1), transform 0.4s cubic-bezier(0.16,1,0.3,1), border-color 0.4s ease;
          cursor: default;
        }
        .pms-pc:hover {
          box-shadow: 0 24px 48px rgba(16,28,31,0.14), 0 4px 14px rgba(42,159,164,0.12);
          transform: translateY(-6px);
          border-color: rgba(42,159,164,0.28);
        }

        .pms-pc__img-wrap {
          position: relative;
          width: 100%;
          aspect-ratio: 4 / 3;
          overflow: hidden;
          background: #0f3438;
          flex-shrink: 0;
        }
        .pms-pc__img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.7s cubic-bezier(0.16,1,0.3,1);
        }
        .pms-pc:hover .pms-pc__img {
          transform: scale(1.08);
        }
        .pms-pc__scrim {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(13,26,28,0.05) 0%, rgba(13,26,28,0.05) 45%, rgba(13,26,28,0.78) 100%);
          pointer-events: none;
        }
        .pms-pc__number {
          position: absolute;
          top: 12px;
          left: 14px;
          font-family: 'Nunito', sans-serif;
          font-size: 2.1rem;
          font-weight: 800;
          color: rgba(255,255,255,0.92);
          letter-spacing: -0.04em;
          line-height: 1;
          text-shadow: 0 2px 10px rgba(0,0,0,0.35);
        }
        .pms-pc__category {
          position: absolute;
          top: 16px;
          right: 14px;
          font-family: 'Mulish', sans-serif;
          font-size: 0.6rem;
          font-weight: 800;
          letter-spacing: 0.13em;
          text-transform: uppercase;
          color: #0d1a1c;
          background: rgba(255,255,255,0.92);
          backdrop-filter: blur(4px);
          padding: 5px 11px;
          border-radius: 99px;
        }

        .pms-pc__body {
          padding: 1.25rem 1.35rem 1.4rem;
          display: flex;
          flex-direction: column;
          flex: 1;
          position: relative;
        }
        .pms-pc__title {
          font-family: 'Nunito', sans-serif;
          font-size: 1rem;
          font-weight: 800;
          color: #101c1f;
          letter-spacing: -0.015em;
          line-height: 1.32;
          margin: 0 0 0.55rem;
        }
        .pms-pc__excerpt {
          font-family: 'Mulish', sans-serif;
          font-size: 0.8rem;
          color: #6b8a90;
          line-height: 1.65;
          margin: 0 0 1.1rem;
          flex: 1;
        }
        .pms-pc__foot {
          display: flex;
          align-items: center;
          gap: 10px;
          padding-top: 0.9rem;
          border-top: 1px solid #f0f4f5;
        }
        .pms-pc__foot-line {
          width: 20px;
          height: 2px;
          background: #2a9fa4;
          border-radius: 2px;
          transition: width 0.35s ease;
        }
        .pms-pc:hover .pms-pc__foot-line {
          width: 34px;
        }
        .pms-pc__foot-label {
          font-family: 'Nunito', sans-serif;
          font-size: 0.62rem;
          font-weight: 800;
          letter-spacing: 0.13em;
          text-transform: uppercase;
          color: #2a9fa4;
        }

        /* ═══════════════════════════════════════════════════════════
           MILESTONES — image-anchored editorial layout
        ═══════════════════════════════════════════════════════════ */
        .pms-m {
          background: #fafbfc;
          border-top: 1px solid #eaedee;
          padding: 5.5rem 0 4rem;
        }
        .pms-m__inner {
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 2rem;
        }
        .pms-m__header {
          margin-bottom: 3.5rem;
        }
        .pms-m__list {
          display: flex;
          flex-direction: column;
          gap: 1.75rem;
        }

        .pms-mr {
          border-radius: 18px;
          overflow: hidden;
        }

        .pms-mr__frame {
          display: grid;
          grid-template-columns: 340px 1fr;
          background: #ffffff;
          border: 1px solid #eaedee;
          border-radius: 18px;
          overflow: hidden;
          box-shadow: 0 2px 10px rgba(16,28,31,0.04);
          transition: box-shadow 0.35s ease, border-color 0.35s ease;
        }
        .pms-mr__frame--no-image {
          grid-template-columns: 1fr;
        }
        .pms-mr:hover .pms-mr__frame {
          box-shadow: 0 20px 48px rgba(16,28,31,0.10);
          border-color: rgba(42,159,164,0.22);
        }

        /* ── Visual (image) side ── */
        .pms-mr__visual {
          position: relative;
          min-height: 100%;
          background: #0f3438;
          overflow: hidden;
        }
        .pms-mr__visual-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.6s cubic-bezier(0.16,1,0.3,1);
        }
        .pms-mr:hover .pms-mr__visual-img {
          transform: scale(1.05);
        }
        .pms-mr__visual-scrim {
          position: absolute;
          inset: 0;
          background: linear-gradient(190deg, rgba(13,26,28,0.05) 0%, rgba(13,26,28,0.15) 40%, rgba(13,26,28,0.88) 100%);
        }
        .pms-mr__visual-tag {
          position: absolute;
          top: 18px;
          left: 18px;
        }
        .pms-mr__visual-meta {
          position: absolute;
          left: 20px;
          right: 20px;
          bottom: 18px;
        }
        .pms-mr__title--onimage {
          color: #ffffff;
          margin: 0.3rem 0 0;
          text-shadow: 0 2px 12px rgba(0,0,0,0.35);
        }

        /* ── Content (timeline) side ── */
        .pms-mr__content {
          padding: 1.75rem 2rem 1.75rem 2.1rem;
          display: flex;
          flex-direction: column;
        }

        .pms-mr__top-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.75rem 1.25rem;
          margin-bottom: 0.4rem;
        }

        .pms-mr__index {
          font-family: 'Nunito', sans-serif;
          font-size: 1.7rem;
          font-weight: 800;
          color: rgba(255,255,255,0.85);
          letter-spacing: -0.05em;
          line-height: 1;
        }
        .pms-mr__index--plain {
          color: rgba(42,159,164,0.25);
        }

        .pms-mr__tag {
          display: inline-flex;
          align-items: center;
          padding: 0.28rem 0.8rem;
          background: rgba(255,255,255,0.14);
          backdrop-filter: blur(6px);
          border: 1px solid rgba(255,255,255,0.25);
          border-radius: 99px;
          font-family: 'Mulish', sans-serif;
          font-size: 0.6rem;
          font-weight: 700;
          letter-spacing: 0.13em;
          text-transform: uppercase;
          color: #ffffff;
        }
        .pms-mr__frame--no-image .pms-mr__tag {
          background: rgba(42,159,164,0.08);
          border-color: rgba(42,159,164,0.18);
          color: #2a9fa4;
          backdrop-filter: none;
        }

        .pms-mr__title {
          font-family: 'Nunito', sans-serif;
          font-size: 1.18rem;
          font-weight: 800;
          color: #101c1f;
          letter-spacing: -0.02em;
          line-height: 1.28;
          margin: 0 0 1.4rem;
        }

        /* Timeline */
        .pms-mr__timeline {
          display: flex;
          flex-direction: column;
        }
        .pms-mr__stage {
          display: grid;
          grid-template-columns: 20px 1fr;
          gap: 1rem;
        }
        .pms-mr__stage-rail {
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .pms-mr__stage-dot {
          width: 11px;
          height: 11px;
          border-radius: 50%;
          background: #2a9fa4;
          border: 2px solid #ffffff;
          box-shadow: 0 0 0 2px rgba(42,159,164,0.25);
          flex-shrink: 0;
          margin-top: 2px;
        }
        .pms-mr__stage-dot--solution {
          background: #45b8bc;
          box-shadow: 0 0 0 2px rgba(69,184,188,0.25);
        }
        .pms-mr__stage-dot--impact {
          background: #0d1a1c;
          box-shadow: 0 0 0 2px rgba(13,26,28,0.18);
        }
        .pms-mr__stage-line {
          width: 1.5px;
          flex: 1;
          background: linear-gradient(180deg, rgba(42,159,164,0.35), rgba(42,159,164,0.08));
          margin: 3px 0;
          min-height: 22px;
        }
        .pms-mr__stage-body {
          padding-bottom: 1.35rem;
        }
        .pms-mr__stage:last-child .pms-mr__stage-body {
          padding-bottom: 0;
        }

        .pms-mr__row-label {
          display: block;
          font-family: 'Nunito', sans-serif;
          font-size: 0.66rem;
          font-weight: 800;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #2a9fa4;
          margin-bottom: 0.3rem;
        }
        .pms-mr__row-text {
          font-family: 'Mulish', sans-serif;
          font-size: 0.87rem;
          color: #4a6a70;
          line-height: 1.7;
          margin: 0;
        }
        .pms-mr__row-text p { margin: 0 0 0.5rem 0; }
        .pms-mr__row-text p:last-child { margin-bottom: 0; }
        .pms-mr__row-text ul,
        .pms-mr__row-text ol { margin: 0.3rem 0 0.5rem 1.5rem; }

        .pms-m__actions {
          text-align: center;
          margin-top: 2.75rem;
        }
        .pms-m__view-all {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          padding: 0 2rem;
          height: 48px;
          background: #2a9fa4;
          color: #fff;
          font-family: 'Nunito', sans-serif;
          font-size: 0.8rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          text-decoration: none;
          border-radius: 4px;
          border: none;
          cursor: pointer;
          transition: background 0.22s ease, box-shadow 0.22s ease, transform 0.22s ease;
        }
        .pms-m__view-all:hover {
          background: #217f85;
          box-shadow: 0 12px 40px rgba(42, 159, 164, 0.38);
          transform: translateY(-2px);
          color: #fff;
        }
        .pms-m__view-all:active { transform: scale(0.985); }
        .pms-m__arrow { width: 18px; height: 18px; flex-shrink: 0; transition: transform 0.22s ease; }
        .pms-m__view-all:hover .pms-m__arrow { transform: translateX(4px); }

        /* ═══════════════════════════════════════════════════════════
           RESPONSIVE
        ═══════════════════════════════════════════════════════════ */
        @media (max-width: 1024px) {
          .pms-p__grid { grid-template-columns: repeat(2, 1fr); gap: 1.25rem; }
          .pms-mr__frame { grid-template-columns: 280px 1fr; }
        }

        @media (max-width: 820px) {
          .pms-mr__frame {
            grid-template-columns: 1fr;
          }
          .pms-mr__visual {
            aspect-ratio: 16 / 9;
            min-height: unset;
          }
          .pms-mr__content {
            padding: 1.5rem 1.5rem 1.6rem;
          }
        }

        @media (max-width: 600px) {
          .pms { padding: 3rem 0 0; }
          .pms__inner { padding: 0 1.1rem; }
          .pms-m__inner { padding: 0 1.1rem; }

          /* Principles → stacked single column, image ratio widened */
          .pms-p { padding: 1.25rem 0 0.25rem; margin-bottom: 1.5rem; }
          .pms-p__header { margin-bottom: 1.75rem; }
          .pms-p__grid { grid-template-columns: 1fr; gap: 1.1rem; }
          .pms-pc { border-radius: 14px; }
          .pms-pc__img-wrap { aspect-ratio: 16 / 10; }
          .pms-pc__number { font-size: 1.9rem; top: 10px; left: 12px; }
          .pms-pc__category { top: 13px; right: 12px; font-size: 0.58rem; padding: 4px 10px; }
          .pms-pc__body { padding: 1.1rem 1.15rem 1.25rem; }
          .pms-pc__title { font-size: 0.98rem; }
          .pms-pc__excerpt { font-size: 0.8rem; }

          /* Milestones → tighter, image on top, timeline flows below */
          .pms-m { padding: 3.5rem 0 3rem; }
          .pms-m__header { margin-bottom: 2.25rem; }
          .pms-m__list { gap: 1.25rem; }
          .pms-mr__frame { border-radius: 14px; }
          .pms-mr__visual { aspect-ratio: 16 / 11; }
          .pms-mr__visual-meta { left: 16px; right: 16px; bottom: 14px; }
          .pms-mr__index { font-size: 1.4rem; }
          .pms-mr__title--onimage { font-size: 1rem; }
          .pms-mr__content { padding: 1.35rem 1.25rem 1.5rem; }
          .pms-mr__title { font-size: 1.05rem; margin-bottom: 1.15rem; }
          .pms-mr__stage-body { padding-bottom: 1.1rem; }
          .pms-mr__row-text { font-size: 0.84rem; }

          .pms-m__view-all { font-size: 0.7rem; padding: 0 1.5rem; height: 42px; }
        }
      `}</style>

      <section className="pms" id="milestones" aria-labelledby="pms-heading">

        {/* ─── PRINCIPLES ─── */}
        <div className="pms__inner">
          <div className="pms-p">
            <div
              ref={pHeaderRef}
              className="pms-p__header"
              style={{
                opacity: pHeaderVisible ? 1 : 0,
                transform: pHeaderVisible ? "translateY(0)" : "translateY(20px)",
                transition: "opacity 0.65s ease, transform 0.65s ease",
              }}
            >
              <div className="pms__eyebrow">Our Approach</div>
              <h2 className="pms__heading" id="pms-heading">
                Our Translation <em>Principles</em>
              </h2>
              <p className="pms__subhead">
                The standards we hold ourselves to — across every discipline we serve.
              </p>
            </div>
            <div ref={pGridRef} className="pms-p__grid">
              {principles.map((p, i) => (
                <PrincipleCard key={p.id} p={p} index={i} visible={pGridVisible} />
              ))}
            </div>
          </div>
        </div>

        {/* ─── MILESTONES ─── */}
        <div className="pms-m">
          <div className="pms-m__inner">
            <div
              ref={mHeaderRef}
              className="pms-m__header"
              style={{
                opacity: mHeaderVisible ? 1 : 0,
                transform: mHeaderVisible ? "translateY(0)" : "translateY(20px)",
                transition: "opacity 0.65s ease, transform 0.65s ease",
              }}
            >
              <div className="pms__eyebrow">{eyebrow}</div>
              <h2 className="pms__heading" dangerouslySetInnerHTML={{ __html: title }} />
              <p className="pms__subhead">{subtitle}</p>
            </div>

            <div className="pms-m__list">
              {loading && displayedMilestones.length === 0 ? (
                <div style={{ textAlign: "center", padding: "2rem", color: "#6b8a90" }}>
                  Loading milestones…
                </div>
              ) : error ? (
                <div style={{ textAlign: "center", padding: "2rem", color: "#e74c3c" }}>
                  Error: {error}
                </div>
              ) : displayedMilestones.length > 0 ? (
                displayedMilestones.map((m, i) => (
                  <MilestoneRow key={m.id} m={m} index={i} />
                ))
              ) : (
                <div style={{ textAlign: "center", padding: "2rem", color: "#6b8a90" }}>
                  No milestones available yet.
                </div>
              )}
            </div>

            {showSeeMore && viewAllLink && (
              <div className="pms-m__actions">
                <Link to={viewAllLink} className="pms-m__view-all">
                  {viewAllLabel}
                  <ArrowIcon />
                </Link>
              </div>
            )}
          </div>
        </div>

      </section>
    </>
  );
}