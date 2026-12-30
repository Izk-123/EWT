import { Helmet } from 'react-helmet-async';
import { useEffect, useRef, useState, useCallback } from 'react'

import translationImg from '../../assets/images/ServicesPage/translation.jpg'
import proofreadingImg from '../../assets/images/ServicesPage/proofreading.jpg'
import subtitlingImg from '../../assets/images/ServicesPage/subtitling.jpg'
import conferenceImg from '../../assets/images/ServicesPage/conference.jpg'
import certifiedImg from '../../assets/images/ServicesPage/certified.jpg'
import servicesBg from '../../assets/images/ServicesPage/services background.jpg'
import illuminaidLogo from '../../assets/images/ServicesPage/IlluminAid.png'
import officialSeal from '../../assets/images/ServicesPage/official-seal.png'
import audiobeeLogo from '../../assets/images/ServicesPage/audiobee.jpg'
import cgsLogo from '../../assets/images/ServicesPage/cgs.png'

const subtitleSamples = [
  { label: 'Documentary Video Translation', url: 'https://www.youtube.com/watch?v=VhEoMV3kPTE' },
  { label: 'Beneficiary Testimony — Yasin (CARE Malawi)', url: 'https://www.youtube.com/watch?v=I-YHFL2Xke4' },
  { label: 'Beneficiary Testimony — Flora (CARE Malawi)', url: 'https://www.youtube.com/watch?v=yX_F8m4LToU' },
  { label: 'Beneficiary Testimony — Robert (CARE Malawi)', url: 'https://www.youtube.com/watch?v=GZ5dBlOn6RU' },
  { label: 'CARE Malawi Video Screening Session 2', url: 'https://www.youtube.com/watch?v=vSgvkbwGu5Y' },
]

const services = [
  {
    id: 1,
    badge: 'Core Service',
    title: 'Translation',
    image: translationImg,
    alt: 'Professional translator at work',
    objectPosition: 'center 20%',
    desc: 'Accurate, culturally-sensitive translation across 50+ language pairs. Our native-speaker specialists ensure your message resonates exactly as intended — wherever your audience is.',
    features: ['Document Translation', 'Legal & Contracts', 'Marketing Copy', 'Technical Manuals', 'Medical Texts'],
  },
  {
    id: 2,
    badge: 'Quality Assurance',
    title: 'Proofreading',
    image: proofreadingImg,
    alt: 'Proofreading documents',
    objectPosition: 'center center',
    desc: 'We take proofreading seriously. No human is perfect, therefore we check all content to catch inconsistencies, style issues, and errors before they reach your audience.',
    features: ['Grammar & Syntax', 'Style Consistency', 'Tone Alignment', 'Cross-document Checks'],
  },
  {
    id: 3,
    badge: 'Media & Film',
    title: 'Subtitling',
    image: subtitlingImg,
    alt: 'Video subtitling and media',
    objectPosition: 'center center',
    desc: 'Professional subtitles timed precisely and translated with care for how speech flows naturally. From corporate videos to documentaries, we make every word land with your audience.',
    features: ['SRT / VTT Files', 'Time-sync Accuracy', 'Broadcast Standards', 'SDH Subtitles', 'Multi-language'],
    extras: { type: 'samples', items: subtitleSamples },
  },
  {
    id: 4,
    badge: 'Live Events',
    title: 'Conference Interpreting & Live Streaming',
    image: conferenceImg,
    alt: 'Conference interpreting and live streaming',
    objectPosition: 'center center',
    desc: 'Real-time interpretation and live streaming solutions for conferences, summits, and international events. We bridge language barriers on the spot — so every delegate follows every word, live.',
    features: ['Simultaneous Interpreting', 'Consecutive Interpreting', 'Live Stream Setup', 'Multi-channel Audio', 'Remote Interpreting'],
    extras: { type: 'link', label: 'Read our LinkedIn article →', url: 'https://www.linkedin.com/pulse/simultaneous-interpreting-live-streaming-1f' },
  },
  {
    id: 5,
    badge: 'Official & Legal',
    title: 'Certified Translations (Sworn Translation)',
    image: certifiedImg,
    alt: 'Certified and sworn translation documents',
    objectPosition: 'center center',
    showSeal: true,
    desc: 'Official, accurate, and legally recognised translations accompanied by a formal declaration of accuracy. Accepted by courts, government agencies, universities, and international institutions worldwide.',
    features: ['Legal Documents', 'Immigration Papers', 'Academic Records', 'Medical Records', 'Business Documents'],
    extras: { type: 'steps', items: ['Submit your document via our contact form or email.', 'Receive a tailored quote for your language pair.', 'Translation & certification by sworn translators.', 'Delivery in print or digital format, ready for official use.'] },
  },
]

const testimonials = [
  {
    id: 1,
    quote: '[Consultant] was very willing to help and found alternative solutions to the difficulties we met during the project. He seems to be a very professional colleague. I wish to work with him again in the future!',
    author: 'Chesca Guim',
    role: 'Managing Director',
    company: 'CGS Translations',
    logo: cgsLogo,
    logoAlt: 'CGS Translations',
    stars: 5,
    source: 'proz',
  },
  {
    id: 2,
    quote: "[Consultant] did a really well job. He is professional with his work and diligent towards the roles he's assigned.",
    author: 'Audio Bee Technologies, Inc',
    role: 'Client',
    company: 'Audio Bee Technologies',
    logo: audiobeeLogo,
    logoAlt: 'Audio Bee Technologies',
    stars: 5,
    source: 'proz',
  },
  {
    id: 3,
    quote: '[Consultant] has also successfully translated audio Chichewa video clips into English subtitles and translations for the videos we create. His translations are always well-thought-out, and crafted into a natural language pattern.',
    author: 'Laurie Kaplan',
    role: 'Program Manager',
    company: 'illuminAid',
    logo: illuminaidLogo,
    logoAlt: 'illuminAid',
    stars: 5,
    source: 'direct',
  },
  {
    id: 4,
    quote: 'Great service and high level of professionalism from Golden. He was so patient and answered all the questions I asked and negotiating with him was easy. Thank you Golden for the great service. I recommend him and the Earthwide Translation anytime.',
    author: 'Christine Kigaga',
    role: '4 reviews · 8 photos',
    company: 'Google Review',
    logo: null,
    logoAlt: 'Google',
    stars: 5,
    source: 'google',
    timeAgo: '2 years ago',
  },
]

function GoogleLogo() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
    </svg>
  )
}

function ProzLogo() {
  return (
    <svg width="48" height="18" viewBox="0 0 80 26" xmlns="http://www.w3.org/2000/svg">
      <text x="0" y="20" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="22" fill="#4ec9c0">ProZ</text>
      <text x="52" y="20" fontFamily="Arial, sans-serif" fontWeight="400" fontSize="16" fill="rgba(255,255,255,0.5)">.com</text>
    </svg>
  )
}

function StarRating({ count = 5, size = 16 }) {
  return (
    <div style={{ display: 'flex', gap: 2 }} aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill={i < count ? '#f5c518' : 'rgba(255,255,255,0.15)'}>
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
      ))}
    </div>
  )
}

function Avatar({ name }) {
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
  return (
    <div style={{
      width: 40, height: 40, borderRadius: '50%',
      background: 'linear-gradient(135deg, #4285F4, #34A853)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'var(--font-family-heading)', fontWeight: 700,
      fontSize: 14, color: '#fff', flexShrink: 0,
    }}>
      {initials}
    </div>
  )
}

function useScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 }
    )
    const els = document.querySelectorAll('.reveal')
    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])
}

const AUTO_SLIDE_INTERVAL = 5000 // 5 seconds

function TestimonialsCarousel() {
  const [active, setActive] = useState(0)
  const [direction, setDirection] = useState('right')
  const [isPaused, setIsPaused] = useState(false)
  const trackRef = useRef(null)
  const startX = useRef(null)
  const timerRef = useRef(null)
  const total = testimonials.length

  const goTo = useCallback((idx, dir) => {
    const clamped = ((idx % total) + total) % total
    setDirection(dir !== undefined ? dir : (clamped > active ? 'right' : 'left'))
    setActive(clamped)
  }, [active, total])

  const goNext = useCallback(() => {
    setDirection('right')
    setActive(prev => (prev + 1) % total)
  }, [total])

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      if (!isPaused) goNext()
    }, AUTO_SLIDE_INTERVAL)
  }, [goNext, isPaused])

  useEffect(() => {
    resetTimer()
    return () => clearInterval(timerRef.current)
  }, [active, isPaused, resetTimer])

  const handleManualNav = (idx) => {
    setIsPaused(true)
    goTo(idx)
    clearTimeout(timerRef.pauseTimeout)
    timerRef.pauseTimeout = setTimeout(() => setIsPaused(false), 10000)
  }

  const onTouchStart = (e) => { startX.current = e.touches[0].clientX }
  const onTouchEnd = (e) => {
    if (startX.current === null) return
    const dx = e.changedTouches[0].clientX - startX.current
    if (Math.abs(dx) > 40) handleManualNav((active + (dx < 0 ? 1 : -1) + total) % total)
    startX.current = null
  }

  const dragStart = useRef(null)
  const onMouseDown = (e) => { dragStart.current = e.clientX }
  const onMouseUp = (e) => {
    if (dragStart.current === null) return
    const dx = e.clientX - dragStart.current
    if (Math.abs(dx) > 40) handleManualNav((active + (dx < 0 ? 1 : -1) + total) % total)
    dragStart.current = null
  }

  const t = testimonials[active]

  return (
    <div className="tc-shell">
      <div className="tc-progress-bar">
        <div
          className={`tc-progress-fill ${isPaused ? 'tc-progress-fill--paused' : ''}`}
          key={`${active}-${isPaused}`}
        />
      </div>

      <div
        className={`tc-card tc-card--enter-${direction}`}
        ref={trackRef}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onMouseDown={onMouseDown}
        onMouseUp={onMouseUp}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        style={{ userSelect: 'none', cursor: 'grab' }}
        key={active}
      >
        <div className="tc-card__top">
          <StarRating count={t.stars} size={18} />
          <span className={`tc-badge tc-badge--${t.source}`}>
            {t.source === 'proz' && <ProzLogo />}
            {t.source === 'google' && <><GoogleLogo /><span>Google</span></>}
            {t.source === 'direct' && <span className="tc-badge__text">Verified Client</span>}
          </span>
        </div>

        <blockquote className="tc-card__quote">
          <span className="tc-card__open-quote">"</span>
          {t.quote}
          <span className="tc-card__close-quote">"</span>
        </blockquote>

        <div className="tc-card__author-row">
          <div className="tc-card__avatar-wrap">
            {t.logo ? (
              <img
                src={t.logo}
                alt={t.logoAlt}
                className="tc-card__company-logo"
                onError={(e) => { e.target.style.display = 'none' }}
              />
            ) : (
              <Avatar name={t.author} />
            )}
          </div>
          <div>
            <p className="tc-card__author-name">{t.author}</p>
            {t.role && (
              <p className="tc-card__author-role">
                {t.role}{t.company && t.source !== 'google' ? `, ${t.company}` : ''}
                {t.timeAgo && <span className="tc-card__time"> · {t.timeAgo}</span>}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="tc-nav">
        <button
          className="tc-arrow"
          onClick={() => handleManualNav((active - 1 + total) % total)}
          aria-label="Previous review"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6"/>
          </svg>
        </button>
        <div className="tc-dots">
          {testimonials.map((_, i) => (
            <button
              key={i}
              className={`tc-dot ${i === active ? 'tc-dot--active' : ''}`}
              onClick={() => handleManualNav(i)}
              aria-label={`Go to review ${i + 1}`}
            />
          ))}
        </div>
        <button
          className="tc-arrow"
          onClick={() => handleManualNav((active + 1) % total)}
          aria-label="Next review"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6"/>
          </svg>
        </button>
      </div>

      <p className="tc-counter">{active + 1} / {total}</p>
    </div>
  )
}

/* ── Collapsible "Sample Work" dropdown ── */
function SampleWorkDropdown({ items }) {
  const [open, setOpen] = useState(false)
  const panelRef = useRef(null)
  const [maxHeight, setMaxHeight] = useState('0px')

  useEffect(() => {
    if (open && panelRef.current) {
      setMaxHeight(`${panelRef.current.scrollHeight}px`)
    } else {
      setMaxHeight('0px')
    }
  }, [open])

  return (
    <div className="service-extras">
      <button
        type="button"
        className={`sample-dropdown__toggle ${open ? 'sample-dropdown__toggle--open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span className="sample-dropdown__toggle-text">
          Sample Work (Chichewa → English)
          <span className="sample-dropdown__count">{items.length}</span>
        </span>
        <svg
          className="sample-dropdown__chevron"
          width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      <div
        className="sample-dropdown__panel"
        style={{ maxHeight }}
        aria-hidden={!open}
      >
        <ul className="service-extras__video-list" ref={panelRef}>
          {items.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="video-card">
                <span className="video-card__play">
                  <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><path d="M8 5v14l11-7z"/></svg>
                </span>
                <span className="video-card__label">{s.label}</span>
                <span className="video-card__badge">YouTube</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default function ServicesPage() {
  useScrollReveal()

  return (
    <section className="services-page">

      {/* PAGE HEADER */}
      <div className="services-header" style={{ backgroundImage: `url(${servicesBg})` }}>
        <div className="services-header__overlay" />
        <p className="services-eyebrow reveal">What We Offer</p>
        <h1 className="services-title reveal">Our <em>Services</em></h1>
        <p className="services-subtitle reveal">
          Professional language services built for businesses, publishers, and
          content creators who need precision across every border.
        </p>
      </div>
<Helmet>
        <title>Services |Earthwide Translations</title>
        <meta name="description" content="professional translation and localization Services, Get legally recognized certified translations for documents worldwide. Trusted accuracy, confidentiality, and compliance with global standards." />
      </Helmet>
      {/* SERVICE ROWS */}
      <div className="services-list">
        {services.map((service, index) => {
          const isReversed = index % 2 !== 0
          return (
            <div className={`service-row ${isReversed ? 'service-row--reverse' : ''}`} key={service.id}>

              <div className={`service-row__image-outer reveal reveal--left`}>
                <div className="service-row__image-wrap">
                  <img
                    src={service.image}
                    alt={service.alt}
                    className="service-row__image"
                    style={{ objectPosition: service.objectPosition }}
                    onError={(e) => { e.target.style.background = 'var(--color-slate-200)' }}
                  />
                  <span className="service-row__badge">{service.badge}</span>
                </div>

                {service.showSeal && (
                  <img
                    src={officialSeal}
                    alt="Official Seal — Earthwide Translations Ltd"
                    className="service-row__seal"
                  />
                )}
              </div>

              <div className="service-row__content reveal reveal--right">
                <h2 className="service-row__title">{service.title}</h2>
                <div className="service-row__divider" />
                <p className="service-row__desc">{service.desc}</p>

                <ul className="service-row__features">
                  {service.features.map((f) => (
                    <li key={f} className="service-row__feature-pill">{f}</li>
                  ))}
                </ul>

                {service.extras?.type === 'samples' && (
                  <SampleWorkDropdown items={service.extras.items} />
                )}

                {service.extras?.type === 'link' && (
                  <div className="service-extras">
                    <a href={service.extras.url} target="_blank" rel="noopener noreferrer" className="service-extras__article-link">
                      {service.extras.label}
                    </a>
                  </div>
                )}

                {service.extras?.type === 'steps' && (
                  <div className="service-extras">
                    <p className="service-extras__label">How to Request:</p>
                    <ol className="service-extras__steps">
                      {service.extras.items.map((step, i) => (
                        <li key={i} className="service-extras__step">
                          <span className="service-extras__step-num">{i + 1}</span>
                          <span className="service-extras__step-text">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                <a href="/contact" className="ets-btn-primary service-row__cta">
                  Get a quote →
                </a>
              </div>

            </div>
          )
        })}
      </div>

      {/* WHY CHOOSE US */}
      <div className="why-section">
        <div className="why-inner">
          <div className="why-header reveal">
            <p className="why-eyebrow">Certified Translations</p>
            <h2 className="why-title">Why Choose Earthwide Translations Ltd?</h2>
            <p className="why-subtitle">
              We provide certified translations that meet international standards — accurate, legally recognised, and delivered with care.
            </p>
          </div>

          <div className="why-grid">
            <div className="why-col reveal reveal--left">
              <p className="why-col__heading">Our Standards</p>
              <ul className="why-list">
                {[
                  { icon: '✓', title: 'Accuracy & Completeness', desc: 'Every word is faithfully translated without omission or distortion.' },
                  { icon: '✓', title: 'Sworn Declaration', desc: 'Signed by a qualified translator or notary, depending on jurisdiction.' },
                  { icon: '✓', title: 'Official Recognition', desc: 'Accepted by government offices, embassies, and institutions worldwide.' },
                  { icon: '✓', title: 'Confidentiality', desc: 'Strict protocols to protect your sensitive information at every step.' },
                ].map((item) => (
                  <li key={item.title} className="why-item">
                    <span className="why-item__icon">{item.icon}</span>
                    <div>
                      <p className="why-item__title">{item.title}</p>
                      <p className="why-item__desc">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="why-divider" />

            <div className="why-col reveal reveal--right">
              <p className="why-col__heading">🔒 Why Choose Us</p>
              <ul className="why-list">
                {[
                  { icon: '→', title: 'Native Linguists', desc: 'Subject-matter experts who understand the nuance behind every word.' },
                  { icon: '→', title: 'Legal Compliance', desc: 'Meeting certification requirements across multiple jurisdictions.' },
                  { icon: '→', title: 'Fast Turnaround', desc: 'Reliable deadlines without ever compromising on quality.' },
                  { icon: '→', title: 'Global Reach', desc: 'Certified translations recognised across borders and institutions.' },
                ].map((item) => (
                  <li key={item.title} className="why-item">
                    <span className="why-item__icon why-item__icon--teal">{item.icon}</span>
                    <div>
                      <p className="why-item__title">{item.title}</p>
                      <p className="why-item__desc">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* TESTIMONIALS */}
      <div className="testimonials-section">
        <div className="testimonials-overlay" />
        <div className="testimonials-inner">
          <div className="testimonials-head reveal">
            <h2 className="testimonials-title">What Our Clients Say</h2>
          </div>

          <div className="testimonials-sources reveal">
            <a href="http://www.proz.com/profile/3076954" target="_blank" rel="noopener noreferrer" className="testimonials-source-link">
              View ProZ.com Reviews
            </a>
            <span className="testimonials-source-divider">·</span>
            <a href="https://g.co/kgs/xa3CdWw" target="_blank" rel="noopener noreferrer" className="testimonials-source-link">
              View Google Reviews
            </a>
          </div>

          <TestimonialsCarousel />
        </div>
      </div>

      {/* NEWSLETTER STRIP */}
      <div className="newsletter-strip reveal">
        <p className="newsletter-text">📬 Stay updated with our latest news and insights</p>
        <a
          href="https://www.linkedin.com/build-relation/newsletter-follow?entityUrn=7389341151398453248"
          target="_blank"
          rel="noopener noreferrer"
          className="newsletter-btn"
        >
          Subscribe on LinkedIn
        </a>
      </div>

      <style>{`
        /* ── SCROLL REVEAL ── */
        .reveal { opacity:0; transform:translateY(32px); transition:opacity 0.65s ease,transform 0.65s ease; }
        .reveal.visible { opacity:1; transform:translateY(0); }
        .reveal--left  { transform:translateX(-40px) translateY(16px); }
        .reveal--right { transform:translateX(40px) translateY(16px); }
        .reveal--left.visible, .reveal--right.visible { transform:translateX(0) translateY(0); }

        /* ── PAGE ── */
        .services-page { background-color:var(--color-bg-subtle); padding-bottom:0; }

        /* ── HEADER ── */
        .services-header {
          position:relative;
          background-size:cover;
          background-position:center center;
          background-repeat:no-repeat;
          padding:110px 40px 90px;
          text-align:center;
        }
        .services-header__overlay {
          position:absolute;
          inset:0;
          background: rgba(5, 30, 35, 0.72);
          z-index:0;
        }
        .services-header__overlay::after {
          content:'';
          position:absolute;
          inset:0;
          background: linear-gradient(
            180deg,
            rgba(5,30,35,0.45) 0%,
            rgba(10,80,90,0.15) 40%,
            rgba(10,80,90,0.15) 60%,
            rgba(5,30,35,0.55) 100%
          );
        }
        .services-eyebrow,.services-title,.services-subtitle { position:relative; z-index:1; }
        .services-eyebrow {
          display:inline-flex; align-items:center; gap:12px;
          font-family:var(--font-family-heading); font-size:11px; font-weight:700;
          letter-spacing:0.14em; text-transform:uppercase; color:#7ee8d8; margin-bottom:24px;
        }
        .services-eyebrow::before,.services-eyebrow::after {
          content:''; display:block; width:28px; height:1.5px; background:#7ee8d8; border-radius:2px;
        }
        .services-title {
          font-family:var(--font-family-heading); font-size:clamp(5rem,5vw,3rem);
          font-weight:800; color:#fff; line-height:1.15; max-width:650px; margin:0 auto 20px;
          text-shadow: 0 2px 12px rgba(0,0,0,0.4);
        }
        .services-title em { font-style:normal; color:#7ee8d8; }
        .services-subtitle {
          font-family:var(--font-family-body); font-size:16px; color:rgba(255,255,255,0.88);
          max-width:560px; margin:0 auto; line-height:1.75;
          text-shadow: 0 1px 6px rgba(0,0,0,0.35);
        }

        /* ── SERVICE LIST ── */
        .services-list {
          width:100%; max-width:var(--container-max-xl); margin:0 auto;
          padding:var(--spacing-16) var(--section-padding-x) var(--spacing-16);
          display:flex; flex-direction:column; gap:var(--spacing-20);
        }
        .service-row {
          display:grid; grid-template-columns:1fr 1fr;
          gap:var(--spacing-12); align-items:center;
        }
        .service-row--reverse .service-row__image-outer { order:2; }
        .service-row--reverse .service-row__content     { order:1; }

        .service-row__image-outer {
          position:relative;
          width:85%;
          justify-self:start;
        }
        .service-row--reverse .service-row__image-outer {
          justify-self:end;
        }

        .service-row__image-wrap {
          position:relative;
          border-radius:var(--radius-2xl);
          overflow:hidden;
          box-shadow:var(--shadow-xl);
          aspect-ratio:4/3;
          width:100%;
        }
        .service-row__image {
          position:absolute; inset:0; width:100%; height:100%; object-fit:cover;
          display:block; transition:transform var(--transition-slow);
        }
        .service-row__image-wrap:hover .service-row__image { transform:scale(1.03); }
        .service-row__image-wrap::after {
          content:''; position:absolute; bottom:0; left:0; right:0;
          height:5px; background:var(--color-brand); z-index:2;
        }
        .service-row__badge {
          position:absolute; top:var(--spacing-5); left:var(--spacing-5);
          background:var(--color-brand); color:#fff;
          font-family:var(--font-family-heading); font-size:var(--font-size-2xs);
          font-weight:var(--font-weight-bold); letter-spacing:var(--letter-spacing-wider);
          text-transform:uppercase; padding:6px 16px; border-radius:var(--radius-full);
          z-index:3; box-shadow:0 2px 8px rgba(0,0,0,0.2);
        }

        .service-row__seal {
          position:absolute;
          bottom:-18px;
          right:-18px;
          width:136px;
          height:136px;
          object-fit:contain;
          z-index:5;
          border-radius:50%;
          background:rgba(255,255,255,0.92);
          box-shadow:0 4px 20px rgba(0,0,0,0.18), 0 1px 4px rgba(0,0,0,0.10);
          padding:6px;
          opacity:0;
          transform:rotate(-15deg) scale(0.4);
        }
        .service-row__image-outer.visible .service-row__seal {
          animation:seal-stamp-in 0.7s cubic-bezier(0.34,1.56,0.64,1) 0.45s forwards;
        }
        @keyframes seal-stamp-in {
          0%   { opacity:0; transform:rotate(-15deg) scale(0.4); }
          70%  { opacity:1; transform:rotate(4deg)   scale(1.06); }
          100% { opacity:1; transform:rotate(2deg)   scale(1); }
        }

        .service-row__content { display:flex; flex-direction:column; justify-content:center; padding:var(--spacing-4) 0; }
        .service-row__title {
          font-family:var(--font-family-heading); font-size:var(--font-size-3xl);
          font-weight:var(--font-weight-extrabold); color:var(--color-text-heading);
          margin-bottom:var(--spacing-4); line-height:var(--line-height-snug);
        }
        .service-row__divider {
          width:44px; height:3px; background:var(--color-brand);
          border-radius:var(--radius-full); margin-bottom:var(--spacing-5); flex-shrink:0;
        }
        .service-row__desc {
          font-family:var(--font-family-body); font-size:var(--font-size-base);
          color:var(--color-text-body); line-height:var(--line-height-relaxed); margin-bottom:var(--spacing-6);
        }
        .service-row__features {
          list-style:none; padding:0; display:flex; flex-wrap:wrap;
          gap:var(--spacing-2); margin-bottom:var(--spacing-6);
        }
        .service-row__feature-pill {
          font-family:var(--font-family-body); font-size:var(--font-size-sm);
          font-weight:var(--font-weight-medium); color:var(--color-teal-700);
          background:var(--color-teal-50); border:1.5px solid var(--color-teal-200);
          padding:6px 16px; border-radius:var(--radius-full); white-space:nowrap;
        }
        .service-row__cta { align-self:flex-start; margin-top:var(--spacing-4); }

        /* ── EXTRAS ── */
        .service-extras { margin-bottom:var(--spacing-4); }
        .service-extras__label {
          font-family:var(--font-family-heading); font-size:var(--font-size-sm);
          font-weight:var(--font-weight-bold); color:var(--color-text-heading); margin-bottom:var(--spacing-3);
        }
        .service-extras__video-list { list-style:none; padding:0; margin:0; display:flex; flex-direction:column; gap:var(--spacing-2); }
        .video-card {
          display:flex; align-items:center; gap:var(--spacing-3); padding:10px 14px;
          background:#fff; border:1px solid var(--color-border); border-radius:var(--radius-lg);
          text-decoration:none; transition:box-shadow var(--transition-fast),transform var(--transition-fast),border-color var(--transition-fast);
          box-shadow:var(--shadow-xs);
        }
        .video-card:hover { border-color:var(--color-brand); box-shadow:0 4px 16px rgba(42,159,164,0.15); transform:translateX(4px); }
        .video-card__play {
          display:flex; align-items:center; justify-content:center;
          width:30px; height:30px; border-radius:50%;
          background:var(--color-brand); color:#fff;
          flex-shrink:0; transition:transform var(--transition-fast);
        }
        .video-card:hover .video-card__play { transform:scale(1.1); }
        .video-card__label {
          font-family:var(--font-family-body); font-size:var(--font-size-sm);
          font-weight:var(--font-weight-medium); color:var(--color-text-heading); flex:1; line-height:1.4;
        }
        .video-card__badge {
          font-family:var(--font-family-heading); font-size:var(--font-size-2xs); font-weight:var(--font-weight-bold);
          letter-spacing:0.05em; color:#FF0000; background:#fff0f0; border:1px solid #ffd0d0;
          padding:2px 8px; border-radius:var(--radius-full); flex-shrink:0; white-space:nowrap;
        }
        .service-extras__article-link {
          display:inline-flex; align-items:center; font-family:var(--font-family-heading);
          font-size:var(--font-size-sm); font-weight:var(--font-weight-bold);
          color:var(--color-brand); text-decoration:none; transition:color var(--transition-fast);
        }
        .service-extras__article-link:hover { color:var(--color-brand-dark); text-decoration:underline; }

        /* ── SAMPLE WORK DROPDOWN ── */
        .sample-dropdown__toggle {
          display:flex; align-items:center; justify-content:space-between; gap:var(--spacing-3);
          width:100%; background:#fff; border:1.5px solid var(--color-teal-200);
          border-radius:var(--radius-lg); padding:12px 16px; cursor:pointer;
          font-family:var(--font-family-heading); font-size:var(--font-size-sm);
          font-weight:var(--font-weight-bold); color:var(--color-text-heading);
          transition:border-color var(--transition-fast), box-shadow var(--transition-fast), background var(--transition-fast);
        }
        .sample-dropdown__toggle:hover {
          border-color:var(--color-brand); box-shadow:0 4px 16px rgba(42,159,164,0.12);
        }
        .sample-dropdown__toggle--open {
          border-color:var(--color-brand);
          background:var(--color-teal-50);
          border-bottom-left-radius:0; border-bottom-right-radius:0;
        }
        .sample-dropdown__toggle-text { display:flex; align-items:center; gap:10px; }
        .sample-dropdown__count {
          display:inline-flex; align-items:center; justify-content:center;
          min-width:20px; height:20px; padding:0 6px; border-radius:var(--radius-full);
          background:var(--color-teal-100); color:var(--color-teal-700);
          font-family:var(--font-family-heading); font-size:11px; font-weight:700;
        }
        .sample-dropdown__chevron {
          flex-shrink:0; color:var(--color-brand);
          transition:transform 0.28s cubic-bezier(0.4,0,0.2,1);
        }
        .sample-dropdown__toggle--open .sample-dropdown__chevron { transform:rotate(180deg); }
        .sample-dropdown__panel {
          overflow:hidden;
          max-height:0px;
          transition:max-height 0.32s cubic-bezier(0.4,0,0.2,1);
          border:1.5px solid var(--color-teal-200); border-top:none;
          border-bottom-left-radius:var(--radius-lg); border-bottom-right-radius:var(--radius-lg);
        }
        .sample-dropdown__panel .service-extras__video-list { padding:10px; }
        .sample-dropdown__panel .video-card { box-shadow:none; }

        /* ── STEPS ── */
        .service-extras__steps {
          padding: 0;
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: var(--spacing-3);
        }
        .service-extras__step {
          display: flex;
          align-items: flex-start;
          gap: var(--spacing-3);
        }
        .service-extras__step-num {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 26px;
          height: 26px;
          min-width: 26px;
          border-radius: 50%;
          background: var(--color-brand);
          color: #fff;
          font-family: var(--font-family-heading);
          font-size: 12px;
          font-weight: 700;
          flex-shrink: 0;
          margin-top: 1px;
        }
        .service-extras__step-text {
          font-family: var(--font-family-body);
          font-size: var(--font-size-sm);
          color: var(--color-text-body);
          line-height: var(--line-height-relaxed);
          padding-top: 3px;
        }

        /* ── WHY SECTION ── */
        .why-section { background:var(--color-bg-dark); padding:var(--spacing-20) var(--section-padding-x); }
        .why-inner { max-width:var(--container-max-xl); margin:0 auto; }
        .why-header { text-align:center; margin-bottom:var(--spacing-12); }
        .why-eyebrow {
          font-family:var(--font-family-heading); font-size:var(--font-size-xs);
          font-weight:var(--font-weight-bold); letter-spacing:var(--letter-spacing-widest);
          text-transform:uppercase; color:var(--color-accent); margin-bottom:var(--spacing-3);
        }
        .why-title {
          font-family:var(--font-family-heading); font-size:var(--font-size-3xl);
          font-weight:var(--font-weight-extrabold); color:#fff; margin-bottom:var(--spacing-4);
          line-height:var(--line-height-tight);
        }
        .why-subtitle {
          font-family:var(--font-family-body); font-size:var(--font-size-base);
          color:var(--color-slate-300); max-width:560px; margin:0 auto; line-height:var(--line-height-relaxed);
        }
        .why-grid { display:grid; grid-template-columns:1fr 1px 1fr; gap:var(--spacing-10); align-items:start; }
        .why-divider { background:rgba(255,255,255,0.1); width:1px; align-self:stretch; }
        .why-col__heading {
          font-family:var(--font-family-heading); font-size:var(--font-size-sm);
          font-weight:var(--font-weight-bold); letter-spacing:var(--letter-spacing-wide);
          text-transform:uppercase; color:var(--color-accent); margin-bottom:var(--spacing-6);
          padding-bottom:var(--spacing-3); border-bottom:1px solid rgba(78,205,196,0.25);
        }
        .why-list { list-style:none; padding:0; display:flex; flex-direction:column; gap:var(--spacing-5); }
        .why-item { display:flex; gap:var(--spacing-4); align-items:flex-start; }
        .why-item__icon {
          display:flex; align-items:center; justify-content:center;
          width:28px; height:28px; border-radius:50%; background:rgba(255,255,255,0.08);
          color:#fff; font-size:13px; font-weight:700; flex-shrink:0; margin-top:2px;
        }
        .why-item__icon--teal { background:rgba(78,205,196,0.15); color:var(--color-accent); }
        .why-item__title {
          font-family:var(--font-family-heading); font-size:var(--font-size-sm);
          font-weight:var(--font-weight-bold); color:#fff; margin-bottom:var(--spacing-1);
        }
        .why-item__desc {
          font-family:var(--font-family-body); font-size:var(--font-size-sm);
          color:var(--color-slate-300); line-height:var(--line-height-relaxed);
        }

        /* ── TESTIMONIALS SECTION ── */
        .testimonials-section {
          position:relative; background:var(--color-bg-dark);
          padding:var(--spacing-20) var(--section-padding-x); overflow:hidden;
        }
        .testimonials-section::before {
          content:''; position:absolute; inset:0;
          background:radial-gradient(ellipse 70% 60% at 50% 0%, rgba(42,159,164,0.12) 0%, transparent 70%);
          pointer-events:none;
        }
        .testimonials-overlay { display:none; }
        .testimonials-inner { position:relative; z-index:1; max-width:700px; margin:0 auto; }
        .testimonials-head { text-align:center; margin-bottom:var(--spacing-4); }
        .testimonials-title {
          font-family:var(--font-family-heading); font-size:clamp(1.6rem,3.5vw,2.4rem);
          font-weight:800; color:#fff; line-height:1.2; margin-bottom:12px;
        }
        .testimonials-sources {
          display:flex; align-items:center; justify-content:center;
          gap:var(--spacing-3); margin-bottom:var(--spacing-10);
        }
        .testimonials-source-link {
          font-family:var(--font-family-heading); font-size:var(--font-size-sm);
          font-weight:var(--font-weight-semibold); color:var(--color-accent);
          text-decoration:none; border-bottom:1px solid rgba(78,205,196,0.4);
          transition:color var(--transition-fast),border-color var(--transition-fast);
        }
        .testimonials-source-link:hover { color:#fff; border-color:#fff; }
        .testimonials-source-divider { color:rgba(255,255,255,0.4); font-size:var(--font-size-lg); }

        /* ── AUTO-SLIDE PROGRESS BAR ── */
        .tc-progress-bar {
          width: 100%;
          height: 2px;
          background: rgba(255,255,255,0.08);
          border-radius: 2px;
          margin-bottom: 16px;
          overflow: hidden;
        }
        .tc-progress-fill {
          height: 100%;
          width: 0%;
          background: var(--color-accent);
          border-radius: 2px;
          animation: tc-progress ${AUTO_SLIDE_INTERVAL}ms linear forwards;
        }
        .tc-progress-fill--paused {
          animation-play-state: paused;
        }
        @keyframes tc-progress {
          from { width: 0%; }
          to   { width: 100%; }
        }

        /* ── CAROUSEL ── */
        .tc-shell { width:100%; }
        .tc-card {
          background:rgba(255,255,255,0.05); border:1px solid rgba(78,205,196,0.18);
          border-radius:20px; padding:36px 40px; backdrop-filter:blur(10px);
          min-height:280px; display:flex; flex-direction:column; gap:20px;
        }
        .tc-card--enter-right { animation:tc-slide-from-right 0.4s cubic-bezier(0.25,0.46,0.45,0.94) both; }
        .tc-card--enter-left  { animation:tc-slide-from-left  0.4s cubic-bezier(0.25,0.46,0.45,0.94) both; }
        @keyframes tc-slide-from-right {
          from { opacity:0; transform:translateX(48px) scale(0.97); }
          to   { opacity:1; transform:translateX(0)    scale(1); }
        }
        @keyframes tc-slide-from-left {
          from { opacity:0; transform:translateX(-48px) scale(0.97); }
          to   { opacity:1; transform:translateX(0)     scale(1); }
        }
        .tc-card__top { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; }
        .tc-badge {
          display:inline-flex; align-items:center; gap:6px; padding:5px 12px; border-radius:999px;
          font-family:var(--font-family-heading); font-size:12px; font-weight:700;
        }
        .tc-badge--proz  { background:rgba(78,205,196,0.1);   border:1px solid rgba(78,205,196,0.25); }
        .tc-badge--google{ background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.15); color:#fff; }
        .tc-badge--google span { color:rgba(255,255,255,0.8); font-size:13px; }
        .tc-badge--direct{ background:rgba(78,205,196,0.1);   border:1px solid rgba(78,205,196,0.25); }
        .tc-badge__text  { color:var(--color-accent); font-size:11px; letter-spacing:0.06em; text-transform:uppercase; }
        .tc-card__quote {
          font-family:var(--font-family-body); font-size:var(--font-size-base);
          color:rgba(255,255,255,0.88); line-height:1.8; font-style:italic; margin:0; flex:1;
        }
        .tc-card__open-quote,.tc-card__close-quote {
          font-size:2.5rem; line-height:0; vertical-align:-0.5rem;
          color:var(--color-accent); opacity:0.5; font-style:normal;
        }
        .tc-card__open-quote  { margin-right:4px; }
        .tc-card__close-quote { margin-left:4px; }
        .tc-card__author-row  { display:flex; align-items:center; gap:14px; margin-top:4px; }
        .tc-card__avatar-wrap { flex-shrink:0; }
        .tc-card__company-logo {
          height:36px; max-width:110px; object-fit:contain;
          opacity:0.85; border-radius:4px;
        }
        .tc-card__author-name { font-family:var(--font-family-heading); font-size:var(--font-size-sm); font-weight:700; color:#fff; margin:0 0 2px; }
        .tc-card__author-role { font-family:var(--font-family-body); font-size:12px; color:var(--color-slate-400); margin:0; }
        .tc-card__time        { color:rgba(255,255,255,0.3); }
        .tc-nav { display:flex; align-items:center; justify-content:center; gap:20px; margin-top:28px; }
        .tc-arrow {
          display:flex; align-items:center; justify-content:center;
          width:40px; height:40px; border-radius:50%;
          background:rgba(255,255,255,0.06); border:1px solid rgba(78,205,196,0.2);
          color:rgba(255,255,255,0.7); cursor:pointer;
          transition:background 0.2s,border-color 0.2s,color 0.2s;
        }
        .tc-arrow:hover:not(:disabled) { background:rgba(42,159,164,0.2); border-color:rgba(78,205,196,0.5); color:#fff; }
        .tc-arrow:disabled { opacity:0.28; cursor:not-allowed; }
        .tc-dots { display:flex; align-items:center; gap:8px; }
        .tc-dot {
          width:8px; height:8px; border-radius:50%;
          background:rgba(255,255,255,0.2); border:none; cursor:pointer;
          transition:background 0.2s,transform 0.2s; padding:0;
        }
        .tc-dot--active { background:var(--color-accent); transform:scale(1.3); }
        .tc-dot:hover:not(.tc-dot--active) { background:rgba(255,255,255,0.45); }
        .tc-counter { text-align:center; font-family:var(--font-family-heading); font-size:11px; color:rgba(255,255,255,0.3); letter-spacing:0.1em; margin-top:12px; }

        /* ── NEWSLETTER ── */
        .newsletter-strip {
          background:var(--color-teal-50); border-top:1px solid var(--color-teal-200);
          border-bottom:1px solid var(--color-teal-200);
          display:flex; align-items:center; justify-content:center;
          gap:var(--spacing-6); flex-wrap:wrap;
          padding:var(--spacing-6) var(--section-padding-x); text-align:center; margin:0;
        }
        .newsletter-text { font-family:var(--font-family-body); font-size:var(--font-size-base); color:var(--color-teal-800); font-weight:var(--font-weight-medium); }
        .newsletter-btn {
          display:inline-flex; align-items:center; gap:var(--spacing-2);
          padding:10px 22px; background:#0077B5; color:#fff;
          font-family:var(--font-family-heading); font-size:var(--font-size-sm);
          font-weight:var(--font-weight-bold); border-radius:var(--radius-full);
          text-decoration:none; transition:background var(--transition-fast); white-space:nowrap;
        }
        .newsletter-btn:hover { background:#005f8e; }

        /* ── RESPONSIVE ── */
        @media (max-width: 900px) {
          .service-row, .service-row--reverse { grid-template-columns:1fr; gap:var(--spacing-8); }
          .service-row--reverse .service-row__image-outer { order:1; }
          .service-row--reverse .service-row__content     { order:2; }
          .service-row__image-outer,
          .service-row--reverse .service-row__image-outer { width:100%; justify-self:stretch; }
          .service-row__title  { font-size:var(--font-size-2xl); }
          .services-title      { font-size:var(--font-size-3xl); }
          .services-list       { gap:var(--spacing-14); }
          .why-grid            { grid-template-columns:1fr; }
          .why-divider         { display:none; }
          .why-title           { font-size:var(--font-size-2xl); }
          .tc-card             { padding:28px 24px; }
        }
        @media (max-width: 600px) {
          .service-row__feature-pill { font-size:var(--font-size-xs); }
          .newsletter-strip          { flex-direction:column; }
          .tc-card                   { padding:24px 20px; min-height:unset; }
          .tc-card__quote            { font-size:var(--font-size-sm); }
          .service-row__seal         { width:110px; height:110px; }
        }
      `}</style>

    </section>
  )
}