import { useEffect, useRef, useState } from 'react'
import heroImg from '../../assets/images/OurTeamPage/hero.jpg'

import GoldenImg   from '../../assets/images/OurTeamPage/Golden Mhura.jpg'
import CalebImg    from '../../assets/images/OurTeamPage/Caleb.png'
import BrendaImg   from '../../assets/images/OurTeamPage/Brenda Onyango.jpg'
import PempheroImg from '../../assets/images/OurTeamPage/Pemphero Muula.jpeg'
import RusselImg   from '../../assets/images/OurTeamPage/Russel Chalinda.jpeg'
import LazrousImg  from '../../assets/images/OurTeamPage/Lazrous Sakala.jfif'
import MattImg     from '../../assets/images/OurTeamPage/matt.jpg'
import AndrewImg   from '../../assets/images/OurTeamPage/Andrew Nyirenda.png'
import EnockImg   from '../../assets/images/OurTeamPage/Enock.jpg'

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

const team = [
  {
    name: "Golden Mhura",
    role: "Founder & Director",
    location: "Lilongwe, Malawi",
    img: GoldenImg,
    linkedin: "https://www.linkedin.com/in/golden-m-256263bb/",
  },
  {
    name: "Caleb Gama",
    role: "Accountant",
    location: "Lilongwe, Malawi",
    img: CalebImg,
    linkedin: "https://www.linkedin.com/in/caleb-gama-acca-bacc-ca-m-607269101/",
  },
  {
    name: "Brenda Onyango",
    role: "Creative Writer & Translator",
    location: "Nairobi, Kenya",
    img: BrendaImg,
    linkedin: "https://www.linkedin.com/in/brenda-onyango/",
  },
  {
    name: "Pemphero Muula",
    role: "Translation Projects Assistant",
    location: "Blantyre, Malawi",
    img: PempheroImg,
    linkedin: "https://www.linkedin.com/in/pemphero-favour-muula-4083641a3/",
  },
  {
    name: "Russell Chalinda",
    role: "Translator",
    location: "Mangochi, Malawi",
    img: RusselImg,
    linkedin: "https://www.linkedin.com/in/russell-chalinda-a94154213/",
  },
  {
    name: "Lazarous Sakala",
    role: "Translator",
    location: "Lusaka, Zambia",
    img: LazrousImg,
    linkedin: "https://www.linkedin.com/in/lazarous-sakala-2019/",
  },
  {
    name: "Matthias Mhura",
    role: "Web Developer & Graphics Designer",
    location: "Blantyre, Malawi",
    img: MattImg,
    linkedin: "https://www.linkedin.com/in/matt-mhura-5b39241a6/",
  },
  {
    name: "Andrew Nyirenda",
    role: "Web Developer",
    location: "Lilongwe, Malawi",
    img: AndrewImg,
    linkedin: "https://www.linkedin.com/in/andrew-nyirenda-6b9ba1296/",
  },
     { name: "Enock Mhura",
    role: "Web Developer",
    location: "Blantyre, Malawi",
    img: EnockImg,
    linkedin: " https://www.linkedin.com/in/enock-mhura-6b4997310/",
  },
]


function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 16, height: 16 }}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
      <rect x="2" y="9" width="4" height="12"/>
      <circle cx="4" cy="4" r="2"/>
    </svg>
  )
}

function LocationIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: 13, height: 13, flexShrink: 0 }}>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
      <circle cx="12" cy="10" r="3"/>
    </svg>
  )
}

export default function OurTeamPage() {
  return (
    <>
      <style>{`
        .team-page { font-family: var(--font-family-body); background: var(--color-bg-page); }

        /* ── Hero ── */
        .team-hero {
          position: relative;
          background-size: cover; background-position: center top; background-attachment: fixed;
          padding: 72px 40px 60px;
          text-align: center;
        }
        .team-hero__wash {
          position: absolute; inset: 0;
          background: linear-gradient(160deg, rgba(10,74,80,0.94) 0%, rgba(13,110,110,0.80) 50%, rgba(10,138,122,0.65) 100%);
        }
        .team-hero__content { position: relative; z-index: 1; max-width: 800px; margin: 0 auto; }
        .team-hero__eyebrow {
          display: inline-flex; align-items: center; gap: 12px;
          font-family: var(--font-family-heading);
          font-size: 11px; font-weight: 700; letter-spacing: 0.14em;
          text-transform: uppercase; color: #7ee8d8; margin-bottom: 24px;
        }
        .team-hero__eyebrow::before, .team-hero__eyebrow::after {
          content: ''; display: block; width: 28px; height: 1.5px; background: #7ee8d8; border-radius: 2px;
        }
        .team-hero h1 {
          font-family: var(--font-family-heading);
          font-size: clamp(2.4rem, 5.5vw, 5.8rem); font-weight: 800;
          color: #fff; line-height: 1.1; letter-spacing: -0.03em;
          margin: 0 auto 20px;
        }
        .team-hero h1 em { font-style: normal; color: #7ee8d8; }
        .team-hero__sub {
          font-family: var(--font-family-body); font-size: 16px;
          color: rgba(255,255,255,0.78); max-width: 560px;
          margin: 0 auto; line-height: 1.75;
        }

        .hero-eyebrow { opacity: 0; transform: translateY(12px); animation: fadeUp 0.55s ease 0.1s forwards; }
        .hero-h1      { opacity: 0; transform: translateY(18px); animation: fadeUp 0.65s ease 0.25s forwards; }
        .hero-sub     { opacity: 0; transform: translateY(14px); animation: fadeUp 0.55s ease 0.45s forwards; }
        @keyframes fadeUp { to { opacity: 1; transform: translateY(0); } }

        /* ── Intro ── */
        .team-intro {
          padding: 72px 40px;
          background: linear-gradient(180deg, #f0fafa 0%, #fff 100%);
          text-align: center;
        }
        .team-intro__inner { max-width: 1000px; margin: 0 auto; }
        .team-intro__label {
          display: block; font-family: var(--font-family-body);
          font-size: 11px; font-weight: 700; letter-spacing: 0.14em;
          text-transform: uppercase; color: var(--color-teal-500); margin-bottom: 10px;
        }
        .team-intro__title {
          font-family: var(--font-family-heading);
          font-size: clamp(1.8rem, 4vw, 2.6rem); font-weight: 800;
          line-height: 1.15; letter-spacing: -0.03em; margin-bottom: 1.25rem;
        }
        .team-intro__body {
          font-family: var(--font-family-body); font-size: 15px;
          line-height: 1.78; color: var(--color-text-body);
        }

        /* ── Team grid ── */
        .team-section {
          position: relative;
          padding: 80px 40px;
          background: #fff;
          overflow: hidden;
        }
        .team-section::before {
          content: '';
          position: absolute; top: -120px; right: -120px;
          width: 400px; height: 400px; border-radius: 50%;
          background: radial-gradient(circle, rgba(42,159,164,0.06) 0%, transparent 70%);
          pointer-events: none;
        }
        .team-section::after {
          content: '';
          position: absolute; bottom: -80px; left: -80px;
          width: 300px; height: 300px; border-radius: 50%;
          background: radial-gradient(circle, rgba(78,205,196,0.05) 0%, transparent 70%);
          pointer-events: none;
        }
        .team-inner { max-width: 1160px; margin: 0 auto; position: relative; z-index: 1; }

        /* Flexbox instead of Grid: a partial last row (e.g. 7 cards across 4 columns
           leaves 3 on the final row) centers itself automatically with
           justify-content, rather than hugging the left edge the way Grid does. */
        .team-grid {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 24px;
        }
        .team-card-wrap {
          flex: 0 0 calc((100% - 48px) / 3); /* 3 columns, 2 gaps of 24px */
          max-width: calc((80% - 48px) / 3);
          min-width: 0;
        }
        @media (max-width: 1024px) {
          .team-card-wrap { flex-basis: calc((100% - 48px) / 3); max-width: calc((100% - 48px) / 3); } /* 3 columns */
        }
        @media (max-width: 700px) {
          .team-card-wrap { flex-basis: calc((100% - 24px) / 2); max-width: calc((100% - 24px) / 2); } /* 2 columns */
        }
        @media (max-width: 460px) {
          .team-card-wrap { flex-basis: 100%; max-width: 100%; } /* 1 column */
        }

        /* ── Team card ── */
        .team-card {
          border-radius: 20px;
          overflow: hidden;
          background: #fff;
          position: relative;
          transition: transform 0.25s ease, box-shadow 0.25s ease;
          cursor: default;
        }
        .team-card::before {
          content: '';
          position: absolute; inset: 0; border-radius: 20px; padding: 1px;
          background: linear-gradient(135deg, #b3e5e6, #d9f2f2, #b3e5e6);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none;
          z-index: 1;
        }
        .team-card:hover { transform: translateY(-6px); box-shadow: 0 20px 56px rgba(42,159,164,0.16); }

        /* image wrap */
        .team-card__img-wrap {
          position: relative; overflow: hidden;
          aspect-ratio: 3/4;
        }
        .team-card__img {
          width: 100%; height: 100%;
          object-fit: cover; object-position: top;
          display: block;
          transition: transform 0.5s ease;
        }
        .team-card:hover .team-card__img { transform: scale(1.05); }

        /* overlay on hover */
        .team-card__overlay {
          position: absolute; inset: 0;
          background: linear-gradient(180deg, transparent 40%, rgba(10,74,80,0.85) 100%);
          opacity: 0;
          transition: opacity 0.3s ease;
          display: flex; align-items: flex-end; padding: 20px;
        }
        .team-card:hover .team-card__overlay { opacity: 1; }
        .team-card__linkedin {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 8px 16px;
          background: #0077b5; color: #fff;
          border-radius: 999px;
          font-family: var(--font-family-heading); font-size: 11px; font-weight: 700;
          letter-spacing: 0.06em; text-transform: uppercase;
          text-decoration: none;
          transition: background 0.2s;
        }
        .team-card__linkedin:hover { background: #005f8d; color: #fff; }

        /* info */
        .team-card__info {
          padding: 16px 18px 20px;
        }
        .team-card__name {
          font-family: var(--font-family-heading);
          font-size: 15px; font-weight: 800;
          color: var(--color-text-heading); line-height: 1.2;
          margin-bottom: 4px;
        }
        .team-card__role {
          font-family: var(--font-family-body);
          font-size: 12px; font-weight: 600;
          color: var(--color-teal-600); margin-bottom: 8px;
        }
        .team-card__location {
          display: flex; align-items: center; gap: 4px;
          font-family: var(--font-family-body);
          font-size: 11px; color: var(--color-text-muted);
          letter-spacing: 0.02em;
        }

        /* ── CTA ── */
        .team-cta {
          background: linear-gradient(135deg, #0a5e62 0%, #217f85 100%);
          padding: 72px 40px; text-align: center;
        }
        .team-cta__btns { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; margin-top: 2rem; }
        .team-cta__btn-primary {
          display: inline-flex; align-items: center; padding: 13px 30px;
          background: #fff; color: #0a5e62; border-radius: 999px;
          font-family: var(--font-family-heading); font-size: 13px;
          font-weight: 700; letter-spacing: 0.04em; text-decoration: none;
          box-shadow: 0 4px 16px rgba(0,0,0,0.15);
          transition: transform 0.15s, box-shadow 0.2s;
        }
        .team-cta__btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(0,0,0,0.2); color: #0a5e62; }
        .team-cta__btn-ghost {
          display: inline-flex; align-items: center; padding: 13px 30px;
          background: transparent; color: #fff; border-radius: 999px;
          font-family: var(--font-family-heading); font-size: 13px;
          font-weight: 700; letter-spacing: 0.04em;
          border: 1.5px solid rgba(255,255,255,0.55); text-decoration: none;
          transition: border-color 0.15s, background 0.15s;
        }
        .team-cta__btn-ghost:hover { border-color: #fff; background: rgba(255,255,255,0.1); color: #fff; }

        /* ── WhatsApp ── */
        .team-whatsapp {
          position: fixed; bottom: 1.5rem; right: 1.5rem; z-index: 500;
          display: inline-flex; align-items: center; gap: 8px;
          padding: 11px 20px; background: var(--color-teal-500); color: #fff;
          font-family: var(--font-family-heading); font-weight: 700;
          font-size: 13px; border-radius: 999px; text-decoration: none;
          box-shadow: 0 8px 32px rgba(42,159,164,0.4);
          transition: background 0.2s, transform 0.15s;
        }
        .team-whatsapp:hover { background: var(--color-teal-600); transform: translateY(-2px); color: #fff; }
        .team-whatsapp__dot {
          width: 8px; height: 8px; background: #4ade80;
          border-radius: 50%; flex-shrink: 0;
          animation: wa-pulse 2s ease-in-out infinite;
        }
        @keyframes wa-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.55; transform: scale(0.75); }
        }

        @media (max-width: 640px) {
          .team-hero, .team-intro, .team-section, .team-cta { padding-left: 20px; padding-right: 20px; }
          .team-hero { padding-top: 52px; padding-bottom: 44px; }
        }
      `}</style>

      <div className="team-page">

        {/* ── Hero ── */}
        <section className="team-hero" style={{ backgroundImage: `url(${heroImg})` }}>
          <div className="team-hero__wash" aria-hidden="true" />
          <div className="team-hero__content">
            <div className="team-hero__eyebrow hero-eyebrow">Earthwide Translations Ltd</div>
            <h1 className="hero-h1">
              Meet the <em>people behind</em> the words
            </h1>
            <p className="team-hero__sub hero-sub">
              A dedicated team of linguists, project managers, and specialists
              spread across Africa and beyond — united by a passion for language.
            </p>
          </div>
        </section>

        {/* ── Intro ── */}
        <section className="team-intro">
          <div className="team-intro__inner">
            <FadeIn>
              <span className="team-intro__label">Our Team</span>
              <h2 className="team-intro__title">
                <span style={{ color: 'var(--color-text-heading)' }}>Language experts,</span>{' '}
                <span style={{ color: 'var(--color-teal-500)' }}>human at heart</span>
              </h2>
              <p className="team-intro__body">
                At Earthwide Translations Ltd, our greatest asset is our people. From native
                translators and seasoned interpreters to creative writers and project coordinators,
                every member of our team brings deep cultural understanding and professional
                excellence to every project. <br /> Together, we bridge languages and connect worlds.
              </p>
            </FadeIn>
          </div>
        </section>

        {/* ── Team Grid ── */}
        <section className="team-section">
          <div className="team-inner">
            <div className="team-grid">
              {team.map(({ name, role, location, img, linkedin }, i) => (
                <FadeIn key={name} delay={i * 80} className="team-card-wrap">
                  <div className="team-card">
                    <div className="team-card__img-wrap">
                      <img src={img} alt={name} className="team-card__img" />
                      <div className="team-card__overlay">
                        <a
                          href={linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="team-card__linkedin"
                        >
                          <LinkedInIcon />
                          LinkedIn
                        </a>
                      </div>
                    </div>
                    <div className="team-card__info">
                      <p className="team-card__name">{name}</p>
                      <p className="team-card__role">{role}</p>
                      <p className="team-card__location">
                        <LocationIcon />
                        {location}
                      </p>
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="team-cta">
          <FadeIn>
            <h2
              className="font-display font-extrabold text-white leading-tight"
              style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', letterSpacing: '-0.03em' }}
            >
              Want to <span style={{ color: '#7ee8d8' }}>work with us?</span>
            </h2>
            <p style={{ fontFamily: 'var(--font-family-body)', fontSize: '15px', color: 'rgba(255,255,255,0.8)', maxWidth: '520px', margin: '1rem auto 0', lineHeight: '1.75', textAlign: 'center' }}>
              Whether you need a translation, interpretation, or want to join our growing
              team of language professionals — we'd love to hear from you.
            </p>
            <div className="team-cta__btns">
              <a href="/contact" className="team-cta__btn-primary">Get in Touch</a>
              <a href="/jobs" className="team-cta__btn-ghost">View Open Roles</a>
            </div>
          </FadeIn>
        </section>

      </div>

      {/* ── WhatsApp sticky ── */}
      <a
        href="https://wa.me/265XXXXXXXXX"
        target="_blank"
        rel="noopener noreferrer"
        className="team-whatsapp"
        aria-label="Text us on WhatsApp"
      >
        <span className="team-whatsapp__dot" aria-hidden="true" />
        Text Us on WhatsApp
      </a>
    </>
  )
}