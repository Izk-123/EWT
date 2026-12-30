import { useEffect, useState, useCallback } from "react";
import HeroImage      from "../../assets/images/HomePage/HeroImage.jpg";
import TranslationImg from "../../assets/images/ServicesPage/translation.jpg";
import ConferenceImg  from "../../assets/images/ServicesPage/conference.jpg";
import SubtitlingImg  from "../../assets/images/ServicesPage/subtitling.jpg";
import CertifiedImg   from "../../assets/images/ServicesPage/certified.jpg";
import ProofreadingImg from "../../assets/images/ServicesPage/proofreading.jpg";

const slides = [
  {
    img:     HeroImage,
    kicker:  "Official Website",
    title:   "Earthwide",
    name:    "Translations®",
    tagline: "Transcending any language barriers!",
  },
  {
    img:     TranslationImg,
    kicker:  "Translation Services",
    title:   "Translation across",
    name:    "50+ language pairs",
    tagline: "Wherever your audience is.",
  },
  {
    img:     ConferenceImg,
    kicker:  "Interpretation & Live Streaming",
    title:   "Real-time interpretation",
    name:    "and live streaming",
    tagline: "So every delegate follows every word, live.",
  },
  {
    img:     SubtitlingImg,
    kicker:  "Subtitling",
    title:   "Professional",
    name:    "subtitles",
    tagline: "From corporate videos to documentaries, we make every word land with your audience.",
  },
  {
    img:     CertifiedImg,
    kicker:  "Certified Translations",
    title:   "Formal declaration",
    name:    "of accuracy",
    tagline: "Accepted by courts, government agencies, universities, and international institutions worldwide.",
  },
  {
    img:     ProofreadingImg,
    kicker:  "Proofreading",
    title:   "Proofreading to check",
    name:    "all content",
    tagline: "To catch inconsistencies, style issues, and errors before they reach your audience.",
  },
]

export default function HeroSection() {
  const [current, setCurrent] = useState(0)
  const [loaded,  setLoaded]  = useState(false)
  const [fading,  setFading]  = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 80)
    return () => clearTimeout(t)
  }, [])

  const goTo = useCallback((idx) => {
    setFading(true)
    setTimeout(() => {
      setCurrent(idx)
      setFading(false)
    }, 400)
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      goTo((current + 1) % slides.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [current, goTo])

  const slide = slides[current]

  return (
    <>
      <style>{`
        /* ─── Reset & shell ─────────────────────────────────── */
        .h {
          position: relative;
          width: 100%;
          height: 88svh;
          min-height: 500px;
          max-height: 800px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        /* ─── Image ──────────────────────────────────────────── */
        .h__img {
          position: absolute;
          inset: 0;
          z-index: 0;
        }
        .h__img img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: 60% center;
          display: block;
          transition: opacity 0.4s ease;
        }
        .h__img--fading img { opacity: 0; }

        /* ─── Single directional dark wash ───────────────────── */
        .h__wash {
          position: absolute;
          inset: 0;
          z-index: 1;
          background:
            linear-gradient(
              to right,
              rgba(8, 22, 26, 0.97) 0%,
              rgba(8, 22, 26, 0.82) 38%,
              rgba(8, 22, 26, 0.35) 62%,
              rgba(8, 22, 26, 0.0)  100%
            ),
            linear-gradient(
              to top,
              rgba(8, 22, 26, 0.70) 0%,
              transparent 40%
            );
        }

        /* ─── Content ─────────────────────────────────────────── */
        .h__body {
          position: relative;
          z-index: 10;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          flex: 1;
          padding: 0 clamp(1.5rem, 7vw, 7rem) clamp(3.5rem, 8vh, 6rem);
          max-width: 2000px;
        }

        /* ─── Slide text fade ─────────────────────────────────── */
        .h__slide-text {
          transition: opacity 0.4s ease;
        }
        .h__slide-text--fading { opacity: 0; }

        /* ─── Thin rule above headline ───────────────────────── */
        .h__rule {
          display: block;
          width: 36px;
          height: 1.5px;
          background: var(--color-teal-400);
          margin-bottom: 1.6rem;
          opacity: 0;
          transform: scaleX(0);
          transform-origin: left;
          transition: opacity 0.4s ease 0.2s, transform 0.6s cubic-bezier(0.16,1,0.3,1) 0.2s;
        }
        .h__rule--in {
          opacity: 1;
          transform: scaleX(1);
        }

        /* ─── Kicker ──────────────────────────────────────────── */
        .h__kicker {
          font-family: var(--font-family-body);
          font-size: clamp(0.65rem, 1.4vw, 0.72rem);
          font-weight: var(--font-weight-semibold);
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: var(--color-teal-400);
          margin: 0 0 1.1rem;
          opacity: 0;
          transform: translateY(10px);
          transition: opacity 0.5s ease 0.35s, transform 0.5s ease 0.35s;
        }
        .h__kicker--in {
          opacity: 1;
          transform: none;
        }

        /* ─── Headline ─────────────────────────────────────────── */
        .h__title {
          font-family: var(--font-family-heading);
          font-size: clamp(2.6rem, 7.5vw, 5.8rem);
          font-weight: var(--font-weight-extrabold);
          line-height: 1.0;
          letter-spacing: -0.03em;
          color: #fff;
          margin: 0 0 0.15em;
          opacity: 0;
          transform: translateY(22px);
          transition: opacity 0.7s ease 0.45s, transform 0.7s cubic-bezier(0.16,1,0.3,1) 0.45s;
        }
        .h__title--in {
          opacity: 1;
          transform: none;
        }
        .h__title-name {
          display: block;
          color: var(--color-teal-400);
        }
        .h__trademark {
          font-size: 0.38em;
          font-weight: var(--font-weight-semibold);
          vertical-align: super;
          margin-left: 0.08em;
        }

        /* ─── Tagline ──────────────────────────────────────────── */
        .h__tagline {
          font-family: Georgia, "Times New Roman", serif;
          font-style: italic;
          font-size: clamp(1.05rem, 2.5vw, 1.35rem);
          font-weight: 400;
          color: rgba(255, 255, 255, 0.62);
          letter-spacing: 0.01em;
          margin: 0 0 2.8rem;
          opacity: 0;
          transform: translateY(14px);
          transition: opacity 0.6s ease 0.65s, transform 0.6s ease 0.65s;
        }
        .h__tagline--in {
          opacity: 1;
          transform: none;
        }

        /* ─── CTA ──────────────────────────────────────────────── */
        .h__cta {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          align-self: flex-start;
          padding: 0 2.25rem;
          height: 52px;
          background: var(--color-teal-500);
          color: #fff;
          font-family: var(--font-family-heading);
          font-size: 0.8rem;
          font-weight: var(--font-weight-bold);
          letter-spacing: 0.14em;
          text-transform: uppercase;
          text-decoration: none;
          border-radius: 4px;
          border: none;
          cursor: pointer;
          opacity: 0;
          transform: translateY(10px);
          transition:
            opacity      0.6s ease 0.82s,
            transform    0.6s ease 0.82s,
            background   0.22s ease 0s,
            box-shadow   0.22s ease 0s;
        }
        .h__cta--in {
          opacity: 1;
          transform: none;
        }
        .h__cta:hover {
          background: var(--color-teal-600);
          box-shadow: 0 12px 40px rgba(42, 159, 164, 0.38);
          color: #fff;
        }
        .h__cta:active { transform: scale(0.985); }
        .h__cta-arrow {
          width: 18px; height: 18px; flex-shrink: 0;
          transition: transform 0.22s ease;
        }
        .h__cta:hover .h__cta-arrow { transform: translateX(4px); }

        /* ─── Dots ─────────────────────────────────────────────── */
        .h__dots {
          position: absolute;
          bottom: 2rem;
          left: clamp(1.5rem, 7vw, 7rem);
          z-index: 10;
          display: flex;
          gap: 8px;
          align-items: center;
          opacity: 0;
          animation: h-fadein 0.8s ease 1.5s forwards;
        }
        .h__dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: rgba(255,255,255,0.28);
          border: none; cursor: pointer; padding: 0;
          transition: background 0.3s ease, transform 0.3s ease;
        }
        .h__dot--active {
          background: var(--color-teal-400);
          transform: scale(1.4);
        }

        /* ─── Scroll nudge ─────────────────────────────────────── */
        .h__scroll {
          position: absolute;
          bottom: 2rem;
          left: 50%;
          transform: translateX(-50%);
          z-index: 10;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 7px;
          pointer-events: none;
          opacity: 0;
          animation: h-fadein 0.8s ease 1.5s forwards;
        }
        .h__scroll-mouse {
          width: 22px; height: 34px;
          border: 1.5px solid rgba(255, 255, 255, 0.22);
          border-radius: 11px;
          position: relative;
        }
        .h__scroll-mouse::after {
          content: '';
          position: absolute;
          top: 6px; left: 50%;
          transform: translateX(-50%);
          width: 3px; height: 6px;
          background: rgba(255,255,255,0.45);
          border-radius: 2px;
          animation: h-scroll 1.8s ease-in-out infinite;
        }
        .h__scroll-label {
          font-family: var(--font-family-body);
          font-size: 0.6rem;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.28);
        }

        @keyframes h-scroll {
          0%   { opacity: 0.8; transform: translateX(-50%) translateY(0); }
          60%  { opacity: 0;   transform: translateX(-50%) translateY(10px); }
          100% { opacity: 0;   transform: translateX(-50%) translateY(10px); }
        }
        @keyframes h-fadein { to { opacity: 1; } }

        /* ─── Responsive ───────────────────────────────────────── */
        @media (max-width: 600px) {
          .h__img img { object-position: 70% center; }
          .h__wash {
            background:
              linear-gradient(
                to right,
                rgba(8, 22, 26, 0.96) 0%,
                rgba(8, 22, 26, 0.88) 50%,
                rgba(8, 22, 26, 0.55) 100%
              ),
              linear-gradient(
                to top,
                rgba(8, 22, 26, 0.80) 0%,
                transparent 45%
              );
          }
          .h__scroll { display: none; }
        }
        @media (min-width: 1024px) {
          .h__body {
            justify-content: flex-end;
            padding-bottom: clamp(3.5rem, 7vh, 5.5rem);
          }
        }
      `}</style>

      <section className="h" aria-label="Earthwide Translations — Hero">

        {/* Photo */}
        <div className={`h__img${fading ? ' h__img--fading' : ''}`}>
          <img
            src={slide.img}
            alt="Earthwide Translations"
            loading="eager"
            fetchPriority="high"
          />
        </div>

        {/* Directional wash */}
        <div className="h__wash" aria-hidden="true" />

        {/* Copy */}
        <div className="h__body">
          <span className={`h__rule${loaded ? " h__rule--in" : ""}`} aria-hidden="true" />

          <div className={`h__slide-text${fading ? ' h__slide-text--fading' : ''}`}>
            <p className={`h__kicker${loaded ? " h__kicker--in" : ""}`}>
              {slide.kicker}
            </p>

            <h1 className={`h__title${loaded ? " h__title--in" : ""}`}>
              {slide.title}
              <span className="h__title-name">
                {slide.name.includes('®') ? (
                  <>
                    {slide.name.replace('®', '')}
                    <span className="h__trademark">®</span>
                  </>
                ) : (
                  slide.name
                )}
              </span>
            </h1>

            <p className={`h__tagline${loaded ? " h__tagline--in" : ""}`}>
              {slide.tagline}
            </p>
          </div>

          <a
            href="/contact"
            className={`h__cta${loaded ? " h__cta--in" : ""}`}
          >
            Request a Quote
            <svg className="h__cta-arrow" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path
                d="M3.5 9h11M10 4.5l4.5 4.5L10 13.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>

        {/* Dots */}
        <div className="h__dots" aria-hidden="true">
          {slides.map((_, i) => (
            <button
              key={i}
              className={`h__dot${i === current ? ' h__dot--active' : ''}`}
              onClick={() => goTo(i)}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>

        {/* Scroll nudge */}
        <div className="h__scroll" aria-hidden="true">
          <div className="h__scroll-mouse" />
          <span className="h__scroll-label">Scroll</span>
        </div>

      </section>
    </>
  );
}