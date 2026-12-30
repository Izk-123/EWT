import { Helmet } from 'react-helmet-async';
import { useEffect, useRef, useState } from 'react'
import founderImg from '../../assets/images/OurStoryPage/founder.jpg'
import heroImg    from '../../assets/images/OurStoryPage/hero.jpg'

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

const timelineItems = [
  {
    period: "2013–2014",
    events: [
      { text: "First freelance transcription role with a UK-based platform during university studies." },
      { text: "Experimented with subtitling and transcription, laying the foundation for future translation work." },
    ],
  },
  {
    period: "2014",
    events: [
      { text: "Voice translations into Chichewa for a broadcasting TV series with colleague Alexious." },
      { text: "Used video editing skills to synchronize dubbed audio, making content accessible to local audiences." },
    ],
  },
  {
    period: "2017",
    events: [
      { text: "Invited to volunteer as a trainee translator for Chichewa publications and videos." },
      { text: "Attended in-house translation technique courses to refine professional skills." },
    ],
  },
  {
    period: "2020",
    label: "COVID-19 Era",
    events: [
      { text: "Transitioned to remote translation work with diverse teams." },
      { text: "Volunteered with Translators Without Borders, contributing to WFP, Learning Equality and UN projects." },
      { bold: "Earthwide Translation Services", prefix: "Registered ", suffix: " to meet growing demand for African languages." },
    ],
  },
  {
    period: "2021",
    events: [
      { bold: "Earthwide Translations Ltd", prefix: "Incorporated officially as ", suffix: " under the Companies Act." },
      { text: "Expanded services to French, Swahili, Bemba, Cinyanja, Xhosa, Zulu, Luganda, and more." },
    ],
  },
  {
    period: "2023",
    events: [
      { text: "Provided onsite livestreaming and simultaneous interpretation for an international conference in Lilongwe." },
      { bold: "120+ delegates from 50+ countries", prefix: "Served ", suffix: ", delivering services in French, English, and Portuguese." },
    ],
  },
  {
    period: "2024–2026",
    events: [
      { bold: "25+ local and international organizations", prefix: "Partnered with ", suffix: "." },
      { bold: "200+ languages worldwide", prefix: "Delivered translation and interpretation services in ", suffix: "." },
      { bold: "Global Language Services Provider (LSP)", prefix: "Established Earthwide Translations as a trusted ", suffix: "." },
    ],
  },
]

const milestones = [
  { icon: <><circle cx="12" cy="8" r="6"/><path d="M8.21 13.89L7 23l5-3 5 3-1.21-9.12"/></>, title: "The Beginning", desc: "Founded in 2017 as Earthwide Translation Services, we began by supporting NGOs, businesses, and community projects with accurate, reliable translations. In 2021, we formally incorporated as Earthwide Translations Ltd." },
  { icon: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>, title: "Built on People", desc: "Our strength lies in the diverse network of native translators, interpreters, and project managers who bring both linguistic expertise and industry knowledge." },
  { icon: <><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></>, title: "Growing Beyond Borders", desc: "Remote-first operations allow us to serve clients worldwide from our base in Malawi. We've partnered with 25+ organizations globally, delivering services in 200+ languages." },
  { icon: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></>, title: "Why We Exist", desc: "We don't just translate words — we connect people, cultures, and ideas. Earthwide Translations was born out of the belief that language is the key to opportunity." },
]

export default function OurStoryPage() {
  return (
    <>

    <Helmet>
        <title>Our Story & Global Journey|Earthwide Translations</title>
        <meta name="description" content="Discover how Earthwide Translations grew from local beginnings in Malawi to a global language services provider in 200+ languages." />
      </Helmet>
      <style>{`
        .story-page { font-family: var(--font-family-body); background: var(--color-bg-page); }

        /* ── Hero ── */
        .story-hero {
          position: relative;
          background-size: cover; background-position: center;
          padding: 72px 40px 60px;
          text-align: center; overflow: hidden;
        }
        .story-hero__wash {
          position: absolute; inset: 0;
          background: linear-gradient(160deg, rgba(10,74,80,0.96) 0%, rgba(13,110,110,0.85) 50%, rgba(10,138,122,0.75) 100%);
        }
        .story-hero__content { position: relative; z-index: 1; max-width: 2000px; margin: 0 auto; }
        .story-hero__eyebrow {
          display: inline-flex; align-items: center; gap: 12px;
          font-family: var(--font-family-heading);
          font-size: 11px; font-weight: 700; letter-spacing: 0.14em;
          text-transform: uppercase; color: #7ee8d8; margin-bottom: 24px;
        }
        .story-hero__eyebrow::before, .story-hero__eyebrow::after {
          content: ''; display: block; width: 28px; height: 1.5px; background: #7ee8d8; border-radius: 2px;
        }
        .story-hero h1 {
          font-family: var(--font-family-heading);
          font-size: clamp(2.4rem, 5.5vw, 5.8rem); font-weight: 800;
          color: #fff; line-height: 1.1; letter-spacing: -0.03em; 
          margin: 0 auto 20px;
        }
        .story-hero h1 em { font-style: normal; color: #7ee8d8; }
        .story-hero__sub {
          font-family: var(--font-family-body); font-size: 16px;
          color: rgba(255,255,255,0.78); max-width: 560px;
          margin: 0 auto; line-height: 1.75;
        }

        .hero-eyebrow { opacity: 0; transform: translateY(12px); animation: fadeUp 0.55s ease 0.1s forwards; }
        .hero-h1      { opacity: 0; transform: translateY(18px); animation: fadeUp 0.65s ease 0.25s forwards; }
        .hero-sub     { opacity: 0; transform: translateY(14px); animation: fadeUp 0.55s ease 0.45s forwards; }
        @keyframes fadeUp { to { opacity: 1; transform: translateY(0); } }

        /* ── Sections ── */
        .story-section { padding: 80px 40px; background: #fff; }
        .story-section.alt { background: #f8fffe; }
        .story-section.dark {
          background: linear-gradient(160deg, #0a3d42 0%, #0d6e6e 60%, #1a6168 100%);
          position: relative; overflow: hidden;
        }
        .story-section.dark::before {
          content: ''; position: absolute; inset: 0;
          background: radial-gradient(ellipse 60% 50% at 80% 20%, rgba(78,205,196,0.12) 0%, transparent 60%),
                      radial-gradient(ellipse 40% 40% at 20% 80%, rgba(42,159,164,0.1) 0%, transparent 60%);
          pointer-events: none;
        }
        .story-inner { max-width: 1160px; margin: 0 auto; position: relative; z-index: 1; }
        .story-label {
          display: block; font-family: var(--font-family-body);
          font-size: 11px; font-weight: 700; letter-spacing: 0.14em;
          text-transform: uppercase; color: var(--color-teal-500); margin-bottom: 10px;
        }
        .story-section.dark .story-label { color: #7ee8d8; }
        .story-title {
          font-family: var(--font-family-heading);
          font-size: clamp(1.8rem, 4vw, 2.6rem); font-weight: 800;
          line-height: 1.15; letter-spacing: -0.03em; margin-bottom: 1rem;
        }
        .story-body {
          font-family: var(--font-family-body); font-size: 15px;
          line-height: 1.78; color: var(--color-text-body); max-width: 640px;
        }
        .story-section.dark .story-body { color: rgba(255,255,255,0.78); }

        /* ── Milestones grid ── */
        .story-milestones {
          display: grid; grid-template-columns: repeat(4, 1fr);
          gap: 20px; margin-top: 2.5rem;
        }
        @media (max-width: 900px) { .story-milestones { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 560px) { .story-milestones { grid-template-columns: 1fr; } }

        .milestone-card {
          border-radius: 18px; padding: 28px 22px;
          display: flex; flex-direction: column; gap: 12px;
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }
        .milestone-card:hover { transform: translateY(-5px); box-shadow: 0 16px 48px rgba(0,0,0,0.1); }
        .milestone-card:nth-child(1) { background: linear-gradient(135deg, #e0f7f7, #f0fafa); border: 1px solid #b3e5e6; }
        .milestone-card:nth-child(1) .milestone-icon { background: #2a9fa4; }
        .milestone-card:nth-child(1) h3 { color: #0d6e6e; }
        .milestone-card:nth-child(1) p  { color: #4a6970; }
        .milestone-card:nth-child(2) { background: linear-gradient(135deg, #e8f4fd, #f0f8ff); border: 1px solid #bee3f8; }
        .milestone-card:nth-child(2) .milestone-icon { background: #2b6cb0; }
        .milestone-card:nth-child(2) h3 { color: #1a365d; }
        .milestone-card:nth-child(2) p  { color: #4a5568; }
        .milestone-card:nth-child(3) { background: linear-gradient(135deg, #e6fffa, #f0fff4); border: 1px solid #81e6d9; }
        .milestone-card:nth-child(3) .milestone-icon { background: #2ebdb4; }
        .milestone-card:nth-child(3) h3 { color: #065f46; }
        .milestone-card:nth-child(3) p  { color: #3d6b5e; }
        .milestone-card:nth-child(4) { background: linear-gradient(135deg, #e0f7f7, #f0fafa); border: 1px solid #b3e5e6; }
        .milestone-card:nth-child(4) .milestone-icon { background: #2a9fa4; }
        .milestone-card:nth-child(4) h3 { color: #0d6e6e; }
        .milestone-card:nth-child(4) p  { color: #4a6970; }

        .milestone-icon {
          width: 46px; height: 46px; border-radius: 12px; color: #fff;
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .milestone-icon svg { width: 22px; height: 22px; stroke: currentColor; fill: none; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
        .milestone-card h3 { font-family: var(--font-family-heading); font-size: 14px; font-weight: 700; line-height: 1.3; }
        .milestone-card p  { font-size: 13px; line-height: 1.75; }

        /* ── Founder split ── */
        .founder-split {
          display: grid; grid-template-columns: 1fr 1.4fr;
          gap: 64px; align-items: start;
        }
        @media (max-width: 768px) { .founder-split { grid-template-columns: 1fr; gap: 36px; } }

        /* Sticky left column: keeps the image+quote attached to the heading on load,
           then travels with the scroll alongside the bio text instead of leaving a
           static gap once the (much taller) right column runs on. It naturally stops
           tracking once it hits the bottom of its grid row, so it never drifts past
           the section into the timeline below. */
        .founder-visual {
          position: sticky;
          top: 32px; /* raise this (e.g. 96px) if your site has a fixed header */
          align-self: start;
        }
        @media (max-width: 768px) {
          .founder-visual { position: static; top: auto; }
        }

        .founder-img-wrap { position: relative; overflow: hidden; border-radius: 20px; }
        .founder-img-wrap__img {
          width: 100%; border-radius: 20px;
          box-shadow: 0 16px 48px rgba(0,0,0,0.15);
          object-fit: cover; display: block;
          transition: transform 0.5s ease;
        }
        .founder-img-wrap:hover .founder-img-wrap__img { transform: scale(1.03); }

        .founder-quote {
          margin-top: 24px; padding: 20px 24px;
          background: linear-gradient(135deg, #e0f7f7, #f0fafa);
          border-left: 3px solid var(--color-teal-500);
          border-radius: 0 12px 12px 0;
        }
        .founder-quote__text {
          font-family: Georgia, serif; font-style: italic;
          font-size: 15px; line-height: 1.75; color: #0d6e6e; margin-bottom: 8px;
        }
        .founder-quote__attr {
          font-family: var(--font-family-heading); font-size: 12px;
          font-weight: 700; color: var(--color-teal-600); letter-spacing: 0.06em;
        }

        .founder-content { display: flex; flex-direction: column; gap: 20px; }
        .founder-section h3 {
          font-family: var(--font-family-heading); font-size: 14px;
          font-weight: 700; color: var(--color-teal-700);
          letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: 8px;
        }
        .founder-section p {
          font-family: var(--font-family-body); font-size: 14px;
          line-height: 1.8; color: var(--color-text-body);
        }

        /* ── Timeline ── */
        .timeline { position: relative; margin-top: 2.5rem; }
        .timeline::before {
          content: ''; position: absolute;
          left: 120px; top: 0; bottom: 0; width: 1px;
          background: linear-gradient(180deg, #7ee8d8, rgba(126,232,216,0.1));
        }
        @media (max-width: 640px) { .timeline::before { left: 0; } }

        .timeline-item {
          display: flex; gap: 32px; margin-bottom: 40px; position: relative;
        }
        @media (max-width: 640px) { .timeline-item { flex-direction: column; gap: 12px; padding-left: 24px; } }

        .timeline-period {
          flex-shrink: 0; width: 100px; text-align: right;
          font-family: var(--font-family-heading); font-size: 13px;
          font-weight: 800; color: #7ee8d8; line-height: 1.3; padding-top: 2px;
        }
        .timeline-period__label {
          display: block; font-size: 10px; font-weight: 600;
          color: rgba(255,255,255,0.45); letter-spacing: 0.08em;
          text-transform: uppercase; margin-top: 2px;
        }
        @media (max-width: 640px) { .timeline-period { width: auto; text-align: left; } }

        .timeline-dot {
          flex-shrink: 0; width: 10px; height: 10px;
          background: #7ee8d8; border-radius: 50%;
          margin-top: 5px; box-shadow: 0 0 0 3px rgba(126,232,216,0.2);
          position: relative; z-index: 1;
        }
        @media (max-width: 640px) { .timeline-dot { position: absolute; left: 0; top: 4px; } }

        .timeline-body { flex: 1; }
        .timeline-body ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 6px; }
        .timeline-body li {
          font-family: var(--font-family-body); font-size: 14px;
          line-height: 1.75; color: rgba(255,255,255,0.78);
          padding-left: 16px; position: relative;
        }
        .timeline-body li::before {
          content: ''; position: absolute; left: 0; top: 10px;
          width: 5px; height: 5px; border-radius: 50%; background: #7ee8d8;
        }

        /* ── CTA ── */
        .story-cta {
          background: linear-gradient(135deg, #0a5e62 0%, #217f85 100%);
          padding: 72px 40px; text-align: center;
        }
        .story-cta__btns { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; margin-top: 2rem; }
        .story-cta__btn-primary {
          display: inline-flex; align-items: center; padding: 13px 30px;
          background: #fff; color: #0a5e62; border-radius: 999px;
          font-family: var(--font-family-heading); font-size: 13px;
          font-weight: 700; letter-spacing: 0.04em; text-decoration: none;
          box-shadow: 0 4px 16px rgba(0,0,0,0.15);
          transition: transform 0.15s, box-shadow 0.2s;
        }
        .story-cta__btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(0,0,0,0.2); color: #0a5e62; }
        .story-cta__btn-ghost {
          display: inline-flex; align-items: center; padding: 13px 30px;
          background: transparent; color: #fff; border-radius: 999px;
          font-family: var(--font-family-heading); font-size: 13px;
          font-weight: 700; letter-spacing: 0.04em;
          border: 1.5px solid rgba(255,255,255,0.55); text-decoration: none;
          transition: border-color 0.15s, background 0.15s;
        }
        .story-cta__btn-ghost:hover { border-color: #fff; background: rgba(255,255,255,0.1); color: #fff; }

        /* ── WhatsApp ── */
        .story-whatsapp {
          position: fixed; bottom: 1.5rem; right: 1.5rem; z-index: 500;
          display: inline-flex; align-items: center; gap: 8px;
          padding: 11px 20px; background: var(--color-teal-500); color: #fff;
          font-family: var(--font-family-heading); font-weight: 700;
          font-size: 13px; border-radius: 999px; text-decoration: none;
          box-shadow: 0 8px 32px rgba(42,159,164,0.4);
          transition: background 0.2s, transform 0.15s;
        }
        .story-whatsapp:hover { background: var(--color-teal-600); transform: translateY(-2px); color: #fff; }
        .story-whatsapp__dot {
          width: 8px; height: 8px; background: #4ade80;
          border-radius: 50%; flex-shrink: 0;
          animation: wa-pulse 2s ease-in-out infinite;
        }
        @keyframes wa-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.55; transform: scale(0.75); }
        }

        @media (max-width: 640px) {
          .story-section, .story-hero, .story-cta { padding-left: 20px; padding-right: 20px; }
          .story-hero { padding-top: 52px; padding-bottom: 44px; }
        }
      `}</style>

      <div className="story-page">

        {/* ── Hero ── */}
        <section className="story-hero" style={{ backgroundImage: `url(${heroImg})` }}>
          <div className="story-hero__wash" aria-hidden="true" />
          <div className="story-hero__content">
            <div className="story-hero__eyebrow hero-eyebrow">Earthwide Translations Ltd</div>
            <h1 className="hero-h1"> 
              How Earthwide Translations <em><br />Was Born</em>
            </h1>
            <p className="story-hero__sub hero-sub">
              From a childhood passion for language to a global language services provider —
              this is the story of Earthwide Translations Ltd.
            </p>
          </div>
        </section>

        {/* ── Global Vision ── */}
        <section className="story-section">
          <div className="story-inner">
            <FadeIn>
              <span className="story-label">Our Story</span>
              <h2 className="story-title">
                <span style={{ color: 'var(--color-text-heading)' }}>Global vision,</span>{' '}
                <span style={{ color: 'var(--color-teal-500)' }}>local impact</span>
              </h2>
              <p className="story-body">
                Earthwide Translations Ltd began with a simple but powerful idea: <strong>bridging cultures
                through language</strong>. What started in Malawi as a small translation initiative has grown
                into a <strong>Global Language Services Provider (LSP)</strong> trusted by organizations across
                continents.
              </p>
            </FadeIn>
            <div className="story-milestones">
              {milestones.map(({ icon, title, desc }, i) => (
                <FadeIn key={title} delay={i * 80}>
                  <div className="milestone-card">
                    <div className="milestone-icon"><svg viewBox="0 0 24 24">{icon}</svg></div>
                    <h3>{title}</h3>
                    <p>{desc}</p>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ── Founder Story ── */}
        <section className="story-section alt">
          <div className="story-inner">
            <FadeIn>
              <span className="story-label">Words from the Founder & Senior Projects Lead</span>
              <h2 className="story-title">
                <span style={{ color: 'var(--color-text-heading)' }}>Golden Mhura —</span>{' '}
                <span style={{ color: 'var(--color-teal-500)' }}>Founder & Director</span>
              </h2>
            </FadeIn>

            <div className="founder-split" style={{ marginTop: '2rem' }}>
              <FadeIn className="founder-visual">
                <div className="founder-img-wrap">
                  <img src={founderImg} alt="Golden Mhura — Founder & Director" className="founder-img-wrap__img" />
                </div>
                <div className="founder-quote">
                  <p className="founder-quote__text">
                    "Language is the bridge that connects us all."
                  </p>
                  <span className="founder-quote__attr">— Golden Mhura, Founder & Director, Earthwide Translations Ltd</span>
                </div>
              </FadeIn>

              <FadeIn delay={120}>
                <div className="founder-content">
                  <div className="founder-section">
                    <h3>Childhood Inspiration</h3>
                    <p>
                      From a young age, language fascinated me. My siblings and I would interpret
                      magazine articles for fun — simulating conference settings at home. My brother
                      read the English version while I read the Chichewa copy, sentence by sentence,
                      as if we were standing at a podium. One magazine we interpreted was titled{' '}
                      <em>"We Need Good Neighbors"</em>{' '}
                      (<em>"Timafunika Anthu Abwino Okhala Nawo Pafupi"</em>) published in September
                      2002 when I was 7 years old. These playful sessions sparked my lifelong passion
                      for interpretation, inspired by the district conventions we attended with our parents.
                    </p>
                  </div>
                  <div className="founder-section">
                    <h3>First Steps into Media Translation</h3>
                    <p>
                      In 2014, a broadcasting TV series was introduced in several international
                      languages but not yet available in Chichewa. Together with my colleague
                      Alexious, we recorded <strong>voice translations into Chichewa</strong> for monthly
                      screenings. I used my video editing skills to insert the dubbed audio, lowering
                      the English volume without muting it completely. This allowed audiences to enjoy
                      the program in their own language while retaining the flavor of the original speakers.
                    </p>
                  </div>
                  <div className="founder-section">
                    <h3>Volunteer Work & Training</h3>
                    <p>
                      In 2017, I was invited by a nonprofit organization to volunteer as a{' '}
                      <strong>trainee translator for Chichewa publications and videos</strong>. It felt
                      like returning to those childhood simulations. I attended{' '}
                      <strong>in-house translation technique courses</strong> to refine my craft. Then,
                      during the COVID-19 pandemic, I began working remotely with diverse translation
                      teams — the turning point that led to founding a translation company.
                    </p>
                  </div>
                  <div className="founder-section">
                    <h3>Exploring Freelance Platforms</h3>
                    <p>
                      While working remotely, I explored freelance workspaces. In 2020, I joined{' '}
                      <strong>ProZ</strong>, where I built strong ratings supplying African languages. I
                      also volunteered with <strong>Translators Without Borders (now Clear Global)</strong>,
                      contributing to projects for the <strong>World Food Programme (WFP)</strong> and
                      other UN agencies and software translation of an e-learning platform by{' '}
                      <strong>Learning Equality</strong> into my native language, Chichewa. Earlier,
                      during my university days between 2013 and 2017, I had worked as a transcriptionist
                      for a UK-based platform, but translation and localization became my real talent.
                    </p>
                  </div>
                  <div className="founder-section">
                    <h3>Founding Earthwide Translations</h3>
                    <p>
                      As demand grew during the pandemic — especially for pharmaceutical companies such
                      as <strong>Sanofi, The Gates Foundation</strong> and <strong>Pfizer</strong> needing
                      urgent translations of COVID-19 vaccine documents — I registered{' '}
                      <strong>Earthwide Translation Services</strong> to meet the need. We expanded to
                      supply <strong>French, Swahili, Bemba, Cinyanja, Xhosa, Zulu, Luganda</strong>, and
                      more as a subcontractor of <strong>Smiley Translation Services from Thailand</strong>,
                      a Freelancers group specialized in South East Asian languages. Positive reviews on
                      platforms like Google and ProZ fueled growth, and soon we added{' '}
                      <strong>simultaneous interpretation and livestreaming services</strong>.
                    </p>
                  </div>
                  <div className="founder-section">
                    <h3>Milestones in Interpretation</h3>
                    <p>
                      In 2023 and 2026, Earthwide Translations provided{' '}
                      <strong>onsite livestreaming and simultaneous interpretation</strong> for an
                      international conference at the Bingu International Convention Centre in Lilongwe,
                      Malawi. Over <strong>120 delegates from 50+ countries</strong> attended in person,
                      with others joining via livestream. We delivered uninterrupted services in{' '}
                      <strong>French, English, and Portuguese</strong> for five days — a defining moment
                      in our journey.{' '}
                      <a href="https://g.co/kgs/xa3CdWw" target="_blank" rel="noopener noreferrer"
                        style={{ color: 'var(--color-teal-500)' }}>
                        Read reviews by our client here.
                      </a>
                    </p>
                  </div>
                  <div className="founder-section">
                    <h3>Today & Beyond</h3>
                    <p>
                      Since then, Earthwide Translations Ltd has partnered with{' '}
                      <strong>25+ local and international organizations</strong>, delivering services in{' '}
                      <strong>200+ languages worldwide</strong>. What began as childhood curiosity has
                      grown into a professional mission:{' '}
                      <strong>to connect people, cultures, and ideas through language.</strong>
                    </p>
                  </div>
                </div>
              </FadeIn>
            </div>
          </div>
        </section>

        {/* ── Timeline ── */}
        <section className="story-section dark">
          <div className="story-inner">
            <FadeIn>
              <span className="story-label">Our Journey</span>
              <h2 className="story-title">
                <span className="text-white">From curiosity</span>{' '}
                <span style={{ color: '#7ee8d8' }}>to global presence</span>
              </h2>
            </FadeIn>

            <div className="timeline">
              {timelineItems.map(({ period, label, events }, i) => (
                <FadeIn key={period} delay={i * 80}>
                  <div className="timeline-item">
                    <div className="timeline-period">
                      {period}
                      {label && <span className="timeline-period__label">{label}</span>}
                    </div>
                    <div className="timeline-dot" />
                    <div className="timeline-body">
                      <ul>
                        {events.map((ev, j) => (
                          <li key={j}>
                            {ev.text && ev.text}
                            {ev.bold && <>{ev.prefix}<strong>{ev.bold}</strong>{ev.suffix}</>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>

            <FadeIn>
              <p style={{ marginTop: '2rem', fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: '15px', color: 'rgba(255,255,255,0.6)', textAlign: 'center' }}>
                From childhood curiosity to global impact — a journey of passion, professionalism, and purpose.
              </p>
            </FadeIn>
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="story-cta">
          <FadeIn>
            <h2
              className="font-display font-extrabold text-white leading-tight"
              style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', letterSpacing: '-0.03em' }}
            >
              Ready to be part of our story?
            </h2>
            <p style={{ fontFamily: 'var(--font-family-body)', fontSize: '15px', color: 'rgba(255,255,255,0.8)', maxWidth: '520px', margin: '1rem auto 0', lineHeight: '1.75', textAlign: 'center' }}>
              Contact us today for seamless language services. Our team of dedicated project
              managers and professional linguists is ready to work on your next project.
            </p>
            <div className="story-cta__btns">
              <a href="/contact" className="story-cta__btn-primary">Get in Touch</a>
              <a href="/services" className="story-cta__btn-ghost">Explore Services</a>
            </div>
          </FadeIn>
        </section>

      </div>

      {/* ── WhatsApp sticky ── */}
      <a
        href="https://wa.me/265XXXXXXXXX"
        target="_blank"
        rel="noopener noreferrer"
        className="story-whatsapp"
        aria-label="Text us on WhatsApp"
      >
        <span className="story-whatsapp__dot" aria-hidden="true" />
        Text Us on WhatsApp
      </a>
    </>
  )
}