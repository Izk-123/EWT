import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import logoImage from '../../assets/images/logo.png';

// ─── Navigation Architecture ────────────────────────────────────────────────

const CORE_LINKS = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Languages", href: "/languages" },
];

const DROPDOWN_GROUPS = [
  {
    trigger: "Company",
    items: [
      { label: "About Us", href: "/about-us" },
      { label: "Our Story", href: "/our-story" },
      { label: "Our Team", href: "/our-team" },
      { label: "Clients", href: "/clients" },
    ]
  },
  {
    trigger: "Resources",
    items: [
      { label: "Blog Articles", href: "/blog" },
      { label: "Announcements", href: "/announcements" },
      { label: "Our Newsletters", href: "/our-newsletters" },
      { label: "Translation Milestones", href: "/milestones" },
      { label: "Jobs / Careers", href: "/jobs" },
    ]
  }
];

const FIXED_END_LINKS = [
  { label: "Contact", href: "/contact" }
];

const LEGAL_LINKS = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Service", href: "/terms-of-service" }
];

// ─── Sub‑Components ──────────────────────────────────────────────────────────

function Logo({ scrolled }) {
  return (
    <a href="/" className={`L${scrolled ? " L--s" : ""}`} aria-label="Earthwide Translations — Home">
      <img src={logoImage} alt="Earthwide Translations" className="L__img" />
    </a>
  );
}

function Burger({ open, onClick, scrolled }) {
  return (
    <button
      className={`B${open ? " B--x" : ""}${scrolled ? " B--s" : ""}`}
      onClick={onClick}
      aria-label={open ? "Close menu" : "Open menu"}
      aria-expanded={open}
      aria-controls="hdr-drawer"
    >
      <span /><span /><span />
    </button>
  );
}

// ─── Desktop Dropdown ───────────────────────────────────────────────────────

function DesktopDropdown({ group, scrolled, activePath }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const isChildActive = group.items.some(item => item.href === activePath);

  return (
    <span ref={ref} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '1px' }}>
      <span className="hdr-nav__sep" aria-hidden="true" />
      <button
        className={`hdr-nav__a hdr-nav__more-btn${isChildActive ? ' hdr-nav__a--on' : ''}`}
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
        aria-haspopup="true"
      >
        {group.trigger}
        <svg
          width="10" height="10" viewBox="0 0 10 10" fill="none"
          style={{ marginLeft: '4px', transition: 'transform 0.2s ease', transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
        >
          <path d="M2 3.5l3 3 3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {open && (
        <div className={`hdr-dropdown${scrolled ? ' hdr-dropdown--s' : ''}`}>
          {group.items.map(({ label, href }) => {
            const isActive = activePath === href;
            return (
              <a
                key={label}
                href={href}
                className={`hdr-dropdown__a${isActive ? ' hdr-dropdown__a--on' : ''}`}
                onClick={() => setOpen(false)}
              >
                {label}
                {isActive && (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6h8M7 3l3 3-3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </a>
            );
          })}
        </div>
      )}
    </span>
  );
}

// ─── Main Header ────────────────────────────────────────────────────────────

export default function Header() {
  const navigate = useNavigate();
  const [open,     setOpen]     = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active,   setActive]   = useState("/");

  // ── Accordion state for mobile ──────────────────────────────────────────
  const [expandedGroups, setExpandedGroups] = useState({});
  const toggleGroup = (key) => {
    setExpandedGroups(prev => ({ ...prev, [key]: !prev[key] }));
  };

  useEffect(() => { setActive(window.location.pathname); }, []);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", fn, { passive: true });
    fn();
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const onKey = useCallback((e) => { if (e.key === "Escape") setOpen(false); }, []);
  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onKey]);

  const close = () => setOpen(false);

  const handleLogin = () => navigate('/login');
  const handleRegister = () => navigate('/translator/register');

  return (
    <>
      <style>{`
        /* ══════════════════════════════════════
           HEADER – full design system
        ══════════════════════════════════════ */
        .hdr {
          position: fixed;
          inset: 0 0 auto;
          z-index: 200;
          background: transparent;
          transition: background 0.5s ease, box-shadow 0.5s ease;
        }
        .hdr--s {
          background: rgba(255,255,255,0.96);
          backdrop-filter: blur(20px) saturate(180%);
          -webkit-backdrop-filter: blur(20px) saturate(180%);
          box-shadow: 0 1px 0 rgba(0,0,0,0.06), 0 4px 24px rgba(0,0,0,0.06);
        }
        .hdr__row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 66px;
          max-width: 1200px;
          margin-inline: auto;
          padding-inline: clamp(1rem, 4vw, 2.75rem);
        }
        .L {
          display: flex;
          align-items: center;
          text-decoration: none;
          flex-shrink: 0;
        }
        .L__img {
          height: 68px; /* reduced from 76px */
          width: auto;
          object-fit: contain;
          transition: opacity 0.5s ease;
          filter: brightness(0) invert(1);
        }
        .L--s .L__img {
          filter: none;
        }
        .hdr-nav {
          display: none;
          align-items: center;
          gap: 0px;
        }
        .hdr-nav__a {
          position: relative;
          padding: 6px 10px 6px 12px;
          font-family: var(--font-family-heading, sans-serif);
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          text-decoration: none;
          border-radius: 5px;
          color: rgba(255,255,255,0.7);
          transition: color 0.25s ease, background 0.25s ease;
          white-space: nowrap;
        }
        .hdr--s .hdr-nav__a { color: #4a6970; }
        .hdr-nav__a:hover { color: #fff; background: rgba(255,255,255,0.1); }
        .hdr--s .hdr-nav__a:hover { color: #2a9fa4; background: #f0fafa; }
        .hdr-nav__a--on { color: #fff !important; background: rgba(255,255,255,0.08); }
        .hdr--s .hdr-nav__a--on { color: #2a9fa4 !important; background: #f0fafa; }
        .hdr-nav__a::after {
          content: '';
          position: absolute;
          bottom: 3px;
          left: 50%;
          transform: translateX(-50%) scale(0);
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: currentColor;
          transition: transform 0.3s cubic-bezier(0.34,1.56,0.64,1);
        }
        .hdr-nav__a:hover::after,
        .hdr-nav__a--on::after {
          transform: translateX(-50%) scale(1);
        }
        .hdr-nav__more-btn {
          display: inline-flex;
          align-items: center;
          background: none;
          border: none;
          cursor: pointer;
        }
        .hdr-nav__more-btn::after { display: none; }
        .hdr-dropdown {
          position: absolute;
          top: calc(100% + 10px);
          right: 0;
          min-width: 190px;
          background: rgba(10, 61, 66, 0.97);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border: 1px solid rgba(126,232,216,0.12);
          border-radius: 11px;
          padding: 5px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.3);
          animation: dropIn 0.25s cubic-bezier(0.16,1,0.3,1);
          z-index: 300;
        }
        .hdr-dropdown--s {
          background: rgba(255,255,255,0.98);
          border: 1px solid #e4eaec;
          box-shadow: 0 12px 48px rgba(0,0,0,0.1);
        }
        @keyframes dropIn {
          from { opacity: 0; transform: translateY(-10px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .hdr-dropdown__a {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 7px 12px 7px 14px;
          border-radius: 7px;
          font-family: var(--font-family-heading, sans-serif);
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          text-decoration: none;
          color: rgba(255,255,255,0.7);
          transition: color 0.2s ease, background 0.2s ease;
          white-space: nowrap;
        }
        .hdr-dropdown--s .hdr-dropdown__a { color: #4a6970; }
        .hdr-dropdown__a:hover { color: #7ee8d8; background: rgba(255,255,255,0.06); }
        .hdr-dropdown--s .hdr-dropdown__a:hover { color: #2a9fa4; background: #f0fafa; }
        .hdr-dropdown__a--on { color: #7ee8d8 !important; background: rgba(255,255,255,0.06); }
        .hdr-dropdown--s .hdr-dropdown__a--on { color: #2a9fa4 !important; background: #f0fafa; }
        .hdr-nav__sep {
          width: 1px;
          height: 10px;
          background: rgba(255,255,255,0.15);
          flex-shrink: 0;
          border-radius: 1px;
          transition: background 0.5s ease;
        }
        .hdr--s .hdr-nav__sep { background: rgba(0,0,0,0.08); }
        .B {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 4.5px;
          width: 38px;
          height: 40px;
          background: none;
          border: none;
          cursor: pointer;
          padding: 0;
          border-radius: 7px;
          transition: background 0.2s ease;
        }
        .B:hover { background: rgba(255,255,255,0.1); }
        .B--s:hover { background: #f0fafa; }
        .B span {
          display: block;
          border-radius: 2px;
          background: rgba(255,255,255,0.9);
          transform-origin: center;
          transition: width 0.32s ease, transform 0.38s cubic-bezier(0.16,1,0.3,1), opacity 0.22s ease;
        }
        .B--s span { background: #344e54; }
        .B span:nth-child(1) { width: 20px; height: 2px; }
        .B span:nth-child(2) { width: 14px; height: 2px; align-self: flex-end; margin-right: 3px; }
        .B span:nth-child(3) { width: 20px; height: 2px; }
        .B--x span:nth-child(1) { transform: translateY(6.5px) rotate(45deg); width: 20px; }
        .B--x span:nth-child(2) { opacity: 0; width: 0; }
        .B--x span:nth-child(3) { transform: translateY(-6.5px) rotate(-45deg); width: 20px; }
        .hdr-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-left: 8px;
        }
        .hdr-btn-login {
          padding: 6px 12px;
          font-family: var(--font-family-heading, sans-serif);
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.8);
          background: rgba(255,255,255,0.08);
          border: 1.5px solid rgba(255,255,255,0.15);
          border-radius: 5px;
          cursor: pointer;
          transition: all 0.25s ease;
          text-decoration: none;
          white-space: nowrap;
        }
        .hdr-btn-login:hover {
          background: rgba(255,255,255,0.16);
          color: #fff;
          border-color: rgba(255,255,255,0.3);
        }
        .hdr--s .hdr-btn-login {
          color: #4a6970;
          border-color: #d0dadd;
          background: transparent;
        }
        .hdr--s .hdr-btn-login:hover {
          background: #f0fafa;
          border-color: #2a9fa4;
          color: #2a9fa4;
        }
        .hdr-btn-register {
          padding: 6px 15px;
          font-family: var(--font-family-heading, sans-serif);
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #fff;
          background: rgba(42,159,164,0.9);
          border: none;
          border-radius: 5px;
          cursor: pointer;
          transition: all 0.25s ease;
          text-decoration: none;
          white-space: nowrap;
        }
        .hdr-btn-register:hover {
          background: #2a9fa4;
          box-shadow: 0 4px 20px rgba(42,159,164,0.35);
          transform: translateY(-1px);
        }
        .hdr--s .hdr-btn-register {
          background: #2a9fa4;
        }
        .hdr--s .hdr-btn-register:hover {
          background: #217f85;
          box-shadow: 0 4px 24px rgba(42,159,164,0.4);
        }
        .hdr-ov {
          position: fixed;
          inset: 0;
          z-index: 201;
          background: rgba(5,18,22,0.5);
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.3s ease;
        }
        .hdr-ov--open { opacity: 1; pointer-events: all; }
        .hdr-dr {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          z-index: 202;
          width: min(80vw, 270px);
          background: #fff;
          display: flex;
          flex-direction: column;
          transform: translateX(105%);
          transition: transform 0.4s cubic-bezier(0.16,1,0.3,1);
          will-change: transform;
        }
        .hdr-dr--open { transform: translateX(0); }
        .hdr-dr__top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 66px;
          padding-inline: 0.9rem;
          border-bottom: 1px solid rgba(0,0,0,0.06);
          flex-shrink: 0;
        }
        .hdr-dr__list {
          flex: 1;
          overflow-y: auto;
          padding: 6px 0;
          -webkit-overflow-scrolling: touch;
        }
        .hdr-dr__a {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 40px;
          padding: 0 0.4rem 0 0.6rem;
          font-family: var(--font-family-heading, sans-serif);
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          text-decoration: none;
          color: #4a6970;
          border-right: 3px solid transparent;
          transition: color 0.2s ease, background 0.2s ease, border-color 0.2s ease;
        }
        .hdr-dr__a svg {
          opacity: 0;
          transform: translateX(-5px);
          color: #2a9fa4;
          transition: opacity 0.2s ease, transform 0.25s ease;
          flex-shrink: 0;
        }
        .hdr-dr__a:hover,
        .hdr-dr__a--on {
          color: #2a9fa4;
          background: #f0fafa;
          border-right-color: #2a9fa4;
        }
        .hdr-dr__a:hover svg,
        .hdr-dr__a--on svg {
          opacity: 1;
          transform: translateX(0);
        }
        .hdr-dr__rule {
          height: 1px;
          background: rgba(0,0,0,0.05);
          margin: 3px 0.9rem;
        }
        .hdr-dr__actions {
          padding: 0.6rem 0.9rem 1rem;
          border-top: 1px solid rgba(0,0,0,0.06);
          display: flex;
          flex-direction: column;
          gap: 0px;
          flex-shrink: 0;
        }
        .hdr-dr__btn-login {
          padding: 9px;
          font-family: var(--font-family-heading, sans-serif);
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          text-align: center;
          color: #4a6970;
          background: #f1f4f5;
          border: none;
          border-radius: 7px;
          cursor: pointer;
          transition: all 0.2s ease;
          text-decoration: none;
        }
        .hdr-dr__btn-login:hover { background: #e4eaec; color: #2a9fa4; }
        .hdr-dr__btn-register {
          padding: 9px;
          font-family: var(--font-family-heading, sans-serif);
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          text-align: center;
          color: #fff;
          background: #2a9fa4;
          border: none;
          border-radius: 7px;
          cursor: pointer;
          transition: all 0.2s ease;
          text-decoration: none;
        }
        .hdr-dr__btn-register:hover { background: #217f85; }

        /* ── Mobile accordion enhancements ────────────────────────────── */
        .hdr-dr__group {
          margin: 2px 0;
        }
        .hdr-dr__group-title {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 0.4rem 0 0.6rem;
          height: 40px;
          font-family: var(--font-family-heading, sans-serif);
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #4a6970;
          cursor: pointer;
          user-select: none;
          transition: color 0.2s ease;
          border-right: 3px solid transparent;
        }
        .hdr-dr__group-title:hover {
          color: #2a9fa4;
          background: #f0fafa;
        }
        .hdr-dr__arrow {
          transition: transform 0.3s ease;
          font-size: 1rem;
          opacity: 0.6;
          transform: rotate(0deg);
        }
        .hdr-dr__group-title--expanded .hdr-dr__arrow {
          transform: rotate(90deg);
        }
        .hdr-dr__group-links {
          overflow: hidden;
          transition: max-height 0.35s ease;
          max-height: 0;
        }
        .hdr-dr__group-links--expanded {
          max-height: 500px;
        }
        .hdr-dr__group-links .hdr-dr__a {
          padding-left: 1.7rem;
          height: 36px;
          font-size: 0.7rem;
          border-left: 2px solid transparent;
          border-right-color: transparent;
          transition: border-color 0.2s ease;
        }
        .hdr-dr__group-links .hdr-dr__a--on {
          border-left-color: #2a9fa4;
          border-right-color: transparent;
        }

        /* ── Desktop ── */
        @media (min-width: 1024px) {
          .hdr-nav { display: flex; }
          .B       { display: none; }
          .L__img  { height: 68px; } /* already set as default, but keep consistent */
        }

        /* ── Tablet / mobile overrides ── */
        @media (max-width: 1023px) {
          .hdr-actions { display: none; }
          .hdr__row { height: 88px; padding-inline: 0.75rem; }
          .hdr-dr { width: min(85vw, 270px); }
          .L__img { height: 52px; } /* reduced from 58px */
          .hdr-dr__a { height: 40px; font-size: 0.75rem; padding: 0 0.4rem 0 0.6rem; }
          .hdr-dr__btn-login, .hdr-dr__btn-register { padding: 10px; font-size: 0.75rem; }
          .hdr-dr__group-title { font-size: 0.75rem; padding: 0 0.4rem 0 0.6rem; }
          .hdr-dr__group-links .hdr-dr__a { font-size: 0.7rem; padding-left: 1.7rem; }
        }
        @media (max-width: 480px) {
          .hdr__row { height: 58px; padding-inline: 0.5rem; }
          .L__img { height: 62px; } /* reduced from 68px */
          .B { width: 36px; height: 34px; gap: 4px; }
          .B span:nth-child(1) { width: 19px; height: 1.5px; }
          .B span:nth-child(2) { width: 13px; height: 1.5px; }
          .B span:nth-child(3) { width: 19px; height: 1.5px; }
          .B--x span:nth-child(1) { transform: translateY(6px) rotate(45deg); width: 19px; }
          .B--x span:nth-child(3) { transform: translateY(-6px) rotate(-45deg); width: 19px; }
          .hdr-dr__a { height: 44px; font-size: 0.7rem; padding: 0 0.4rem 0 0.6rem; }
          .hdr-dr__top { height: 58px; padding-inline: 0.6rem; }
          .hdr-dr__actions { padding: 0.5rem 0.8rem 0.9rem; gap: 0px; }
          .hdr-dr__btn-login, .hdr-dr__btn-register { padding: 10px; font-size: 0.7rem; border-radius: 7px; }
          .hdr-dr__group-title { font-size: 0.7rem; padding: 0 0.4rem 0 0.6rem; }
          .hdr-dr__group-links .hdr-dr__a { font-size: 0.65rem; padding-left: 1.7rem; }
        }
        @media (max-width: 380px) {
          .L__img { height: 88px; } /* reduced from 96px */
          .hdr__row { height: 88px; padding-inline: 0.4rem; }
          .B { width: 32px; height: 32px; gap: 3.5px; }
          .B span:nth-child(1) { width: 17px; height: 1.5px; }
          .B span:nth-child(2) { width: 11px; height: 1.5px; }
          .B span:nth-child(3) { width: 17px; height: 1.5px; }
          .B--x span:nth-child(1) { transform: translateY(5.5px) rotate(45deg); width: 17px; }
          .B--x span:nth-child(3) { transform: translateY(-5.5px) rotate(-45deg); width: 17px; }
          .hdr-dr__a { height: 34px; font-size: 0.65rem; padding: 0 0.4rem 0 0.6rem; }
          .hdr-dr__btn-login, .hdr-dr__btn-register { padding: 8px; font-size: 0.65rem; }
          .hdr-dr__group-title { font-size: 0.65rem; padding: 0 0.4rem 0 0.6rem; }
          .hdr-dr__group-links .hdr-dr__a { font-size: 0.6rem; padding-left: 1.7rem; }
        }
      `}</style>

      {/* ── Bar ── */}
      <header className={`hdr${scrolled ? " hdr--s" : ""}`}>
        <div className="hdr__row">
          <Logo scrolled={scrolled} />

          <nav className="hdr-nav" aria-label="Primary navigation">
            {/* Core links */}
            {CORE_LINKS.map((link, index) => {
              const isActive = active === link.href;
              return (
                <span key={link.label} style={{ display: "flex", alignItems: "center", gap: "0px" }}>
                  {index > 0 && <span className="hdr-nav__sep" aria-hidden="true" />}
                  <a
                    href={link.href}
                    className={`hdr-nav__a${isActive ? " hdr-nav__a--on" : ""}`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {link.label}
                  </a>
                </span>
              );
            })}

            {/* Dropdown groups */}
            {DROPDOWN_GROUPS.map((group) => (
              <DesktopDropdown
                key={group.trigger}
                group={group}
                scrolled={scrolled}
                activePath={active}
              />
            ))}

            {/* Fixed end links (Contact) */}
            {FIXED_END_LINKS.map((link, index) => {
              const isActive = active === link.href;
              return (
                <span key={link.label} style={{ display: "flex", alignItems: "center", gap: "0px" }}>
                  <span className="hdr-nav__sep" aria-hidden="true" />
                  <a
                    href={link.href}
                    className={`hdr-nav__a${isActive ? " hdr-nav__a--on" : ""}`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {link.label}
                  </a>
                </span>
              );
            })}

            {/* Login / Register buttons */}
            <div className="hdr-actions">
              <button className="hdr-btn-login" onClick={handleLogin}>
                Log In
              </button>
              <button className="hdr-btn-register" onClick={handleRegister}>
                Register
              </button>
            </div>
          </nav>

          <Burger open={open} scrolled={scrolled} onClick={() => setOpen(v => !v)} />
        </div>
      </header>

      {/* ── Overlay ── */}
      <div
        className={`hdr-ov${open ? " hdr-ov--open" : ""}`}
        aria-hidden="true"
        onClick={close}
      />

      {/* ── Drawer ── */}
      <nav
        id="hdr-drawer"
        className={`hdr-dr${open ? " hdr-dr--open" : ""}`}
        aria-label="Site navigation"
        aria-hidden={!open}
      >
        <div className="hdr-dr__top">
          <Logo scrolled />
          <Burger open scrolled onClick={close} />
        </div>

        <div className="hdr-dr__list">
          {/* Core links */}
          {CORE_LINKS.map((link) => {
            const isActive = active === link.href;
            return (
              <a
                key={link.label}
                href={link.href}
                className={`hdr-dr__a${isActive ? " hdr-dr__a--on" : ""}`}
                aria-current={isActive ? "page" : undefined}
                onClick={close}
              >
                {link.label}
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path d="M2 6h8M7 3l3 3-3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
            );
          })}

          {/* Dropdown groups as accordion */}
          {DROPDOWN_GROUPS.map((group) => {
            const isExpanded = expandedGroups[group.trigger] || false;
            return (
              <div className="hdr-dr__group" key={group.trigger}>
                <div
                  className={`hdr-dr__group-title${isExpanded ? ' hdr-dr__group-title--expanded' : ''}`}
                  onClick={() => toggleGroup(group.trigger)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') toggleGroup(group.trigger); }}
                >
                  {group.trigger}
                  <span className="hdr-dr__arrow">›</span>
                </div>
                <div className={`hdr-dr__group-links${isExpanded ? ' hdr-dr__group-links--expanded' : ''}`}>
                  {group.items.map((item) => {
                    const isActive = active === item.href;
                    return (
                      <a
                        key={item.label}
                        href={item.href}
                        className={`hdr-dr__a${isActive ? " hdr-dr__a--on" : ""}`}
                        onClick={close}
                      >
                        {item.label}
                        {isActive && (
                          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                            <path d="M2 6h8M7 3l3 3-3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        )}
                      </a>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Fixed end links (Contact) */}
          {FIXED_END_LINKS.map((link) => {
            const isActive = active === link.href;
            return (
              <a
                key={link.label}
                href={link.href}
                className={`hdr-dr__a${isActive ? " hdr-dr__a--on" : ""}`}
                onClick={close}
              >
                {link.label}
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path d="M2 6h8M7 3l3 3-3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
            );
          })}

          <div className="hdr-dr__rule" aria-hidden="true" />

          {/* Legal Compliance group (accordion) */}
          <div className="hdr-dr__group">
            <div
              className={`hdr-dr__group-title${expandedGroups['Legal'] ? ' hdr-dr__group-title--expanded' : ''}`}
              onClick={() => toggleGroup('Legal')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') toggleGroup('Legal'); }}
            >
              Legal Compliance
              <span className="hdr-dr__arrow">›</span>
            </div>
            <div className={`hdr-dr__group-links${expandedGroups['Legal'] ? ' hdr-dr__group-links--expanded' : ''}`}>
              {LEGAL_LINKS.map((link) => {
                const isActive = active === link.href;
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    className={`hdr-dr__a${isActive ? " hdr-dr__a--on" : ""}`}
                    onClick={close}
                  >
                    {link.label}
                    {isActive && (
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M2 6h8M7 3l3 3-3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Drawer actions */}
        <div className="hdr-dr__actions">
          <button className="hdr-dr__btn-login" onClick={() => { close(); handleLogin(); }}>
            Log In
          </button>
          <button className="hdr-dr__btn-register" onClick={() => { close(); handleRegister(); }}>
            Register as Translator
          </button>
        </div>
      </nav>
    </>
  );
}