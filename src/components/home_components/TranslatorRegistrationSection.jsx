/**
 * Earthwide Translations Ltd — Translator Registration Section
 * src/components/home_components/TranslatorRegistrationSection.jsx
 */
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Globe, Award, Clock, CheckCircle2, ArrowRight } from 'lucide-react';

function useInView(threshold = 0.1) {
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

const benefits = [
  {
    icon: Globe,
    title: 'Global Reach',
    description: 'Get access to translation jobs from clients worldwide across multiple industries.'
  },
  {
    icon: Award,
    title: 'Quality Recognition',
    description: 'Join a network of professional translators recognized for excellence and accuracy.'
  },
  {
    icon: Clock,
    title: 'Flexible Schedule',
    description: 'Work on your own terms. Choose projects that fit your availability and expertise.'
  }
];

export default function TranslatorRegistrationSection() {
  const navigate = useNavigate();
  const [headerRef, headerVisible] = useInView(0.1);
  const [cardsRef, cardsVisible] = useInView(0.08);
  const [ctaRef, ctaVisible] = useInView(0.1);

  return (
    <>
      <style>{`
        .tr-section {
          position: relative;
          overflow: hidden;
          background: #ffffff;
          padding: 5rem 1.5rem 6rem;
        }

        .tr-section::before {
          content: '';
          position: absolute;
          top: -80px;
          right: -80px;
          width: 400px;
          height: 400px;
          border-radius: 50%;
          border: 60px solid rgba(42,159,164,0.04);
          pointer-events: none;
          z-index: 0;
        }

        .tr-section::after {
          content: '';
          position: absolute;
          bottom: -60px;
          left: -60px;
          width: 300px;
          height: 300px;
          border-radius: 50%;
          border: 50px solid rgba(42,159,164,0.03);
          pointer-events: none;
          z-index: 0;
        }

        .tr-inner {
          position: relative;
          z-index: 1;
          max-width: 1200px;
          margin: 0 auto;
        }

        .tr-header {
          text-align: center;
          max-width: 720px;
          margin: 0 auto 4rem;
        }

        .tr-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-family: 'Mulish', sans-serif;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #2a9fa4;
          margin-bottom: 1.25rem;
        }

        .tr-eyebrow::before,
        .tr-eyebrow::after {
          content: '';
          display: block;
          width: 32px;
          height: 1.5px;
          background: #2a9fa4;
        }

        .tr-heading {
          font-family: 'Nunito', sans-serif;
          font-size: clamp(2.25rem, 5vw, 3.25rem);
          font-weight: 800;
          line-height: 1.1;
          letter-spacing: -0.03em;
          color: #0d1a1c;
          margin: 0 0 1rem;
        }

        .tr-heading em {
          font-style: normal;
          color: #2a9fa4;
        }

        .tr-subhead {
          font-family: 'Mulish', sans-serif;
          font-size: 1.05rem;
          color: #6b8a90;
          line-height: 1.7;
          max-width: 520px;
          margin: 0 auto;
        }

        .tr-benefits {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 1.5rem;
          margin-bottom: 4rem;
        }

        .tr-benefit {
          padding: 2rem 1.5rem;
          border-radius: 16px;
          background: #f8fafb;
          border: 1px solid #e4eaec;
          transition: border-color 0.3s ease, background 0.3s ease, transform 0.3s ease;
          text-align: center;
        }

        .tr-benefit:hover {
          border-color: #2a9fa4;
          background: #f0fafa;
          transform: translateY(-4px);
        }

        .tr-benefit__icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1rem;
          background: rgba(42,159,164,0.1);
          border: 1px solid rgba(42,159,164,0.15);
          color: #2a9fa4;
          transition: background 0.3s ease, border-color 0.3s ease;
        }

        .tr-benefit:hover .tr-benefit__icon {
          background: rgba(42,159,164,0.18);
          border-color: #2a9fa4;
        }

        .tr-benefit__icon svg {
          width: 22px;
          height: 22px;
        }

        .tr-benefit__title {
          font-family: 'Nunito', sans-serif;
          font-size: 1rem;
          font-weight: 800;
          color: #0d1a1c;
          margin: 0 0 0.5rem;
        }

        .tr-benefit__desc {
          font-family: 'Mulish', sans-serif;
          font-size: 0.85rem;
          color: #6b8a90;
          line-height: 1.6;
          margin: 0;
        }

        .tr-cta {
          text-align: center;
        }

        .tr-cta__btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 0 2.25rem;
          height: 56px;
          background: var(--color-teal-500);
          color: #fff;
          font-family: var(--font-family-heading);
          font-size: 0.85rem;
          font-weight: var(--font-weight-bold);
          letter-spacing: 0.14em;
          text-transform: uppercase;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          transition: background 0.22s ease, box-shadow 0.22s ease, transform 0.15s;
          text-decoration: none;
        }

        .tr-cta__btn:hover {
          background: var(--color-teal-600);
          box-shadow: 0 12px 40px rgba(42,159,164,0.38);
          color: #fff;
        }

        .tr-cta__btn:active {
          transform: scale(0.985);
        }

        .tr-cta__btn svg {
          width: 18px;
          height: 18px;
          transition: transform 0.22s ease;
        }

        .tr-cta__btn:hover svg {
          transform: translateX(4px);
        }

        .tr-cta__sub {
          font-family: 'Mulish', sans-serif;
          font-size: 0.8rem;
          color: #9ab0b5;
          margin-top: 1rem;
        }

        .tr-cta__sub strong {
          color: #4a6970;
        }

        @media (max-width: 768px) {
          .tr-section { padding: 4rem 1.25rem; }
          .tr-benefits { grid-template-columns: 1fr; max-width: 400px; margin-left: auto; margin-right: auto; }
          .tr-heading { font-size: clamp(1.8rem, 5vw, 2.5rem); }
        }

        @media (max-width: 480px) {
          .tr-cta__btn { width: 100%; justify-content: center; padding: 0 1.5rem; height: 50px; font-size: 0.8rem; }
        }
      `}</style>

      <section className="tr-section" aria-labelledby="tr-heading">

        <div className="tr-inner">

          {/* Header */}
          <div
            ref={headerRef}
            className="tr-header"
            style={{
              opacity: headerVisible ? 1 : 0,
              transform: headerVisible ? 'translateY(0)' : 'translateY(24px)',
              transition: 'opacity 0.7s ease, transform 0.7s ease',
            }}
          >
            <div className="tr-eyebrow">Join Our Network</div>
            <h2 className="tr-heading" id="tr-heading">
              Register as a <em>Translator</em>
            </h2>
            <p className="tr-subhead">
              Register as a translator for Earthwide Translations and receive translation jobs from clients around the world.
            </p>
          </div>

          {/* Benefits */}
          <div
            ref={cardsRef}
            className="tr-benefits"
            style={{
              opacity: cardsVisible ? 1 : 0,
              transform: cardsVisible ? 'translateY(0)' : 'translateY(20px)',
              transition: 'opacity 0.6s ease, transform 0.6s ease',
            }}
          >
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={index}
                  className="tr-benefit"
                  style={{
                    transitionDelay: `${index * 0.1}s`,
                  }}
                >
                  <div className="tr-benefit__icon">
                    <Icon />
                  </div>
                  <h3 className="tr-benefit__title">{benefit.title}</h3>
                  <p className="tr-benefit__desc">{benefit.description}</p>
                </div>
              );
            })}
          </div>

          {/* CTA */}
          <div
            ref={ctaRef}
            className="tr-cta"
            style={{
              opacity: ctaVisible ? 1 : 0,
              transform: ctaVisible ? 'translateY(0)' : 'translateY(20px)',
              transition: 'opacity 0.6s ease 0.2s, transform 0.6s ease 0.2s',
            }}
          >
            <button
              onClick={() => navigate('/translator/register')}
              className="tr-cta__btn"
            >
              <UserPlus className="w-4 h-4" />
              Register Now
              <ArrowRight className="w-4 h-4" />
            </button>
            <p className="tr-cta__sub">
              <strong>Free to join.</strong> Start receiving translation opportunities.
            </p>
          </div>

        </div>

      </section>
    </>
  );
}