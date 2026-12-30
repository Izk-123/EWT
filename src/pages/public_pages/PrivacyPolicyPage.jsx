import { useEffect, useRef, useState } from 'react'
import heroImg from '../../assets/images/PrivacyPolicyPage/hero.jpg'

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

function FadeIn({ children, delay = 0, className = '', id }) {
  const { ref, visible } = useFadeIn()
  return (
    <div
      ref={ref}
      id={id}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(20px)',
        transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  )
}

const sections = [
  {
    id: 'information-we-collect',
    title: 'Information We Collect',
    body: [
      { type: 'p', text: 'We ONLY collect personal information that you provide to us voluntarily, including your name, email address, phone number, and any other information you choose to provide when contacting us or using our services.' },
    ],
  },
  {
    id: 'how-we-use-information',
    title: 'How We Use Your Information',
    body: [
      { type: 'p', text: 'We use the information we collect to communicate with you, process your requests for translation services, improve our website and services, and comply with legal requirements.' },
      { type: 'p', text: 'We may also use your information to send you promotional materials or updates about our services, but you can opt out of receiving these communications at any time, or by communicating to us should that be necessary.' },
    ],
  },
  {
    id: 'disclosure-of-information',
    title: 'Disclosure of Information',
    body: [
      { type: 'p', text: 'We may share your personal information with trusted third-party service providers who assist us in operating our website, conducting our business, or providing translation services to you.' },
      { type: 'p', text: 'We may also disclose your information in response to legal processes or to protect our rights.' },
    ],
  },
  {
    id: 'data-security',
    title: 'Data Security',
    body: [
      { type: 'p', text: 'We take reasonable measures at our disposal, and to the best of our ability, to protect the security of your personal information and prevent unauthorized access, disclosure, or alteration.' },
      { type: 'p', text: 'However, no method of transmission over the Internet or electronic storage is completely secure, so we cannot guarantee absolute security.' },
    ],
  },
  {
    id: 'childrens-privacy',
    title: "Children's Privacy",
    body: [
      { type: 'p', text: 'Our website and services are not directed at children under the age of 15, and we do not knowingly collect personal information from children.' },
      { type: 'p', text: 'If you are a parent or guardian and believe that your child has provided us with personal information, please contact us so we can delete it.' },
    ],
  },
  {
    id: 'changes-to-policy',
    title: 'Changes to this Privacy Policy',
    body: [
      { type: 'p', text: 'We reserve all rights to update or change this Privacy Policy at any given time, and any changes will be effective immediately upon posting on our website.' },
      { type: 'p', text: 'We encourage you to review this Privacy Policy periodically for any updates or changes.' },
    ],
  },
]

export default function PrivacyPolicyPage() {
  return (
    <>
      <style>{`
        .pp-page { font-family: var(--font-family-body); background: var(--color-bg-page); }

        /* ── Hero ── */
        .pp-hero {
          position: relative;
          background-size: cover; background-position: center;
          padding: 72px 40px 60px;
          text-align: center; overflow: hidden;
        }
        .pp-hero__wash {
          position: absolute; inset: 0;
          background: linear-gradient(160deg, rgba(10,74,80,0.96) 0%, rgba(13,110,110,0.85) 50%, rgba(10,138,122,0.75) 100%);
        }
        .pp-hero__content { position: relative; z-index: 1; max-width: 760px; margin: 0 auto; }
        .pp-hero__eyebrow {
          display: inline-flex; align-items: center; gap: 12px;
          font-family: var(--font-family-heading);
          font-size: 11px; font-weight: 700; letter-spacing: 0.14em;
          text-transform: uppercase; color: #7ee8d8; margin-bottom: 24px;
        }
        .pp-hero__eyebrow::before, .pp-hero__eyebrow::after {
          content: ''; display: block; width: 28px; height: 1.5px; background: #7ee8d8; border-radius: 2px;
        }
        .pp-hero h1 {
          font-family: var(--font-family-heading);
          font-size: clamp(2.2rem, 5vw, 4.4rem); font-weight: 800;
          color: #fff; line-height: 1.1; letter-spacing: -0.03em;
          margin: 0 auto 16px;
        }
        .pp-hero__sub {
          font-family: var(--font-family-body); font-size: 15px;
          color: rgba(255,255,255,0.75); max-width: 480px;
          margin: 0 auto; line-height: 1.7;
        }

        .hero-eyebrow { opacity: 0; transform: translateY(12px); animation: fadeUp 0.55s ease 0.1s forwards; }
        .hero-h1      { opacity: 0; transform: translateY(18px); animation: fadeUp 0.65s ease 0.25s forwards; }
        .hero-sub     { opacity: 0; transform: translateY(14px); animation: fadeUp 0.55s ease 0.45s forwards; }
        @keyframes fadeUp { to { opacity: 1; transform: translateY(0); } }

        /* ── Document layout: sticky table of contents + plain numbered sections ── */
        .pp-section { padding: 64px 40px 100px; background: #fff; }
        .pp-layout {
          max-width: 1140px; margin: 0 auto;
          display: grid; grid-template-columns: 220px 1fr;
          gap: 64px; align-items: start;
        }
        @media (max-width: 900px) { .pp-layout { grid-template-columns: 1fr; gap: 32px; } }

        .pp-nav { position: sticky; top: 32px; }
        @media (max-width: 900px) { .pp-nav { display: none; } }
        .pp-nav__title {
          display: block; font-family: var(--font-family-body);
          font-size: 11px; font-weight: 700; letter-spacing: 0.14em;
          text-transform: uppercase; color: var(--color-teal-500); margin-bottom: 14px;
        }
        .pp-nav ol {
          list-style: none; margin: 0; padding: 0;
          display: flex; flex-direction: column;
          border-left: 1px solid #e3f3f3;
        }
        .pp-nav a {
          display: block; padding: 7px 0 7px 16px; margin-left: -1px;
          border-left: 2px solid transparent;
          font-family: var(--font-family-body); font-size: 13px; line-height: 1.4;
          color: var(--color-text-muted); text-decoration: none;
          transition: color 0.2s, border-color 0.2s;
        }
        .pp-nav a:hover { color: var(--color-teal-600); border-color: #b3e5e6; }

        .pp-content { max-width: 700px; }
        .pp-updated {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 6px 14px; margin-bottom: 1.75rem;
          background: #f0fafa; border: 1px solid #b3e5e6; border-radius: 999px;
          font-family: var(--font-family-body); font-size: 12px; font-weight: 600;
          color: var(--color-teal-600);
        }
        .pp-intro p {
          font-family: var(--font-family-body); font-size: 15px;
          line-height: 1.8; color: var(--color-text-body);
        }

        .pp-article { margin-top: 1rem; display: flex; flex-direction: column; }
        .pp-block { scroll-margin-top: 32px; padding-top: 36px; border-top: 1px solid #eef5f5; }
        .pp-block:first-of-type { padding-top: 0; border-top: none; }
        .pp-block__heading { display: flex; align-items: baseline; gap: 12px; margin-bottom: 0.85rem; }
        .pp-block__num {
          font-family: var(--font-family-heading); font-size: 13px; font-weight: 800;
          letter-spacing: 0.04em; color: #b3e5e6;
        }
        .pp-block h2 {
          font-family: var(--font-family-heading); font-size: 18px; font-weight: 800;
          color: var(--color-text-heading); letter-spacing: -0.01em;
        }
        .pp-block p {
          font-family: var(--font-family-body); font-size: 14.5px;
          line-height: 1.8; color: var(--color-text-body); margin-bottom: 0.7rem;
        }
        .pp-block p:last-child { margin-bottom: 0; }
        .pp-block ul {
          list-style: none; margin: 0.4rem 0 0; padding: 0;
          display: flex; flex-direction: column; gap: 0.6rem;
        }
        .pp-block li {
          font-family: var(--font-family-body); font-size: 14.5px;
          line-height: 1.78; color: var(--color-text-body);
          padding-left: 15px; position: relative;
        }
        .pp-block li::before {
          content: ''; position: absolute; left: 0; top: 9px;
          width: 5px; height: 5px; border-radius: 50%; background: var(--color-teal-500);
        }

        .pp-contact {
          scroll-margin-top: 32px;
          margin-top: 36px; padding: 28px 30px;
          background: #f8fffe; border: 1px solid #d9f2f2; border-radius: 16px;
        }
        .pp-contact h2 {
          font-family: var(--font-family-heading); font-size: 18px; font-weight: 800;
          color: var(--color-text-heading); margin-bottom: 0.6rem; letter-spacing: -0.01em;
        }
        .pp-contact p {
          font-family: var(--font-family-body); font-size: 14.5px;
          line-height: 1.85; color: var(--color-text-body); margin: 0;
        }
        .pp-contact a { color: var(--color-teal-600); text-decoration: none; }
        .pp-contact a:hover { text-decoration: underline; }

        .pp-footer-note {
          margin-top: 2.5rem; padding-top: 1.75rem; border-top: 1px solid #eee;
          font-family: var(--font-family-body); font-size: 12.5px;
          line-height: 1.8; color: var(--color-text-muted);
        }

        /* ── WhatsApp ── */
        .pp-whatsapp {
          position: fixed; bottom: 1.5rem; right: 1.5rem; z-index: 500;
          display: inline-flex; align-items: center; gap: 8px;
          padding: 11px 20px; background: var(--color-teal-500); color: #fff;
          font-family: var(--font-family-heading); font-weight: 700;
          font-size: 13px; border-radius: 999px; text-decoration: none;
          box-shadow: 0 8px 32px rgba(42,159,164,0.4);
          transition: background 0.2s, transform 0.15s;
        }
        .pp-whatsapp:hover { background: var(--color-teal-600); transform: translateY(-2px); color: #fff; }
        .pp-whatsapp__dot {
          width: 8px; height: 8px; background: #4ade80;
          border-radius: 50%; flex-shrink: 0;
          animation: wa-pulse 2s ease-in-out infinite;
        }
        @keyframes wa-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.55; transform: scale(0.75); }
        }

        @media (max-width: 640px) {
          .pp-hero, .pp-section { padding-left: 20px; padding-right: 20px; }
          .pp-hero { padding-top: 52px; padding-bottom: 44px; }
        }
      `}</style>

      <div className="pp-page">

        {/* ── Hero ── */}
        <section className="pp-hero" style={{ backgroundImage: `url(${heroImg})` }}>
          <div className="pp-hero__wash" aria-hidden="true" />
          <div className="pp-hero__content">
            <div className="pp-hero__eyebrow hero-eyebrow">Earthwide Translations Ltd</div>
            <h1 className="hero-h1">Privacy Policy</h1>
            <p className="pp-hero__sub hero-sub">
              How we collect, use, and protect your information when you use our
              translation, interpretation, and live-streaming services.
            </p>
          </div>
        </section>

        {/* ── Document ── */}
        <section className="pp-section">
          <div className="pp-layout">

            <nav className="pp-nav" aria-label="Privacy Policy sections">
              <span className="pp-nav__title">On this page</span>
              <ol>
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`}>{String(i + 1).padStart(2, '0')}. {s.title}</a>
                  </li>
                ))}
                <li><a href="#contact">Contact Us</a></li>
              </ol>
            </nav>

            <div className="pp-content">
              <span className="pp-updated">Last updated: June 1, 2026</span>

              <div className="pp-intro">
                <p>
                  Earthwide Translations Ltd (hereafter referred to as "ETL") is a licensed Language
                  Service Provider incorporated with the Government of Malawi under the Companies Act,
                  No. 15 of 2013, officially registered under Company Number: COY-DJ534KL. As a
                  registered company, we are committed to protecting your privacy. This Privacy Policy
                  ("PP") outlines the types of personal information we collect, how we use it, and your
                  choices regarding your information. By accessing our website or using our services,
                  you consent to the terms of this Privacy Policy.
                </p>
              </div>

              <div className="pp-article">
                {sections.map((s, i) => (
                  <FadeIn key={s.id} id={s.id} delay={Math.min(i, 6) * 40} className="pp-block">
                    <div className="pp-block__heading">
                      <span className="pp-block__num">{String(i + 1).padStart(2, '0')}</span>
                      <h2>{s.title}</h2>
                    </div>
                    {s.body.map((b, j) =>
                      b.type === 'p' ? (
                        <p key={j}>{b.text}</p>
                      ) : (
                        <ul key={j}>
                          {b.items.map((item, k) => <li key={k}>{item}</li>)}
                        </ul>
                      )
                    )}
                  </FadeIn>
                ))}
              </div>

              <FadeIn id="contact" className="pp-contact">
                <h2>Contact Us</h2>
                <p>
                  Should you have any questions or concerns about this Privacy Policy or our
                  privacy practices, please contact us in the following ways:
                </p>
                <ul style={{ listStyle: 'none', margin: '0.75rem 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <li>Email: <a href="mailto:legal@earthwidetranslation.co.uk">legal@earthwidetranslation.co.uk</a></li>
                  <li>Facebook: <a href="https://lnkd.in/gdxbCdjZ" target="_blank" rel="noopener noreferrer">facebook.com/earthwidetranslations</a></li>
                  <li>WhatsApp: <a href="https://wa.me/265987807720" target="_blank" rel="noopener noreferrer">wa.me/265987807720</a></li>
                  <li>Instagram: <a href="https://www.instagram.com/earthwidetranslations/" target="_blank" rel="noopener noreferrer">instagram.com/earthwidetranslations</a></li>
                </ul>
              </FadeIn>

              <p className="pp-footer-note">
                By using our website or Services, you acknowledge that you have read and
                understood this Privacy Policy.<br />
                Last updated: 1/06/2026 · All rights reserved.
              </p>
            </div>

          </div>
        </section>

      </div>

      {/* ── WhatsApp sticky ── */}
      <a
        href="https://wa.me/265987807720"
        target="_blank"
        rel="noopener noreferrer"
        className="pp-whatsapp"
        aria-label="Text us on WhatsApp"
      >
        <span className="pp-whatsapp__dot" aria-hidden="true" />
        Text Us on WhatsApp
      </a>
    </>
  )
}