import { useState } from "react";

/* ─── WhatsApp icon ─────────────────────────────────────────────────── */
const IconWhatsApp = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
  </svg>
);

const IconMail = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="2" y="4" width="20" height="16" rx="2" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M2 8l10 7 10-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

const IconPhone = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 11.62 19a19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 3.09 4.18 2 2 0 0 1 5.09 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L9.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
  </svg>
);

const IconLocation = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 2C8.134 2 5 5.134 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.866-3.134-7-7-7z" stroke="currentColor" strokeWidth="1.5"/>
    <circle cx="12" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.5"/>
  </svg>
);

const IconFacebook = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
  </svg>
);

const IconInstagram = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <circle cx="12" cy="12" r="4"/>
    <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none"/>
  </svg>
);

const IconLinkedIn = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/>
    <circle cx="4" cy="4" r="2"/>
  </svg>
);

/* ─── Nav groups ─────────────────────────────────────────────────────── */
const navGroups = [
  {
    heading: "Services",
    links: [
      { label: "Translation",        href: "/services" },
      { label: "Interpretation",     href: "/services" },
      { label: "Proofreading",       href: "/services" },
      { label: "Localisation",       href: "/services" },
      { label: "Certified Docs",     href: "/services" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About Us",           href: "/about"        },
      { label: "Our Team",           href: "/our-team"     },
      { label: "Clients",            href: "/clients"      },
      { label: "Careers",            href: "/jobs"         },
      { label: "Newsletters",        href: "/newsletters"  },
    ],
  },
  {
    heading: "Resources",
    links: [
      { label: "Blog",               href: "/blog"              },
      { label: "Languages",          href: "/languages"         },
      { label: "Privacy Policy",     href: "/privacy-policy"    },
      { label: "Terms of Service", href: "/terms-of-service"},
    ],
  },
];

const contactItems = [
  { icon: <IconMail />,     text: "hello@earthwidetranslation.co.uk", href: "mailto:hello@earthwidetranslation.co.uk" },
  { icon: <IconMail />,     text: "quote@earthwidetranslation.co.uk",  href: "mailto:quote@earthwidetranslation.co.uk"  },
  { icon: <IconPhone />,    text: "+265 987 807 720",                   href: "tel:+265987807720"},
  { icon: <IconPhone />,    text: "+265 882 338 870",                   href: "tel:+265882338870"},
  { icon: <IconLocation />, text: "P.O. Box 30001, Chichiri, Blantyre 3, MWI", href: null },
];

const socials = [
  { icon: <IconFacebook  />, href: "https://facebook.com",  label: "Facebook"  },
  { icon: <IconInstagram />, href: "https://instagram.com", label: "Instagram" },
  { icon: <IconLinkedIn  />, href: "https://linkedin.com",  label: "LinkedIn"  },
  { icon: <IconWhatsApp  />, href: "https://wa.me/265987807720", label: "WhatsApp" },
];

/* ─── Email subscribe ────────────────────────────────────────────────── */
function Subscribe() {
  const [email, setEmail]     = useState("");
  const [done,  setDone]      = useState(false);
  const [focused, setFocused] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    if (email) setDone(true);
  }

  return done ? (
    <p className="ft-sub__thanks">Thanks — we'll be in touch!</p>
  ) : (
    <form className="ft-sub__form" onSubmit={handleSubmit} noValidate>
      <div className={`ft-sub__field${focused ? " ft-sub__field--focused" : ""}`}>
        <input
          type="email"
          placeholder="Your email address"
          value={email}
          onChange={e => setEmail(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="ft-sub__input"
          required
          aria-label="Email address for newsletter"
        />
        <button type="submit" className="ft-sub__btn">Subscribe</button>
      </div>
    </form>
  );
}

/* ─── Main export ────────────────────────────────────────────────────── */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <>
      <style>{`
        /* ══════════════════════════════════════════════════
           MAIN FOOTER — dark
        ══════════════════════════════════════════════════ */
        .ft {
          background: #0d1a1c;
          color: rgba(255,255,255,0.75);
          padding: 5rem 0 0;
        }

        .ft__inner {
          max-width: 100% !important;
          margin: 0 !important;
          padding: 0 clamp(1.25rem, 5vw, 3rem);
          box-sizing: border-box;
        }

        /* Top grid: brand col + 3 nav groups + contact col */
        .ft__grid {
          display: grid;
          grid-template-columns: 1.4fr 1fr 1fr 1fr 1.3fr;
          gap: 2.5rem 3rem;
          padding-bottom: 3.5rem;
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }

        /* ── Brand column ── */
        .ft-brand__logo {
          font-family: 'Nunito', sans-serif;
          font-size: 1.15rem;
          font-weight: 800;
          color: #ffffff;
          letter-spacing: -0.02em;
          margin: 0 0 0.35rem;
          line-height: 1.2;
        }
        .ft-brand__logo span { color: #2a9fa4; }

        .ft-brand__reg {
          font-family: 'Mulish', sans-serif;
          font-size: 0.7rem;
          color: rgba(255,255,255,0.3);
          letter-spacing: 0.04em;
          margin: 0 0 1.25rem;
        }

        .ft-brand__tagline {
          font-family: 'Mulish', sans-serif;
          font-size: 0.84rem;
          color: rgba(255,255,255,0.45);
          line-height: 1.7;
          margin: 0 0 1.75rem;
          max-width: 100% !important;
        }

        /* Socials */
        .ft-brand__socials {
          display: flex;
          gap: 0.6rem;
          margin-bottom: 2rem;
        }
        .ft-brand__social {
          width: 34px;
          height: 34px;
          border-radius: 8px;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          display: flex;
          align-items: center;
          justify-content: center;
          color: rgba(255,255,255,0.5);
          text-decoration: none;
          transition: background 0.2s, border-color 0.2s, color 0.2s;
        }
        .ft-brand__social svg { width: 15px; height: 15px; }
        .ft-brand__social:hover {
          background: rgba(42,159,164,0.18);
          border-color: rgba(42,159,164,0.4);
          color: #45b8bc;
        }

        /* Subscribe */
        .ft-brand__sub-label {
          font-family: 'Mulish', sans-serif;
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.3);
          margin-bottom: 0.6rem;
          display: block;
        }

        .ft-sub__form { width: 100%; }

        .ft-sub__field {
          display: flex;
          border: 1.5px solid rgba(255,255,255,0.1);
          border-radius: 6px;
          overflow: hidden;
          transition: border-color 0.2s;
        }
        .ft-sub__field--focused {
          border-color: #2a9fa4;
        }

        .ft-sub__input {
          flex: 1;
          min-width: 0;
          background: rgba(255,255,255,0.04);
          border: none;
          outline: none;
          padding: 0.6rem 0.85rem;
          font-family: 'Mulish', sans-serif;
          font-size: 0.78rem;
          color: rgba(255,255,255,0.8);
        }
        .ft-sub__input::placeholder { color: rgba(255,255,255,0.2); }

        .ft-sub__btn {
          background: #2a9fa4;
          color: #fff;
          border: none;
          padding: 0 1rem;
          font-family: 'Nunito', sans-serif;
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.06em;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.2s;
          flex-shrink: 0;
        }
        .ft-sub__btn:hover { background: #217f85; }

        .ft-sub__thanks {
          font-family: 'Mulish', sans-serif;
          font-size: 0.8rem;
          color: #45b8bc;
          margin: 0;
        }

        /* ── Nav columns ── */
        .ft-nav__heading {
          font-family: 'Nunito', sans-serif;
          font-size: 0.7rem;
          font-weight: 800;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.9);
          margin: 0 0 1.1rem;
        }

        .ft-nav__list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 0.55rem;
        }

        .ft-nav__link {
          font-family: 'Mulish', sans-serif;
          font-size: 0.84rem;
          color: rgba(255,255,255,0.45);
          text-decoration: none;
          transition: color 0.18s;
          display: inline-block;
        }
        .ft-nav__link:hover { color: #45b8bc; }

        /* ── Contact column ── */
        .ft-contact__heading {
          font-family: 'Nunito', sans-serif;
          font-size: 0.7rem;
          font-weight: 800;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.9);
          margin: 0 0 1.1rem;
        }

        .ft-contact__list {
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
          margin-bottom: 1.75rem;
        }

        .ft-contact__item {
          display: flex;
          align-items: flex-start;
          gap: 0.65rem;
          text-decoration: none;
          color: rgba(255,255,255,0.45);
          transition: color 0.18s;
        }
        a.ft-contact__item:hover { color: #45b8bc; }

        .ft-contact__item-icon {
          width: 15px;
          height: 15px;
          flex-shrink: 0;
          margin-top: 1px;
        }
        .ft-contact__item-icon svg { width: 100%; height: 100%; }

        .ft-contact__item-text {
          font-family: 'Mulish', sans-serif;
          font-size: 0.8rem;
          line-height: 1.5;
        }

        /* WhatsApp CTA */
        .ft-contact__wa {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 0 1.25rem;
          height: 40px;
          background: #2a9fa4;
          color: #fff;
          font-family: 'Nunito', sans-serif;
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          text-decoration: none;
          border-radius: 5px;
          transition: background 0.2s, box-shadow 0.2s;
          box-shadow: 0 4px 16px rgba(42,159,164,0.25);
        }
        .ft-contact__wa svg { width: 16px; height: 16px; flex-shrink: 0; }
        .ft-contact__wa:hover {
          background: #217f85;
          box-shadow: 0 6px 24px rgba(42,159,164,0.38);
          color: #fff;
        }

        /* ══════════════════════════════════════════════════
           LEGAL BAND — dark, sits between grid and sub-footer
           Matches screenshot: privacy + terms links, teal text
        ══════════════════════════════════════════════════ */
        .ft-legal {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          flex-wrap: wrap;
          padding: 1.4rem 0;
          border-bottom: 1px solid rgba(255,255,255,0.07);
        }

        .ft-legal__link {
          font-family: 'Nunito', sans-serif;
          font-size: 1rem;
          font-weight: 800;
          color: #2a9fa4;
          text-decoration: none;
          letter-spacing: -0.01em;
          transition: color 0.18s;
        }
        .ft-legal__link:hover { color: #7dd0d2; }

        /* ══════════════════════════════════════════════════
           SUB-FOOTER — light gray, matches screenshot exactly
        ══════════════════════════════════════════════════ */
        .ft-sub {
          background: #f2f4f4;
          padding: 1.6rem 0 !important; width: 100% !important; margin: 0 !important; margin: 0; width: 100%;
          text-align: center;
        }

        .ft-sub__inner {
          max-width: 100%;
          margin: 0 !important;
          padding: 0 clamp(1.25rem, 5vw, 3rem);
          box-sizing: border-box;
        }

        .ft-sub__copy {
          font-family: 'Mulish', sans-serif;
          font-size: 0.82rem;
          color: #5a7278;
          line-height: 1.75;
          margin: 0;
        }

        .ft-sub__copy a {
          color: #2a9fa4;
          text-decoration: none;
        }
        .ft-sub__copy a:hover { text-decoration: underline; }

        /* ══════════════════════════════════════════════════
           RESPONSIVE
        ══════════════════════════════════════════════════ */
        @media (max-width: 1024px) {
          .ft__grid {
            grid-template-columns: 1fr 1fr 1fr;
            gap: 2.5rem 2rem;
          }
          /* Brand spans full first row */
          .ft-brand { grid-column: 1 / -1; }
          .ft-brand__tagline { max-width: 100% !important; }
          .ft-sub__field { max-width: 100% !important; }
        }

        @media (max-width: 640px) {
          .ft { padding: 4rem 0 0 !important; }
          .ft__grid {
            grid-template-columns: 1fr 1fr;
            gap: 2rem 1.5rem;
          }
          .ft-brand { grid-column: 1 / -1; }
          .ft-contact { grid-column: 1 / -1; }
          .ft-legal {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.75rem;
          }
        }

        @media (max-width: 400px) {
          .ft__grid { grid-template-columns: 1fr; }
        }
      `}</style>

      {/* ── Main dark footer ── */}
      <footer className="ft" role="contentinfo">
        <div className="ft__inner">

          {/* Grid */}
          <div className="ft__grid">

            {/* Brand column */}
            <div className="ft-brand">
              <p className="ft-brand__logo">
                Earthwide<br />
                <span>Translation Services®</span>
              </p>
              <p className="ft-brand__reg">ETL Ltd · DJ534K</p>
              <p className="ft-brand__tagline">
                Transcending any language barrier — any language, anywhere, any time.
              </p>

              <div className="ft-brand__socials">
                {socials.map(s => (
                  <a
                    key={s.label}
                    href={s.href}
                    className="ft-brand__social"
                    aria-label={s.label}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {s.icon}
                  </a>
                ))}
              </div>

              <span className="ft-brand__sub-label">Newsletter</span>
              <Subscribe />
            </div>

            {/* Nav columns */}
            {navGroups.map(g => (
              <nav key={g.heading} aria-label={g.heading}>
                <p className="ft-nav__heading">{g.heading}</p>
                <ul className="ft-nav__list">
                  {g.links.map(l => (
                    <li key={l.label}>
                      <a href={l.href} className="ft-nav__link">{l.label}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            {/* Contact column */}
            <div className="ft-contact">
              <p className="ft-contact__heading">Contact</p>
              <div className="ft-contact__list">
                {contactItems.map((item, i) => {
                  const Tag = item.href ? "a" : "div";
                  const props = item.href ? { href: item.href } : {};
                  return (
                    <Tag key={i} className="ft-contact__item" {...props}>
                      <span className="ft-contact__item-icon">{item.icon}</span>
                      <span className="ft-contact__item-text">{item.text}</span>
                    </Tag>
                  );
                })}
              </div>
              <a
                href="https://wa.me/265987807720"
                className="ft-contact__wa"
                target="_blank"
                rel="noopener noreferrer"
              >
                <IconWhatsApp />
                WhatsApp us
              </a>
            </div>

          </div>

          {/* Legal links band — matches screenshot */}
          <div className="ft-legal">
            <a href="/privacy-policy"     className="ft-legal__link">Privacy Policy</a>
            <a href="/terms-of-service" className="ft-legal__link">Terms of Use for Translation Services</a>
          </div>

        </div>

        {/* Sub-footer — light, matches screenshot */}
        <div className="ft-sub">
          <div className="ft-sub__inner">
            <p className="ft-sub__copy">
              Copyright &copy; 2017–{year} Earthwide Translations Ltd · All Rights Reserved.
              <br />
              ETL is a licensed Language Service Provider in terms of Companies Act No.&nbsp;15 of 2013,
              registration number DJ534K, registered in Malawi under the address 30001–Chichiri,
              Blantyre CBD 100% Remote, 312200, Malawi.
            </p>
            <p className="ft-sub__copy" style={{ marginTop: '6px', fontSize: '12px', opacity: 0.6 }}>
              Website developed by{' '}
              <a
                href="https://www.holoverselab.com/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: '2px' }}
              >
                Holoverse Lab
              </a>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}