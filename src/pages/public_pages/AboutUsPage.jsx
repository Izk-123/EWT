import { Helmet } from 'react-helmet-async';
import { useEffect, useRef, useState } from 'react'
import heroImg from '../../assets/images/AboutPage/hero.png'
import teamImg from '../../assets/images/AboutPage/team-photo.jpg'
import visionImg from '../../assets/images/AboutPage/vision.svg'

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
          const end = target
          const steps = 60
          const increment = (end - startFrom) / steps
          let current = startFrom
          let step = 0
          timerRef.current = setInterval(() => {
            step++
            current += increment
            if (step >= steps) {
              setCount(end)
              clearInterval(timerRef.current)
            } else {
              setCount(Math.round(current))
            }
          }, duration / steps)
        } else {
          clearInterval(timerRef.current)
          setCount(startFrom)
        }
      },
      { threshold: 0.3 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => {
      observer.disconnect()
      clearInterval(timerRef.current)
    }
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

function StatItem({ num, lbl, suffix, startFrom, duration, icon }) {
  const target = parseInt(num.replace(/\D/g, ''))
  const { count, ref } = useCountUp(target, duration || 1800, startFrom || 0)

  return (
    <div ref={ref} className="stat-card flex flex-col items-center gap-3 px-10 py-8 text-center">
      <div className="stat-icon w-12 h-12 rounded-xl flex items-center justify-center mb-1">
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          {icon}
        </svg>
      </div>
      <span className="font-display text-5xl font-extrabold leading-none text-white" style={{ letterSpacing: '-0.03em' }}>
        {count}{suffix || ''}
      </span>
      <span className="font-sans text-xs font-semibold tracking-widest uppercase text-white/70">{lbl}</span>
    </div>
  )
}

export default function AboutUsPage() {
  const whyCards = [
    { title: "Proven expertise since 2017",   desc: "Over a decade of operational experience, formally established in 2021.",              icon: <><circle cx="12" cy="8" r="6"/><path d="M8.21 13.89L7 23l5-3 5 3-1.21-9.12"/></>, color: 'card-blue' },
    { title: "Global reach",                  desc: "Online agency in Malawi with a network of experienced native translators worldwide.",  icon: <><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></>, color: 'card-teal' },
    { title: "200+ languages",                desc: "African, European, Asian, and American languages covered for any communication need.", icon: <><path d="M5 8l6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/></>, color: 'card-mint' },
    { title: "Trusted partner",               desc: "NGOs, businesses, and institutions rely on us for precise multilingual communication.",icon: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>, color: 'card-teal' },
    { title: "Quality assurance",             desc: "Every project follows our principles of naturalness, accuracy, and consistency.",     icon: <><polyline points="20 6 9 17 4 12"/></>, color: 'card-mint' },
    { title: "Tight deadlines, zero excuses", desc: "We meet your deadlines without compromising quality — ever.",                         icon: <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>, color: 'card-blue' },
  ];

  const services = [
    { label: "Translation & Back-translation",      icon: <><path d="M5 8l6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/></> },
    { label: "Simultaneous interpretation",         icon: <><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8"/></> },
    { label: "Consecutive interpretation",          icon: <><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></> },
    { label: "Proofreading & subtitling",           icon: <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></> },
    { label: "Live-streaming language support",     icon: <><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"/></> },
    { label: "Audio-visual translations",           icon: <><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></> },
    { label: "Medical translations",                icon: <><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></> },
    { label: "Legal translations",                  icon: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></> },
    { label: "Technical & scientific translations", icon: <><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></> },
    { label: "News & general translations",         icon: <><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8M15 18h-5M10 6h8v4h-8z"/></> },
  ];

  const pills = [
    { label: "Timeliness",      icon: <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></> },
    { label: "Smart-working",   icon: <><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></> },
    { label: "Respect",         icon: <><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></> },
    { label: "Detail-oriented", icon: <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></> },
  ];

  return (
    <>
<Helmet>
        <title>About Us | Earthwide Translations</title>
        <meta name="description" content="Read Golden Mhura’s journey from childhood passion to founding Earthwide Translations, now serving clients in 200+ languages worldwide. Connecting businesses worldwide from Africa to the World through accurate, professional translation and localization." />
      </Helmet>


      <style>{`
        .hero-wash {
          position: absolute; inset: 0;
          background: linear-gradient(160deg,
            rgba(10,74,80,0.93) 0%,
            rgba(13,110,110,0.82) 50%,
            rgba(10,138,122,0.72) 100%
          );
        }
        .eyebrow-line::before, .eyebrow-line::after {
          content: ''; display: block; width: 28px; height: 1.5px;
          background: #7ee8d8; border-radius: 2px;
        }

        /* ── Hero text animations ── */
        .hero-eyebrow { opacity: 0; transform: translateY(12px); animation: fadeUp 0.55s ease 0.1s forwards; }
        .hero-h1      { opacity: 0; transform: translateY(18px); animation: fadeUp 0.65s ease 0.25s forwards; }
        .hero-sub     { opacity: 0; transform: translateY(14px); animation: fadeUp 0.55s ease 0.45s forwards; }
        .hero-reg     { opacity: 0; transform: translateY(10px); animation: fadeUp 0.5s ease 0.6s forwards; }
        @keyframes fadeUp {
          to { opacity: 1; transform: translateY(0); }
        }

        /* ── Stats ── */
        .stats-section {
          position: relative;
          background: linear-gradient(135deg, #0a3d42 0%, #0d6e6e 50%, #0a5e62 100%);
          padding: 36px 40px;
          overflow: hidden;
        }
        .stats-section::before {
          content: '';
          position: absolute; inset: 0;
          background: radial-gradient(ellipse 80% 60% at 50% 50%, rgba(42,159,164,0.15) 0%, transparent 70%);
          pointer-events: none;
        }
        .stats-section::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0; right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(126,232,216,0.3), transparent);
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 0;
          max-width: 1000px;
          margin: 0 auto;
          position: relative;
          z-index: 1;
        }
        @media (max-width: 768px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } }
        .stat-card { position: relative; }
        .stat-card:not(:last-child)::after {
          content: '';
          position: absolute;
          right: 0; top: 20%; bottom: 20%;
          width: 1px;
          background: rgba(255,255,255,0.12);
        }
        @media (max-width: 768px) {
          .stat-card:nth-child(2)::after { display: none; }
          .stat-card:nth-child(1), .stat-card:nth-child(2) {
            border-bottom: 1px solid rgba(255,255,255,0.12);
          }
        }
        /* Mobile centering fix: shrink section padding and rein in stat-card's px-10 so nothing bleeds off-screen */
        @media (max-width: 768px) {
          .stats-section {
            padding: 28px 16px;
          }
          .stat-card {
            padding-left: 12px !important;
            padding-right: 12px !important;
          }
        }
        .stat-icon {
          background: rgba(255,255,255,0.08);
          color: #7ee8d8;
          border: 1px solid rgba(126,232,216,0.2);
        }

        /* ── Why section ── */
        .why-section {
          position: relative;
          padding: 80px 40px;
          background: #f8fffe;
          overflow: hidden;
        }
        .why-section::before {
          content: '';
          position: absolute;
          top: -120px; right: -120px;
          width: 400px; height: 400px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(42,159,164,0.08) 0%, transparent 70%);
          pointer-events: none;
        }
        .why-section::after {
          content: '';
          position: absolute;
          bottom: -80px; left: -80px;
          width: 300px; height: 300px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(78,205,196,0.07) 0%, transparent 70%);
          pointer-events: none;
        }

        /* ── Why cards ── */
        .cards-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }
        @media (max-width: 900px) { .cards-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 560px) { .cards-grid { grid-template-columns: 1fr; } }

        .why-card {
          border-radius: 18px;
          padding: 28px 24px;
          display: flex; flex-direction: column; gap: 12px;
          transition: transform 0.25s ease, box-shadow 0.25s ease;
          position: relative; overflow: hidden;
        }
        .why-card:hover { transform: translateY(-5px); box-shadow: 0 16px 48px rgba(0,0,0,0.1); }
        .card-teal { background: linear-gradient(135deg, #e0f7f7 0%, #f0fafa 100%); border: 1px solid #b3e5e6; }
        .card-teal .why-card__icon { background: #2a9fa4; color: #fff; }
        .card-teal h3 { color: #0d6e6e; }
        .card-teal p  { color: #4a6970; }
        .card-blue { background: linear-gradient(135deg, #e8f4fd 0%, #f0f8ff 100%); border: 1px solid #bee3f8; }
        .card-blue .why-card__icon { background: #2b6cb0; color: #fff; }
        .card-blue h3 { color: #1a365d; }
        .card-blue p  { color: #4a5568; }
        .card-mint { background: linear-gradient(135deg, #e6fffa 0%, #f0fff4 100%); border: 1px solid #81e6d9; }
        .card-mint .why-card__icon { background: #2ebdb4; color: #fff; }
        .card-mint h3 { color: #065f46; }
        .card-mint p  { color: #3d6b5e; }
        .why-card__icon {
          width: 46px; height: 46px; border-radius: 12px;
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .why-card__icon svg { width: 22px; height: 22px; stroke: currentColor; fill: none; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
        .why-card h3 { font-family: 'Nunito', sans-serif; font-size: 14px; font-weight: 700; line-height: 1.3; }
        .why-card p  { font-size: 13px; line-height: 1.75; }

        /* ── Services section ── */
        .services-section {
          position: relative;
          padding: 80px 40px;
          background: linear-gradient(160deg, #0a3d42 0%, #0d6e6e 60%, #1a6168 100%);
          overflow: hidden;
        }
        .services-section::before {
          content: '';
          position: absolute; inset: 0;
          background: radial-gradient(ellipse 60% 50% at 80% 20%, rgba(78,205,196,0.12) 0%, transparent 60%),
                      radial-gradient(ellipse 40% 40% at 20% 80%, rgba(42,159,164,0.1) 0%, transparent 60%);
          pointer-events: none;
        }
        .services-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          position: relative; z-index: 1;
        }
        @media (max-width: 960px) { .services-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 560px) { .services-grid { grid-template-columns: 1fr; } }
        .svc-card {
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 14px;
          padding: 24px 16px;
          display: flex; flex-direction: column; align-items: center; gap: 12px;
          text-align: center; font-size: 13px; font-weight: 500;
          color: rgba(255,255,255,0.85);
          transition: background 0.25s ease, transform 0.25s ease, box-shadow 0.25s ease;
          backdrop-filter: blur(4px);
        }
        .svc-card:hover {
          background: rgba(255,255,255,0.13);
          transform: translateY(-4px);
          box-shadow: 0 12px 32px rgba(0,0,0,0.2);
          color: #fff;
        }
        .svc-card__icon {
          width: 46px; height: 46px;
          background: rgba(126,232,216,0.15);
          border: 1px solid rgba(126,232,216,0.25);
          border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          color: #7ee8d8;
        }
        .svc-card__icon svg { width: 20px; height: 20px; stroke: currentColor; fill: none; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }

        /* ── Split layout ── */
        .split-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 64px; align-items: center;
        }
        @media (max-width: 768px) {
          .split-grid { grid-template-columns: 1fr; gap: 32px; }
          .split-reverse img { order: -1; }
        }

        /* ── Image zoom on hover ── */
        .img-zoom-wrap {
          overflow: hidden;
          border-radius: 16px;
          box-shadow: 0 12px 40px rgba(0,0,0,0.12);
        }
        .img-zoom-wrap img {
          width: 100%;
          aspect-ratio: 4/3;
          object-fit: cover;
          display: block;
          transition: transform 0.5s ease;
        }
        .img-zoom-wrap:hover img { transform: scale(1.06); }

        /* ── WhatsApp ── */
        .wa-dot { animation: wa-pulse 2s ease-in-out infinite; }
        @keyframes wa-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.55; transform: scale(0.75); }
        }
      `}</style>

      {/* ── Hero ── */}
      <section
        className="relative text-center overflow-hidden"
        style={{
          backgroundImage: `url(${heroImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          padding: "72px 40px 60px",
        }}
      >
        <div className="hero-wash" aria-hidden="true" />
        <div className="hero-eyebrow eyebrow-line relative z-10 inline-flex items-center gap-3 font-display text-xs font-bold tracking-widest uppercase text-[#7ee8d8] mb-6">
          About Earthwide Translations Ltd
        </div>
        <h1
          className="hero-h1 relative z-10 font-display font-extrabold text-white leading-none mx-auto mb-5"
          style={{ fontSize: "clamp(2.4rem, 5.5vw, 5.8rem)", maxWidth: "2000px", letterSpacing: "-0.03em" }}
        >
          Professional Translation Services From{" "}
          <em className="not-italic text-[#7ee8d8]">Africa to the World</em>
        </h1>
        <p
          className="hero-sub relative z-10 font-sans text-white/75 mx-auto mb-3 leading-relaxed"
          style={{ fontSize: "16px", maxWidth: "650px" }}
        >
          A Private Limited Company incorporated under the Companies Act, No. 15 of 2013 —
          trusted globally for accurate, timely, and culturally sensitive language solutions.
        </p>
        <p className="hero-reg relative z-10 text-xs text-white/40 tracking-wide mt-2">
          Company Number: COY‑DJ534KL &nbsp;·&nbsp; Est. 2017, formally 2021
        </p>
      </section>

      {/* ── Stats ── */}
      
      <div className="stats-section">
        <div className="stats-grid">
          <StatItem num="25"   suffix="+"  lbl="Organizations served"  startFrom={0}    duration={1600}
            icon={<><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>}
          />
          <StatItem num="200"  suffix="+"  lbl="Languages covered"     startFrom={0}    duration={1800}
            icon={<><path d="M5 8l6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/></>}
          />
          <StatItem num="2017" suffix=""   lbl="Operating since"       startFrom={2026} duration={1400}
            icon={<><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></>}
          />
          <StatItem num="100"  suffix="%"  lbl="Remote-first"          startFrom={0}    duration={1600}
            icon={<><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></>}
          />
        </div>
      </div>

      {/* ── Why Work With Us ── */}
      <section className="why-section">
        <div className="max-w-[1160px] mx-auto" style={{ position: 'relative', zIndex: 1 }}>
          <FadeIn>
            <p className="font-display text-xs font-bold tracking-[0.13em] uppercase text-teal-500 mb-2">Why work with us</p>
            <h2 className="font-display font-extrabold mb-4 leading-tight" style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)", letterSpacing: "-0.03em" }}>
              <span className="text-slate-900">Global vision,</span>{" "}
              <span className="text-teal-500">local impact</span>
            </h2>
            <p className="font-sans text-sm text-slate-600 leading-relaxed max-w-xl">
              Formerly known as <em>Earthwide Translation Services</em>, we rebranded to reflect our
              growth as a <strong>Global Language Services Provider</strong> — trusted by 25+ organizations worldwide.
            </p>
          </FadeIn>
          <div className="cards-grid mt-9">
            {whyCards.map(({ title, desc, icon, color }, i) => (
              <FadeIn key={title} delay={i * 80}>
                <div className={`why-card ${color}`}>
                  <div className="why-card__icon"><svg viewBox="0 0 24 24">{icon}</svg></div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── Services ── */}
      <section className="services-section">
        <div className="max-w-[1160px] mx-auto">
          <FadeIn>
            <p className="font-display text-xs font-bold tracking-[0.13em] uppercase text-[#7ee8d8] mb-2">What we do</p>
            <h2 className="font-display font-extrabold mb-7 leading-tight" style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)", letterSpacing: "-0.03em" }}>
              <span className="text-white">Services</span>{" "}
              <span className="text-[#7ee8d8]">we provide</span>
            </h2>
          </FadeIn>
          <div className="services-grid">
            {services.map(({ label, icon }, i) => (
              <FadeIn key={label} delay={i * 60}>
                <div className="svc-card">
                  <div className="svc-card__icon"><svg viewBox="0 0 24 24">{icon}</svg></div>
                  {label}
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── Values ── */}
      <section className="bg-white" style={{ padding: "72px 40px" }}>
        <div className="max-w-[1160px] mx-auto">
          <div className="split-grid">
            <FadeIn>
              <div className="img-zoom-wrap">
                <img src={teamImg} alt="Our team at work" />
              </div>
            </FadeIn>
            <FadeIn delay={120}>
              <div className="flex flex-col gap-4">
                <p className="font-display text-xs font-bold tracking-[0.13em] uppercase text-teal-500">Our values</p>
                <h2 className="font-display font-extrabold leading-tight" style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)", letterSpacing: "-0.03em" }}>
                  <span className="text-slate-900">What drives</span>{" "}
                  <span className="text-teal-500">everything we do</span>
                </h2>
                <p className="font-sans text-sm text-slate-700 leading-relaxed">
                  Our Project Managers and Translators are well trained and treat all clients with
                  due respect. We meet tight deadlines without ever compromising the quality of our work.
                </p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {pills.map(({ label, icon }) => (
                    <span key={label} className="inline-flex items-center gap-2 px-4 py-2 bg-teal-50 border border-teal-200 rounded-full font-display text-xs font-bold text-teal-800">
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 stroke-teal-600" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{icon}</svg>
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ── Vision ── */}
      <section className="bg-teal-50" style={{ padding: "72px 40px" }}>
        <div className="max-w-[1160px] mx-auto">
          <div className="split-grid split-reverse">
            <FadeIn>
              <div className="flex flex-col gap-4">
                <p className="font-display text-xs font-bold tracking-[0.13em] uppercase text-teal-500">Our vision</p>
                <h2 className="font-display font-extrabold leading-tight" style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)", letterSpacing: "-0.03em" }}>
                  <span className="text-slate-900">Bridging language barriers</span>{" "}
                  <span className="text-teal-500">by 2030</span>
                </h2>
                <p className="font-sans text-sm text-slate-700 leading-relaxed">
                  Earthwide Translations Ltd is committed to bridging language and cultural barriers
                  with accurate, timely, and culturally sensitive solutions. With a remote-first model
                  and a global outlook, we aim to establish offices worldwide by 2030.
                </p>
                <p className="font-sans text-sm text-slate-700 leading-relaxed">
                  The pandemic taught us one lasting lesson: it's entirely possible to accomplish
                  great things without physical contact — working smarter through the latest
                  technologies, faster and easier than ever before.
                </p>
              </div>
            </FadeIn>
            <FadeIn delay={120}>
              <div className="img-zoom-wrap">
                <img src={visionImg} alt="Our global vision" />
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="text-center" style={{ background: "linear-gradient(135deg, #0a5e62 0%, #217f85 100%)", padding: "72px 40px" }}>
        <FadeIn>
          <h2 className="font-display font-extrabold text-white mb-4 leading-tight" style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)", letterSpacing: "-0.03em" }}>
            Ready to work with us?
          </h2>
          <p className="font-sans text-sm text-white/80 max-w-lg mx-auto mb-8 leading-relaxed">
            Whether you need technical precision, creative adaptation, or real-time interpretation —
            our team ensures your message resonates globally.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <a href="/contact" className="inline-flex items-center px-8 py-3 bg-white text-teal-800 font-display text-sm font-bold rounded-full shadow-lg tracking-wide hover:-translate-y-0.5 hover:shadow-xl transition-all duration-150">
              Request a Quote
            </a>
            <a href="/services" className="inline-flex items-center px-8 py-3 bg-transparent text-white font-display text-sm font-bold rounded-full border border-white/50 tracking-wide hover:border-white hover:bg-white/10 transition-all duration-150">
              Explore Services
            </a>
          </div>
        </FadeIn>
      </section>

      {/* ── WhatsApp sticky ── */}
      <a
        href="https://wa.me/265XXXXXXXXX"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 px-5 py-3 bg-teal-500 text-white font-display font-bold text-sm rounded-full shadow-xl hover:bg-teal-600 hover:-translate-y-0.5 transition-all duration-150"
        aria-label="Text us on WhatsApp"
      >
        <span className="wa-dot w-2 h-2 bg-green-400 rounded-full shrink-0" aria-hidden="true" />
        Text Us on WhatsApp
      </a>
    </>
  );
}