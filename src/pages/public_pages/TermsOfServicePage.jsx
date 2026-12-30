import { useEffect, useRef, useState } from 'react'
import heroImg from '../../assets/images/TermsOfServicePage/hero.jpg'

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
    id: 'services-provided',
    title: 'Services Provided',
    body: [
      { type: 'p', text: 'The Service Provider offers translation and live-streaming services for text, documents, audio, video, and other content as requested by the Client. The Services may include:' },
      { type: 'ul', items: [
        'Document translation',
        'Live-streaming services',
        'Website localization',
        'Subtitling and transcription services',
        'Interpretation services',
        'Proofreading and editing of translated content',
      ]},
      { type: 'p', text: 'The scope of Services will be agreed upon in writing prior to the commencement of any work.' },
    ],
  },
  {
    id: 'client-responsibilities',
    title: 'Client Responsibilities',
    body: [
      { type: 'ul', items: [
        'The Client must provide accurate, complete, and clear materials for translation, including any context and background information necessary to understand the subject matter.',
        'The Client agrees to pay all applicable fees for the Services rendered.',
        'The Client shall not request or authorize the translation of unlawful or offensive content, in accordance with Malawian laws.',
      ]},
    ],
  },
  {
    id: 'payment-terms',
    title: 'Payment Terms',
    body: [
      { type: 'ul', items: [
        'All fees are outlined in the Service Agreement or project quotation and may vary depending on the type of service, complexity, language pair, and urgency.',
        'Payment is due within 30 days of project completion unless otherwise agreed upon in writing.',
        'The Service Provider reserves the right to charge interest on overdue payments at the maximum rate permitted by law.',
        'In case of late payment, the Service Provider may suspend or cancel services until payment is received.',
      ]},
    ],
  },
  {
    id: 'confidentiality',
    title: 'Confidentiality',
    body: [
      { type: 'ul', items: [
        'The Service Provider agrees to maintain the confidentiality of all materials and information provided by the Client.',
        'The Client acknowledges that while the Service Provider will take reasonable measures to protect their information, absolute confidentiality cannot be guaranteed.',
      ]},
    ],
  },
  {
    id: 'delivery-time',
    title: 'Delivery Time',
    body: [
      { type: 'p', text: 'Estimated delivery times will be agreed upon between the Service Provider and the Client prior to starting the project. Deadlines for complex or large projects may vary.' },
      { type: 'p', text: 'The Service Provider will make reasonable efforts to meet agreed-upon deadlines. However, the Service Provider shall not be held liable for delays caused by factors beyond their control (e.g., force majeure events, or delays in receiving required materials from the Client).' },
    ],
  },
  {
    id: 'revisions-quality',
    title: 'Revisions and Quality Assurance',
    body: [
      { type: 'ul', items: [
        'The Service Provider offers a revision period for minor errors and omissions (usually 7–14 days after delivery). Clients should review the delivered translated materials promptly.',
        'If the Client identifies any errors or issues during the revision period, the Service Provider will correct them at no additional cost.',
        'Major revisions or changes in project scope outside the original agreement may incur additional charges.',
      ]},
    ],
  },
  {
    id: 'ownership-rights',
    title: 'Ownership and Rights',
    body: [
      { type: 'ul', items: [
        'All content provided by the Client remains the property of the Client.',
        "Translations and related deliverables created by the Service Provider remain the intellectual property of the Service Provider until full payment is received, after which ownership rights are transferred to the Client.",
      ]},
    ],
  },
  {
    id: 'limitation-of-liability',
    title: 'Limitation of Liability',
    body: [
      { type: 'ul', items: [
        "The Service Provider's liability for any claim arising from the provision of the Services shall be limited to the total fees paid by the Client for the specific project related to the claim.",
        'The Service Provider shall not be liable for any indirect, incidental, or consequential damages resulting from errors, delays, or inaccuracies in the translation.',
      ]},
    ],
  },
  {
    id: 'force-majeure',
    title: 'Force Majeure',
    body: [
      { type: 'p', text: 'The Service Provider shall not be held liable under these terms for any failure or delay in performance due to circumstances beyond its control, including but not limited to natural disasters, government actions, war, or communication failures.' },
    ],
  },
  {
    id: 'cancellation-termination',
    title: 'Cancellation and Termination',
    body: [
      { type: 'ul', items: [
        'Either party may terminate this agreement with written notice if the other party breaches any material terms and fails to resolve the breach within a reasonable time period.',
        'In the event of termination, the Client agrees to pay for all work completed up to the point of termination.',
      ]},
    ],
  },
  {
    id: 'governing-law',
    title: 'Governing Law and Dispute Resolution',
    body: [
      { type: 'p', text: 'This Agreement shall be governed by and interpreted in accordance with the laws of Malawi.' },
      { type: 'p', text: 'Any disputes arising under this Agreement shall be resolved through mediation or arbitration in Blantyre, Malawi. Both parties agree to attempt to resolve disputes amicably before pursuing legal action.' },
    ],
  },
  {
    id: 'changes-to-terms',
    title: 'Changes to Terms',
    body: [
      { type: 'p', text: 'The Service Provider reserves the right to modify these Terms of Service at any time. The Client will be notified of significant changes, and continued use of the Services after such changes implies acceptance of the revised Terms.' },
    ],
  },
  {
    id: 'entire-agreement',
    title: 'Entire Agreement',
    body: [
      { type: 'p', text: 'This Agreement constitutes the entire understanding between the Client and the Service Provider with respect to the Services and supersedes any prior agreements or communications, whether written or oral.' },
    ],
  },
]

export default function TermsOfServicePage() {
  return (
    <>
      <style>{`
        .tos-page { font-family: var(--font-family-body); background: var(--color-bg-page); }

        /* ── Hero ── */
        .tos-hero {
          position: relative;
          background-size: cover; background-position: center;
          padding: 72px 40px 60px;
          text-align: center; overflow: hidden;
        }
        .tos-hero__wash {
          position: absolute; inset: 0;
          background: linear-gradient(160deg, rgba(10,74,80,0.96) 0%, rgba(13,110,110,0.85) 50%, rgba(10,138,122,0.75) 100%);
        }
        .tos-hero__content { position: relative; z-index: 1; max-width: 760px; margin: 0 auto; }
        .tos-hero__eyebrow {
          display: inline-flex; align-items: center; gap: 12px;
          font-family: var(--font-family-heading);
          font-size: 11px; font-weight: 700; letter-spacing: 0.14em;
          text-transform: uppercase; color: #7ee8d8; margin-bottom: 24px;
        }
        .tos-hero__eyebrow::before, .tos-hero__eyebrow::after {
          content: ''; display: block; width: 28px; height: 1.5px; background: #7ee8d8; border-radius: 2px;
        }
        .tos-hero h1 {
          font-family: var(--font-family-heading);
          font-size: clamp(2.2rem, 5vw, 4.4rem); font-weight: 800;
          color: #fff; line-height: 1.1; letter-spacing: -0.03em;
          margin: 0 auto 16px;
        }
        .tos-hero__sub {
          font-family: var(--font-family-body); font-size: 15px;
          color: rgba(255,255,255,0.75); max-width: 480px;
          margin: 0 auto; line-height: 1.7;
        }

        .hero-eyebrow { opacity: 0; transform: translateY(12px); animation: fadeUp 0.55s ease 0.1s forwards; }
        .hero-h1      { opacity: 0; transform: translateY(18px); animation: fadeUp 0.65s ease 0.25s forwards; }
        .hero-sub     { opacity: 0; transform: translateY(14px); animation: fadeUp 0.55s ease 0.45s forwards; }
        @keyframes fadeUp { to { opacity: 1; transform: translateY(0); } }

        /* ── Document layout: sticky table of contents + plain numbered sections.
           Deliberately text-first and free of cards/icons/illustration, so it reads
           like a document rather than echoing the other marketing pages. ── */
        .tos-section { padding: 64px 40px 100px; background: #fff; }
        .tos-layout {
          max-width: 1140px; margin: 0 auto;
          display: grid; grid-template-columns: 220px 1fr;
          gap: 64px; align-items: start;
        }
        @media (max-width: 900px) { .tos-layout { grid-template-columns: 1fr; gap: 32px; } }

        .tos-nav { position: sticky; top: 32px; }
        @media (max-width: 900px) { .tos-nav { display: none; } }
        .tos-nav__title {
          display: block; font-family: var(--font-family-body);
          font-size: 11px; font-weight: 700; letter-spacing: 0.14em;
          text-transform: uppercase; color: var(--color-teal-500); margin-bottom: 14px;
        }
        .tos-nav ol {
          list-style: none; margin: 0; padding: 0;
          display: flex; flex-direction: column;
          border-left: 1px solid #e3f3f3;
        }
        .tos-nav a {
          display: block; padding: 7px 0 7px 16px; margin-left: -1px;
          border-left: 2px solid transparent;
          font-family: var(--font-family-body); font-size: 13px; line-height: 1.4;
          color: var(--color-text-muted); text-decoration: none;
          transition: color 0.2s, border-color 0.2s;
        }
        .tos-nav a:hover { color: var(--color-teal-600); border-color: #b3e5e6; }

        .tos-content { max-width: 700px; }
        .tos-updated {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 6px 14px; margin-bottom: 1.75rem;
          background: #f0fafa; border: 1px solid #b3e5e6; border-radius: 999px;
          font-family: var(--font-family-body); font-size: 12px; font-weight: 600;
          color: var(--color-teal-600);
        }
        .tos-intro p {
          font-family: var(--font-family-body); font-size: 15px;
          line-height: 1.8; color: var(--color-text-body);
        }

        .tos-article { margin-top: 1rem; display: flex; flex-direction: column; }
        .tos-block { scroll-margin-top: 32px; padding-top: 36px; border-top: 1px solid #eef5f5; }
        .tos-block:first-of-type { padding-top: 0; border-top: none; }
        .tos-block__heading { display: flex; align-items: baseline; gap: 12px; margin-bottom: 0.85rem; }
        .tos-block__num {
          font-family: var(--font-family-heading); font-size: 13px; font-weight: 800;
          letter-spacing: 0.04em; color: #b3e5e6;
        }
        .tos-block h2 {
          font-family: var(--font-family-heading); font-size: 18px; font-weight: 800;
          color: var(--color-text-heading); letter-spacing: -0.01em;
        }
        .tos-block p {
          font-family: var(--font-family-body); font-size: 14.5px;
          line-height: 1.8; color: var(--color-text-body); margin-bottom: 0.7rem;
        }
        .tos-block p:last-child { margin-bottom: 0; }
        .tos-block ul {
          list-style: none; margin: 0.4rem 0 0; padding: 0;
          display: flex; flex-direction: column; gap: 0.6rem;
        }
        .tos-block li {
          font-family: var(--font-family-body); font-size: 14.5px;
          line-height: 1.78; color: var(--color-text-body);
          padding-left: 15px; position: relative;
        }
        .tos-block li::before {
          content: ''; position: absolute; left: 0; top: 9px;
          width: 5px; height: 5px; border-radius: 50%; background: var(--color-teal-500);
        }

        .tos-contact {
          scroll-margin-top: 32px;
          margin-top: 36px; padding: 28px 30px;
          background: #f8fffe; border: 1px solid #d9f2f2; border-radius: 16px;
        }
        .tos-contact h2 {
          font-family: var(--font-family-heading); font-size: 18px; font-weight: 800;
          color: var(--color-text-heading); margin-bottom: 0.6rem; letter-spacing: -0.01em;
        }
        .tos-contact p {
          font-family: var(--font-family-body); font-size: 14.5px;
          line-height: 1.85; color: var(--color-text-body); margin: 0;
        }
        .tos-contact a { color: var(--color-teal-600); text-decoration: none; }
        .tos-contact a:hover { text-decoration: underline; }

        .tos-footer-note {
          margin-top: 2.5rem; padding-top: 1.75rem; border-top: 1px solid #eee;
          font-family: var(--font-family-body); font-size: 12.5px;
          line-height: 1.8; color: var(--color-text-muted);
        }

        /* ── WhatsApp ── */
        .tos-whatsapp {
          position: fixed; bottom: 1.5rem; right: 1.5rem; z-index: 500;
          display: inline-flex; align-items: center; gap: 8px;
          padding: 11px 20px; background: var(--color-teal-500); color: #fff;
          font-family: var(--font-family-heading); font-weight: 700;
          font-size: 13px; border-radius: 999px; text-decoration: none;
          box-shadow: 0 8px 32px rgba(42,159,164,0.4);
          transition: background 0.2s, transform 0.15s;
        }
        .tos-whatsapp:hover { background: var(--color-teal-600); transform: translateY(-2px); color: #fff; }
        .tos-whatsapp__dot {
          width: 8px; height: 8px; background: #4ade80;
          border-radius: 50%; flex-shrink: 0;
          animation: wa-pulse 2s ease-in-out infinite;
        }
        @keyframes wa-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.55; transform: scale(0.75); }
        }

        @media (max-width: 640px) {
          .tos-hero, .tos-section { padding-left: 20px; padding-right: 20px; }
          .tos-hero { padding-top: 52px; padding-bottom: 44px; }
        }
      `}</style>

      <div className="tos-page">

        {/* ── Hero ── */}
        <section className="tos-hero" style={{ backgroundImage: `url(${heroImg})` }}>
          <div className="tos-hero__wash" aria-hidden="true" />
          <div className="tos-hero__content">
            <div className="tos-hero__eyebrow hero-eyebrow">Earthwide Translations Ltd</div>
            <h1 className="hero-h1">Terms of Service</h1>
            <p className="tos-hero__sub hero-sub">
              The terms and conditions that govern your use of our translation,
              interpretation, and live-streaming services.
            </p>
          </div>
        </section>

        {/* ── Document ── */}
        <section className="tos-section">
          <div className="tos-layout">

            <nav className="tos-nav" aria-label="Terms of Service sections">
              <span className="tos-nav__title">On this page</span>
              <ol>
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`}>{String(i + 1).padStart(2, '0')}. {s.title}</a>
                  </li>
                ))}
                <li><a href="#contact">Contact information</a></li>
              </ol>
            </nav>

            <div className="tos-content">
              <span className="tos-updated">Last updated: April 20, 2025</span>

              <div className="tos-intro">
                <p>
                  These Terms of Service ("Agreement") are entered into by and between you ("Client")
                  and Earthwide Translation Services, a translation services provider ("Service Provider").
                  This Agreement governs your use of our translation and live-streaming services
                  ("Services"). By accessing or using our Services, you agree to be bound by these terms.
                </p>
              </div>

              <div className="tos-article">
                {sections.map((s, i) => (
                  <FadeIn key={s.id} id={s.id} delay={Math.min(i, 6) * 40} className="tos-block">
                    <div className="tos-block__heading">
                      <span className="tos-block__num">{String(i + 1).padStart(2, '0')}</span>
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

              <FadeIn id="contact" className="tos-contact">
                <h2>Contact information</h2>
                <p>
                  For any questions or concerns regarding these Terms of Service, please contact:
                  <br /><br />
                  Earthwide Translation Services<br />
                  30001 Chichiri, Blantyre 3, Malawi<br />
                  Email: <a href="mailto:legal@earthwidetranslation.co.uk">legal@earthwidetranslation.co.uk</a><br />
                  Phone: <a href="tel:+265992799860">+265 992 799 860</a>; <a href="tel:+265882338870">+265 882 338 870</a>
                </p>
              </FadeIn>

              <p className="tos-footer-note">
                By using the Services, the Client acknowledges that they have read, understood, and
                agree to the terms outlined in this Agreement.<br />
                Last updated: 20/04/2025 · All rights reserved.
              </p>
            </div>

          </div>
        </section>

      </div>

      {/* ── WhatsApp sticky ── */}
      <a
        href="https://wa.me/265XXXXXXXXX"
        target="_blank"
        rel="noopener noreferrer"
        className="tos-whatsapp"
        aria-label="Text us on WhatsApp"
      >
        <span className="tos-whatsapp__dot" aria-hidden="true" />
        Text Us on WhatsApp
      </a>
    </>
  )
}