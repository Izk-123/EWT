import { useEffect, useRef, useState } from 'react'
import globeImg from '../../assets/images/ClientsPage/globe.jpg'
import audiobeeImg from '../../assets/images/ClientsPage/audiobee.jpg'
import caremalawiImg from '../../assets/images/ClientsPage/caremalawi.png'
import carveAfricaImg from '../../assets/images/ClientsPage/carveAfrica.webp'
import conferenceImg from '../../assets/images/ClientsPage/Conference.png'
import duxtranslationsImg from '../../assets/images/ClientsPage/duxtranslations.jpg'
import ealsImg from '../../assets/images/ClientsPage/eals.png'
import gotranscriptImg from '../../assets/images/ClientsPage/gotranscript.png'
import gtiImg from '../../assets/images/ClientsPage/gti.jpg'
import gwcImg from '../../assets/images/ClientsPage/gwc.png'
import illuminAidImg from '../../assets/images/ClientsPage/IlluminAid.png'
import learningequalityImg from '../../assets/images/ClientsPage/learningequality.png'
import lionbridgeImg from '../../assets/images/ClientsPage/lionbridge.png'
import provisualmwImg from '../../assets/images/ClientsPage/provisualmw.jpg'
import prozImg from '../../assets/images/ClientsPage/proz.webp'
import pyxusImg from '../../assets/images/ClientsPage/pyxus.jpg'
import pyxusLogoImg from '../../assets/images/ClientsPage/Pyxus_Logo.jpg'
import sanofiImg from '../../assets/images/ClientsPage/Sanofi.png'
import signanthealthImg from '../../assets/images/ClientsPage/signanthealth.png'
import smiletrainImg from '../../assets/images/ClientsPage/smiletrain.png'
import translatorsImg from '../../assets/images/ClientsPage/translators.png'
import unicefImg from '../../assets/images/ClientsPage/unicef.png'
import vicenewsImg from '../../assets/images/ClientsPage/vicenews.png'
import wordlightImg from '../../assets/images/ClientsPage/wordlight.jpg'

// Platform logo for the ProZ rating card.
// Google's logo is now rendered as an inline SVG below, so no image file is needed for it.
import prozLogoImg from '../../assets/images/ClientsPage/proz.webp'

function useCountUp(target, duration = 1800, startFrom = 0) {
  const [count, setCount] = useState(startFrom)
  const ref = useRef(null)
  const timerRef = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          clearInterval(timerRef.current)
          setCount(startFrom)
          const steps = 60
          const increment = (target - startFrom) / steps
          let current = startFrom
          let step = 0
          timerRef.current = setInterval(() => {
            step++
            current += increment
            if (step >= steps) { setCount(target); clearInterval(timerRef.current) }
            else setCount(Math.round(current))
          }, duration / steps)
        } else {
          clearInterval(timerRef.current)
          setCount(startFrom)
        }
      },
      { threshold: 0.3 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => { observer.disconnect(); clearInterval(timerRef.current) }
  }, [target, duration, startFrom])

  return { count, ref }
}

function useCountUpFloat(target, duration = 1200, startFrom = 0) {
  const [count, setCount] = useState(startFrom)
  const ref = useRef(null)
  const timerRef = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          clearInterval(timerRef.current)
          setCount(startFrom)
          const steps = 60
          const increment = (target - startFrom) / steps
          let current = startFrom
          let step = 0
          timerRef.current = setInterval(() => {
            step++
            current += increment
            if (step >= steps) { setCount(target); clearInterval(timerRef.current) }
            else setCount(parseFloat(current.toFixed(1)))
          }, duration / steps)
        } else {
          clearInterval(timerRef.current)
          setCount(startFrom)
        }
      },
      { threshold: 0.3 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => { observer.disconnect(); clearInterval(timerRef.current) }
  }, [target, duration, startFrom])

  return { count, ref }
}

function useFadeIn(threshold = 0.15) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true) },
      { threshold }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [threshold])
  return { ref, visible }
}

function FadeIn({ children, delay = 0, className = '' }) {
  const { ref, visible } = useFadeIn()
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(28px)',
        transition: `opacity 0.55s ease ${delay}ms, transform 0.55s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  )
}

function StatCard({ num, lbl, startFrom = 0, suffix = '' }) {
  const target = parseInt(num.replace(/\D/g, ''))
  const { count, ref } = useCountUp(target, 1600, startFrom)
  return (
    <div ref={ref} className="clients-stat">
      <span className="clients-stat__num">{count}{suffix}</span>
      <span className="clients-stat__lbl">{lbl}</span>
    </div>
  )
}

function AnimatedStars({ total = 5 }) {
  const [filled, setFilled] = useState(0)
  const ref = useRef(null)
  const timerRef = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setFilled(0)
          let i = 0
          timerRef.current = setInterval(() => {
            i++
            setFilled(i)
            if (i >= total) clearInterval(timerRef.current)
          }, 180)
        } else {
          clearInterval(timerRef.current)
          setFilled(0)
        }
      },
      { threshold: 0.3 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => { observer.disconnect(); clearInterval(timerRef.current) }
  }, [total])

  return (
    <div ref={ref} className="flex gap-1 justify-center">
      {Array.from({ length: total }).map((_, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className="w-7 h-7"
          style={{
            fill: i < filled ? '#FBBF24' : 'rgba(255,255,255,0.2)',
            stroke: i < filled ? '#FBBF24' : 'rgba(255,255,255,0.3)',
            strokeWidth: 1,
            transition: 'fill 0.2s ease, stroke 0.2s ease',
          }}
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
      ))}
    </div>
  )
}

// Inline Google "G" logo — colorful, no image file needed.
function GoogleLogo() {
  return (
    <svg width="32" height="32" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
      <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
      <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
      <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
    </svg>
  )
}

function RatingCard({ logo, logoAlt, href, score, label, desc, delay = 0 }) {
  const { count, ref } = useCountUpFloat(score, 1200, 0)
  const { ref: fadeRef, visible } = useFadeIn()

  const combinedRef = (el) => {
    ref.current = el
    fadeRef.current = el
  }

  return (
    <div
      ref={combinedRef}
      className="rating-card"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(28px)',
        transition: `opacity 0.55s ease ${delay}ms, transform 0.55s ease ${delay}ms`,
      }}
    >
      <div className="rating-card__logo">
        {typeof logo === 'string'
          ? <img src={logo} alt={logoAlt} style={{ height: '32px', width: 'auto', objectFit: 'contain' }} />
          : logo}
      </div>
      <AnimatedStars total={5} />
      <div className="rating-card__score">{count.toFixed(1)}</div>
      <div className="rating-card__label">{label}</div>
      <p className="font-sans text-xs text-white/70 leading-relaxed text-center mt-1">{desc}</p>
      <a href={href} target="_blank" rel="noopener noreferrer" className="rating-card__btn">
        View Profile ↗
      </a>
    </div>
  )
}

export default function ClientsPage() {
  const logos = [
    { src: audiobeeImg,         alt: "Audio Bee"              },
    { src: caremalawiImg,       alt: "CARE Malawi"            },
    { src: carveAfricaImg,      alt: "Carve Africa"           },
    { src: conferenceImg,       alt: "Conference"             },
    { src: duxtranslationsImg,  alt: "Dux Translations"       },
    { src: ealsImg,             alt: "EALS"                   },
    { src: gotranscriptImg,     alt: "GoTranscript"           },
    { src: gtiImg,              alt: "GTI"                    },
    { src: gwcImg,              alt: "GWC"                    },
    { src: illuminAidImg,       alt: "IlluminAid"             },
    { src: learningequalityImg, alt: "Learning Equality"      },
    { src: lionbridgeImg,       alt: "Lionbridge"             },
    { src: provisualmwImg,      alt: "Pro Visual MW Films"    },
    { src: prozImg,             alt: "ProZ"                   },
    { src: pyxusImg,            alt: "Pyxus"                  },
    { src: pyxusLogoImg,        alt: "Pyxus Agriculture"      },
    { src: sanofiImg,           alt: "Sanofi"                 },
    { src: signanthealthImg,    alt: "Signant Health"         },
    { src: smiletrainImg,       alt: "Smile Train"            },
    { src: translatorsImg,      alt: "Translators"            },
    { src: unicefImg,           alt: "UNICEF"                 },
    { src: vicenewsImg,         alt: "Vice News"              },
    { src: wordlightImg,        alt: "WordLights Translation" },
  ]
  const doubled = [...logos, ...logos]

  const sectors = [
    { icon: <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>, title: "NGOs & Development",  desc: "Supporting humanitarian missions with accurate multilingual communication across Africa and beyond.", color: 'sector-teal' },
    { icon: <><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></>,                                                                                                   title: "Health & Medical",    desc: "Delivering precise translations for clinical trials, health campaigns, and medical documentation.",  color: 'sector-blue' },
    { icon: <><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></>,  title: "Media & Broadcasting",desc: "Subtitling, live-streaming support, and news translations for global media organizations.",            color: 'sector-mint' },
    { icon: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></>,                                                                                  title: "Legal & Corporate",   desc: "Accurate legal document translations and corporate communication for businesses and institutions.",  color: 'sector-teal' },
  ]

  return (
    <>
      <style>{`
        .clients-page * { box-sizing: border-box; margin: 0; padding: 0; }
        .clients-page { width: 100%; font-family: var(--font-family-body); background: var(--color-bg-page); }

        /* ── Hero ── */
        .clients-hero {
          position: relative;
          background: url('${globeImg}') center center / cover no-repeat;
          padding: 72px 40px 60px;
          text-align: center;
          overflow: hidden;
        }
        .clients-hero::before {
          content: '';
          position: absolute; inset: 0;
          background: linear-gradient(160deg, rgba(10,74,80,0.97) 0%, rgba(13,110,110,0.75) 50%, rgba(10,138,122,0.45) 100%);
        }
        .clients-hero__eyebrow, .clients-hero h1, .clients-hero__sub { position: relative; z-index: 1; }

        .hero-eyebrow { opacity: 0; transform: translateY(12px); animation: fadeUp 0.55s ease 0.1s forwards; }
        .hero-h1      { opacity: 0; transform: translateY(18px); animation: fadeUp 0.65s ease 0.25s forwards; }
        .hero-sub     { opacity: 0; transform: translateY(14px); animation: fadeUp 0.55s ease 0.45s forwards; }
        @keyframes fadeUp { to { opacity: 1; transform: translateY(0); } }

        .clients-hero__eyebrow {
          display: inline-flex; align-items: center; gap: 12px;
          font-family: var(--font-family-heading);
          font-size: 11px; font-weight: 700;
          letter-spacing: 0.14em; text-transform: uppercase;
          color: #7ee8d8; margin-bottom: 24px;
        }
        .clients-hero__eyebrow::before, .clients-hero__eyebrow::after {
          content: ''; display: block; width: 28px; height: 1.5px; background: #7ee8d8; border-radius: 2px;
        }
        .clients-hero h1 {
          font-family: var(--font-family-heading);
          font-size: clamp(2.4rem, 5.5vw, 5.8rem);
          font-weight: 800; color: #fff;
          line-height: 1.1; letter-spacing: -0.03em;
          max-width: 1000px; margin: 0 auto 20px;
        }
        .clients-hero h1 em { font-style: normal; color: #7ee8d8; }
        .clients-hero__sub {
          font-family: var(--font-family-body);
          font-size: 16px; color: rgba(255,255,255,0.78);
          max-width: 600px; margin: 0 auto; line-height: 1.75;
        }

        /* ── Stats ── */
        .clients-stats {
          background: #fff;
          padding: 48px 40px;
          display: flex; flex-wrap: wrap; justify-content: center; gap: 24px;
          border-bottom: 1px solid #d9f2f2;
        }
        .clients-stat {
          display: flex; flex-direction: column; align-items: center;
          gap: 8px; padding: 24px 40px;
          border-radius: 16px;
          background: linear-gradient(135deg, #f0fafa, #ffffff);
          position: relative;
        }
        .clients-stat::before {
          content: '';
          position: absolute; inset: 0; border-radius: 16px; padding: 1px;
          background: linear-gradient(135deg, #b3e5e6, #d9f2f2, #b3e5e6);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none;
        }
        .clients-stat__num {
          font-family: var(--font-family-heading);
          font-size: 2.5rem; font-weight: 800;
          display: block; line-height: 1; color: var(--color-teal-600);
        }
        .clients-stat__lbl {
          font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase;
          color: var(--color-text-muted); display: block; font-weight: 600;
        }

        /* ── Ratings ── */
        .ratings-section {
          position: relative;
          padding: 80px 40px;
          background: linear-gradient(160deg, #0a3d42 0%, #0d6e6e 60%, #1a6168 100%);
          overflow: hidden;
        }
        .ratings-section::before {
          content: '';
          position: absolute; inset: 0;
          background: radial-gradient(ellipse 60% 50% at 80% 20%, rgba(78,205,196,0.12) 0%, transparent 60%),
                      radial-gradient(ellipse 40% 40% at 20% 80%, rgba(42,159,164,0.1) 0%, transparent 60%);
          pointer-events: none;
        }

        /* ratings inner wrapper — always centered */
        .ratings-inner {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .ratings-grid {
          display: grid;
          grid-template-columns: repeat(2, 300px);
          gap: 24px;
          margin-top: 40px;
        }
        @media (max-width: 680px) {
          .ratings-grid {
            grid-template-columns: 1fr;
            width: 100%;
            max-width: 340px;
          }
        }

        .rating-card {
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 20px;
          padding: 36px 28px;
          text-align: center;
          display: flex; flex-direction: column; align-items: center; gap: 14px;
          backdrop-filter: blur(4px);
          transition: background 0.25s ease, transform 0.25s ease, box-shadow 0.25s ease;
          text-decoration: none;
          color: inherit;
        }
        .rating-card:hover {
          background: rgba(255,255,255,0.13);
          transform: translateY(-4px);
          box-shadow: 0 12px 40px rgba(0,0,0,0.2);
        }
        .rating-card__logo {
          font-family: var(--font-family-heading);
          font-size: 1.1rem; font-weight: 800;
          color: #7ee8d8; letter-spacing: -0.02em;
          display: flex; align-items: center; justify-content: center;
        }
        .rating-card__score {
          font-family: var(--font-family-heading);
          font-size: 3rem; font-weight: 800;
          color: #fff; line-height: 1;
        }
        .rating-card__label {
          font-size: 11px; font-weight: 600;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: rgba(255,255,255,0.55);
        }
        .rating-card__btn {
          display: inline-flex; align-items: center; gap: 6px;
          margin-top: 6px;
          padding: 9px 20px;
          border-radius: 999px;
          border: 1.5px solid rgba(255,255,255,0.3);
          background: rgba(255,255,255,0.05);
          color: #7ee8d8;
          font-family: var(--font-family-heading);
          font-size: 12px; font-weight: 700; letter-spacing: 0.03em;
          text-decoration: none;
          transition: background 0.2s ease, border-color 0.2s ease, transform 0.15s ease;
        }
        .rating-card__btn:hover {
          background: rgba(126,232,216,0.12);
          border-color: #7ee8d8;
          transform: translateY(-1px);
        }

        /* ── Intro ── */
        .clients-intro {
          padding: 48px 40px 24px;
          background: #fff;
          text-align: center;
        }
        .clients-intro__inner { max-width: 1160px; margin: 0 auto; text-align: center; }

        /* ── Marquee ── */
        .clients-marquee-section { padding: 24px 0 48px; background: #fff; overflow: hidden; }
        .clients-marquee-section__label {
          font-family: var(--font-family-heading);
          font-size: 11px; font-weight: 700; letter-spacing: 0.13em;
          text-transform: uppercase; color: var(--color-teal-500);
          text-align: center; margin-bottom: 40px;
        }
        .clients-marquee-track {
          display: flex; width: max-content;
          animation: marquee-scroll 40s linear infinite;
        }
        .clients-marquee-track:hover { animation-play-state: paused; }
        @keyframes marquee-scroll {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .clients-logo-item {
          display: flex; align-items: center; justify-content: center;
          width: 180px; height: 90px; flex-shrink: 0;
          margin: 0 20px; background: #fff;
          border-radius: 14px; padding: 16px; position: relative;
          transition: box-shadow 0.2s, transform 0.2s;
        }
        .clients-logo-item::before {
          content: '';
          position: absolute; inset: 0; border-radius: 14px; padding: 1px;
          background: linear-gradient(135deg, #b3e5e6, #d9f2f2, #b3e5e6);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none;
        }
        .clients-logo-item:hover { box-shadow: 0 6px 24px rgba(42,159,164,0.13); transform: translateY(-3px); }
        .clients-logo-item img { max-width: 100%; max-height: 56px; object-fit: contain; filter: grayscale(30%); transition: filter 0.2s; }
        .clients-logo-item:hover img { filter: grayscale(0%); }

        /* ── Sectors ── */
        .clients-sectors {
          position: relative;
          padding: 72px 40px;
          background: #f8fffe;
          overflow: hidden;
        }
        .clients-sectors::before {
          content: '';
          position: absolute;
          top: -120px; right: -120px;
          width: 400px; height: 400px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(42,159,164,0.08) 0%, transparent 70%);
          pointer-events: none;
        }
        .clients-sectors::after {
          content: '';
          position: absolute;
          bottom: -80px; left: -80px;
          width: 300px; height: 300px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(78,205,196,0.07) 0%, transparent 70%);
          pointer-events: none;
        }
        .clients-sectors__inner { max-width: 1160px; margin: 0 auto; position: relative; z-index: 1; }
        .clients-sectors__grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
        }
        @media (max-width: 900px) { .clients-sectors__grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 560px) { .clients-sectors__grid { grid-template-columns: 1fr; } }

        .sector-card {
          border-radius: 18px;
          padding: 28px 24px;
          display: flex; flex-direction: column; gap: 12px;
          transition: transform 0.25s ease, box-shadow 0.25s ease;
          position: relative; overflow: hidden;
        }
        .sector-card:hover { transform: translateY(-5px); box-shadow: 0 16px 48px rgba(0,0,0,0.1); }

        .sector-teal { background: linear-gradient(135deg, #e0f7f7 0%, #f0fafa 100%); border: 1px solid #b3e5e6; }
        .sector-teal .sector-card__icon { background: #2a9fa4; color: #fff; }
        .sector-teal h3 { color: #0d6e6e; }
        .sector-teal p  { color: #4a6970; }

        .sector-blue { background: linear-gradient(135deg, #e8f4fd 0%, #f0f8ff 100%); border: 1px solid #bee3f8; }
        .sector-blue .sector-card__icon { background: #2b6cb0; color: #fff; }
        .sector-blue h3 { color: #1a365d; }
        .sector-blue p  { color: #4a5568; }

        .sector-mint { background: linear-gradient(135deg, #e6fffa 0%, #f0fff4 100%); border: 1px solid #81e6d9; }
        .sector-mint .sector-card__icon { background: #2ebdb4; color: #fff; }
        .sector-mint h3 { color: #065f46; }
        .sector-mint p  { color: #3d6b5e; }

        .sector-card__icon {
          width: 46px; height: 46px; border-radius: 12px;
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .sector-card__icon svg { width: 22px; height: 22px; stroke: currentColor; fill: none; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
        .sector-card h3 { font-family: 'Nunito', sans-serif; font-size: 14px; font-weight: 700; line-height: 1.3; }
        .sector-card p  { font-size: 13px; line-height: 1.75; }

        /* ── CTA ── */
        .clients-cta { background: linear-gradient(135deg, #0a5e62 0%, var(--color-teal-600) 100%); padding: 72px 40px; text-align: center; }
        .clients-cta__btns { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; }
        .clients-cta__btn-primary {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 13px 30px; background: #fff; color: #0a5e62;
          border-radius: 999px; font-family: var(--font-family-heading);
          font-size: 13px; font-weight: 700; letter-spacing: 0.04em;
          text-decoration: none; box-shadow: 0 4px 16px rgba(0,0,0,0.15);
          transition: transform 0.15s, box-shadow 0.2s;
        }
        .clients-cta__btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(0,0,0,0.2); color: #0a5e62; }
        .clients-cta__btn-ghost {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 13px 30px; background: transparent; color: #fff;
          border-radius: 999px; font-family: var(--font-family-heading);
          font-size: 13px; font-weight: 700; letter-spacing: 0.04em;
          border: 1.5px solid rgba(255,255,255,0.55); text-decoration: none;
          transition: border-color 0.15s, background 0.15s;
        }
        .clients-cta__btn-ghost:hover { border-color: #fff; background: rgba(255,255,255,0.1); color: #fff; }

        /* ── WhatsApp ── */
        .clients-whatsapp {
          position: fixed; bottom: 1.5rem; right: 1.5rem; z-index: 500;
          display: inline-flex; align-items: center; gap: 8px;
          padding: 11px 20px; background: var(--color-teal-500); color: #fff;
          font-family: var(--font-family-heading); font-weight: 700;
          font-size: 13px; border-radius: 999px; text-decoration: none;
          box-shadow: 0 8px 32px rgba(42,159,164,0.4);
          transition: background 0.2s, transform 0.15s;
        }
        .clients-whatsapp:hover { background: var(--color-teal-600); transform: translateY(-2px); color: #fff; }
        .clients-whatsapp__dot {
          width: 8px; height: 8px; background: #4ade80;
          border-radius: 50%; flex-shrink: 0;
          animation: wa-pulse 2s ease-in-out infinite;
        }
        @keyframes wa-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.55; transform: scale(0.75); }
        }

        @media (max-width: 640px) {
          .clients-hero, .clients-intro, .clients-sectors, .clients-cta, .ratings-section { padding-left: 20px; padding-right: 20px; }
          .clients-hero { padding-top: 52px; padding-bottom: 44px; }
        }
      `}</style>

      <div className="clients-page">

        {/* ── Hero ── */}
        <section className="clients-hero">
          <div className="clients-hero__eyebrow hero-eyebrow">Our Clients</div>
          <h1 className="hero-h1">
            Trusted by organizations <em>across the globe</em>
          </h1>
          <p className="clients-hero__sub hero-sub">
            From international NGOs to global media houses, we are proud to serve a diverse
            range of organizations that rely on us for accurate, timely language solutions.
          </p>
        </section>

        {/* ── Stats ── */}
        <div className="clients-stats">
          <StatCard num="25+"  lbl="Organizations served"  suffix="+"  startFrom={0}    />
          <StatCard num="10+"  lbl="Countries represented" suffix="+"  startFrom={0}    />
          <StatCard num="2017" lbl="Serving clients since" suffix=""   startFrom={2026} />
          <StatCard num="100%" lbl="Satisfaction focus"    suffix="%"  startFrom={0}    />
        </div>

        {/* ── Ratings ── */}
        <section className="ratings-section">
          <div className="ratings-inner">
            <FadeIn>
              <p className="font-display text-xs font-bold tracking-[0.13em] uppercase text-[#7ee8d8] mb-2">
                What others say
              </p>
              <h2
                className="font-display font-extrabold leading-tight"
                style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)", letterSpacing: "-0.03em" }}
              >
                <span className="text-white">Rated highly</span>{" "}
                <span className="text-[#7ee8d8]">where it matters</span>
              </h2>
            </FadeIn>
            <div className="ratings-grid">
              <RatingCard
                logo={prozLogoImg}
                logoAlt="ProZ.com"
                href="https://www.proz.com/profile/3076954"
                score={5.0}
                label="Verified ProZ Rating"
                desc="Recognized as a trusted Language Service Provider on the world's largest translation marketplace."
                delay={0}
              />
              <RatingCard
                logo={<GoogleLogo />}
                logoAlt="Google Reviews"
                href="https://www.google.com/maps/reviews/data=!4m8!14m7!1m6!2m5!1sChZDSUhNMG9nS0VJQ0FnSURKdC1ybGFBEAE!2m1!1s0x0:0x57213e5ad94a2532!3m1!1s2@1:CIHM0ogKEICAgIDJt-rlaA%7CCgwIx8D7pQYQoNeR-QI%7C?hl=en-US"
                score={5.0}
                label="Google Business Rating"
                desc="Consistently top-rated by our clients for quality, professionalism, and timely delivery."
                delay={100}
              />
            </div>
          </div>
        </section>

        {/* ── Intro ── */}
        <section className="clients-intro">
          <div className="clients-intro__inner">
            <FadeIn>
              <p className="font-display text-xs font-bold tracking-[0.13em] uppercase text-teal-500 mb-2">
                Who we work with
              </p>
              <h2
                className="font-display font-extrabold mb-3 leading-tight"
                style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)", letterSpacing: "-0.03em" }}
              >
                <span className="text-slate-900">A network built on</span>{" "}
                <span className="text-teal-500">trust and results</span>
              </h2>
              <p style={{ fontFamily: "var(--font-family-body)", fontSize: "14px", color: "#4a6970", lineHeight: "1.78", maxWidth: "680px", margin: "0 auto", textAlign: "center" }}>
                Over the years, Earthwide Translations Ltd has built lasting relationships with
                NGOs, health institutions, media organizations, agribusiness firms, and language
                service providers across Africa and beyond. Our clients choose us for our
                commitment to quality, cultural sensitivity, and reliable delivery — every time.
              </p>
            </FadeIn>
          </div>
        </section>

        {/* ── Marquee ── */}
        <section className="clients-marquee-section">
          <p className="clients-marquee-section__label">Trusted by</p>
          <div className="clients-marquee-track">
            {doubled.map(({ src, alt }, i) => (
              <div className="clients-logo-item" key={i}>
                <img src={src} alt={alt} />
              </div>
            ))}
          </div>
        </section>

        {/* ── Sectors ── */}
        <section className="clients-sectors">
          <div className="clients-sectors__inner">
            <FadeIn>
              <p className="font-display text-xs font-bold tracking-[0.13em] uppercase text-teal-500 mb-3">
                Among the sectors we serve
              </p>
              <h2
                className="font-display font-extrabold leading-tight"
                style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)", letterSpacing: "-0.03em", marginBottom: "2.5rem" }}
              >
                <span className="text-slate-900">Some of the industries</span>{" "}
                <span className="text-teal-500">that rely on us</span>
              </h2>
            </FadeIn>
            <div className="clients-sectors__grid">
              {sectors.map(({ icon, title, desc, color }, i) => (
                <FadeIn key={title} delay={i * 80}>
                  <div className={`sector-card ${color}`}>
                    <div className="sector-card__icon"><svg viewBox="0 0 24 24">{icon}</svg></div>
                    <h3>{title}</h3>
                    <p>{desc}</p>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="clients-cta">
          <FadeIn>
            <h2
              className="font-display font-extrabold text-white mb-4 leading-tight"
              style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)", letterSpacing: "-0.03em" }}
            >
              Ready to join our network?
            </h2>
            <p style={{ fontFamily: "var(--font-family-body)", fontSize: "14px", color: "rgba(255,255,255,0.8)", maxWidth: "500px", margin: "0 auto 2rem", lineHeight: "1.75", textAlign: "center" }}>
              Let's work together to break language barriers and connect your organization with the world.
            </p>
            <div className="clients-cta__btns">
              <a href="/contact" className="clients-cta__btn-primary">Request a Quote</a>
              <a href="/services" className="clients-cta__btn-ghost">Explore Services</a>
            </div>
          </FadeIn>
        </section>

      </div>

      {/* ── WhatsApp sticky ── */}
      <a
        href="https://wa.me/265XXXXXXXXX"
        target="_blank"
        rel="noopener noreferrer"
        className="clients-whatsapp"
        aria-label="Text us on WhatsApp"
      >
        <span className="clients-whatsapp__dot" aria-hidden="true" />
        Text Us on WhatsApp
      </a>
    </>
  )
}