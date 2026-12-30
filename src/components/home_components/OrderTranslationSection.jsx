import { useEffect, useRef, useState } from "react";
import { useContactMessages } from "../../context/ContactMessageContext";
import ProzCertImg from '../../assets/images/ProzCertificate.jpg';
import SealImg from '../../assets/images/SealOfAccuracy.png';

/* ─── useInView ─────────────────────────────────────────────────────── */
function useInView(threshold = 0.12) {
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

/* ─── Inline SVG icons ────────────────────────────────────────────── */
const IconMail = () => (
  <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <rect x="5" y="10" width="30" height="22" rx="2" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M5 14l15 10 15-10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);
const IconQuote = () => (
  <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <path d="M32 28H13l-6 6V10a2 2 0 0 1 2-2h23a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
    <path d="M13 18h14M13 23h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);
const IconPhone = () => (
  <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <path d="M35 27.5v4a2.67 2.67 0 0 1-2.91 2.67A26.4 26.4 0 0 1 20.5 30a26 26 0 0 1-8-8 26.4 26.4 0 0 1-4.17-11.7A2.67 2.67 0 0 1 11 7.5h4a2.67 2.67 0 0 1 2.67 2.3c.17 1.28.48 2.54.93 3.75a2.67 2.67 0 0 1-.6 2.81l-1.7 1.7a21.3 21.3 0 0 0 8 8l1.7-1.7a2.67 2.67 0 0 1 2.81-.6c1.21.45 2.47.76 3.75.93A2.67 2.67 0 0 1 35 27.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
  </svg>
);
const IconLocation = () => (
  <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <path d="M20 4C14.48 4 10 8.48 10 14c0 8.75 10 22 10 22s10-13.25 10-22c0-5.52-4.48-10-10-10z" stroke="currentColor" strokeWidth="1.5"/>
    <circle cx="20" cy="14" r="3.5" stroke="currentColor" strokeWidth="1.5"/>
  </svg>
);
const IconWhatsApp = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
  </svg>
);
const IconArrow = () => (
  <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" style={{width:18,height:18,flexShrink:0}}>
    <path d="M3.5 9h11M10 4.5l4.5 4.5L10 13.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

/* ─── Contact data ───────────────────────────────────────────────── */
const contactItems = [
  { id: "hello",   icon: <IconMail />,     label: "General enquiries",  value: "hello@earthwidetranslation.co.uk",  href: "mailto:hello@earthwidetranslation.co.uk"  },
  { id: "quote",   icon: <IconQuote />,    label: "Request a quote",    value: "quote@earthwidetranslation.co.uk",  href: "mailto:quote@earthwidetranslation.co.uk"  },
  { id: "phone",   icon: <IconPhone />,    label: "Phone / WhatsApp",   value: "+265 987 807 720",                  href: "tel:+265987807720"                         },
  { id: "address", icon: <IconLocation />, label: "Postal address",     value: "P.O. Box 30001, Chichiri, Blantyre 3, MWI", href: null },
];

/* ─── Form field ─────────────────────────────────────────────────── */
function Field({ label, name, type = "text", as = "input", required = false, placeholder = "", value, onChange }) {
  const [focused, setFocused] = useState(false);
  const Tag = as;
  return (
    <div className={`ot-field${focused ? " ot-field--focused" : ""}`}>
      <label className="ot-field__label" htmlFor={name}>
        {label}{required && <span className="ot-field__req" aria-hidden="true"> *</span>}
      </label>
      <Tag
        id={name}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="ot-field__input"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        rows={as === "textarea" ? 5 : undefined}
      />
    </div>
  );
}

/* ─── FAQ accordion item ─────────────────────────────────────────── */
function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={`ot-faq__item${open ? ' ot-faq__item--open' : ''}`}>
      <button className="ot-faq__q" onClick={() => setOpen(v => !v)} aria-expanded={open}>
        {q}
        <span className="ot-faq__chevron">
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path d="M2 3.5l3 3 3-3" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </span>
      </button>
      <div className="ot-faq__a">
        <p>{a}</p>
      </div>
    </div>
  )
}

/* ─── Main export ────────────────────────────────────────────────── */
export default function OrderTranslationSection() {
  const { sendMessage, loading } = useContactMessages();
  const [headerRef, headerVisible] = useInView(0.1);
  const [leftRef, leftVisible] = useInView(0.08);
  const [rightRef, rightVisible] = useInView(0.08);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    serviceType: [],
    message: "",
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox") {
      setFormData(prev => ({
        ...prev,
        serviceType: checked
          ? [...prev.serviceType, value]
          : prev.serviceType.filter(v => v !== value)
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.firstName.trim()) { setError("First name is required"); return; }
    if (!formData.lastName.trim()) { setError("Last name is required"); return; }
    if (!formData.email.trim()) { setError("Email is required"); return; }
    if (!formData.message.trim()) { setError("Message is required"); return; }

    setSubmitting(true);
    try {
      const result = await sendMessage({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        sourceLanguage: "Not specified",
        targetLanguage: "Not specified",
        message: `Service Type: ${formData.serviceType.join(", ") || "Not specified"}\n\n${formData.message.trim()}`,
      });
      if (result.success) {
        setSubmitted(true);
        setFormData({ firstName: "", lastName: "", email: "", serviceType: [], message: "" });
      } else {
        setError(result.error || "Failed to send message");
      }
    } catch (err) {
      setError(err.message || "Something went wrong");
    }
    setSubmitting(false);
  };

  return (
    <>
      <style>{`
        /* ── Shell — dark, matches guarantee-specialisms exactly ── */
        .ot-section {
          position: relative;
          overflow: hidden;
          background: #0d1a1c;
        }

        /* ── Decorative ring ── */
        .ot-section::before {
          content: '';
          position: absolute;
          bottom: -140px;
          left: -140px;
          width: 480px;
          height: 480px;
          border-radius: 50%;
          border: 70px solid rgba(42,159,164,0.06);
          pointer-events: none;
          z-index: 0;
        }

        /* ── Section header — slightly reduced padding ── */
        .ot__header {
          position: relative;
          z-index: 1;
          text-align: center;
          padding: 3rem 1.5rem 2rem;       /* was 3.5rem 1.5rem 2.5rem */
          max-width: 720px;
          margin: 0 auto;
        }

        .ot__eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-family: 'Mulish', sans-serif;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.55);
          margin-bottom: 1.25rem;
        }
        .ot__eyebrow::before,
        .ot__eyebrow::after {
          content: '';
          display: block;
          width: 32px;
          height: 1.5px;
          background: rgba(255,255,255,0.25);
        }

        .ot__heading {
          font-family: 'Nunito', sans-serif;
          font-size: clamp(2.25rem, 5vw, 3.5rem);
          font-weight: 800;
          line-height: 1.1;
          letter-spacing: -0.03em;
          color: #ffffff;
          margin: 0 0 1rem;
        }
        .ot__heading em {
          font-style: normal;
          color: #45b8bc;
        }

        .ot__subhead {
          font-family: 'Mulish', sans-serif;
          font-size: 1.05rem;
          color: rgba(255,255,255,0.55);
          line-height: 1.7;
          max-width: 520px;
          margin: 0 auto;
        }

        /* ── Two-column body — reduced bottom padding ── */
        .ot__body {
          position: relative;
          z-index: 1;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1.5rem 2.5rem;       /* was 0 1.5rem 3rem */
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0;
          border-top: 1.5px solid rgba(255,255,255,0.08);
        }

        /* ── Left panel ── */
        .ot__left {
          padding: 3rem 3rem 3rem 0;
          border-right: 1.5px solid rgba(255,255,255,0.08);
        }

        .ot__panel-label {
          font-family: 'Nunito', sans-serif;
          font-size: 0.68rem;
          font-weight: 800;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #2a9fa4;
          margin-bottom: 0.6rem;
          display: block;
        }

        .ot__panel-title {
          font-family: 'Nunito', sans-serif;
          font-size: clamp(1.6rem, 3.5vw, 2.2rem);
          font-weight: 800;
          color: #ffffff;
          letter-spacing: -0.03em;
          line-height: 1.1;
          margin: 0 0 0.75rem;
        }
        .ot__panel-title em {
          font-style: normal;
          color: #2a9fa4;
        }

        .ot__panel-desc {
          font-family: 'Mulish', sans-serif;
          font-size: 0.88rem;
          color: rgba(255,255,255,0.4);
          line-height: 1.7;
          margin: 0 0 2.5rem;
        }

        .ot__items {
          display: flex;
          flex-direction: column;
          gap: 0;
          margin-bottom: 2.5rem;
        }

        .ot__item {
          display: flex;
          align-items: flex-start;
          gap: 1rem;
          padding: 1.2rem 0;
          border-bottom: 1px solid rgba(255,255,255,0.07);
          text-decoration: none;
          color: inherit;
          position: relative;
          overflow: hidden;
          transition: none;
        }
        .ot__item:last-child { border-bottom: none; }

        .ot__item::before {
          content: '';
          position: absolute;
          left: 0; top: 0;
          width: 0; height: 100%;
          background: rgba(42,159,164,0.06);
          transition: width 0.35s ease;
          border-radius: 4px;
        }
        a.ot__item:hover::before { width: 100%; }

        .ot__item-icon {
          width: 38px;
          height: 38px;
          flex-shrink: 0;
          border-radius: 8px;
          background: rgba(42,159,164,0.12);
          border: 1px solid rgba(42,159,164,0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #2a9fa4;
          transition: background 0.25s, border-color 0.25s;
          margin-top: 2px;
        }
        .ot__item-icon svg { width: 18px; height: 18px; }
        a.ot__item:hover .ot__item-icon {
          background: rgba(42,159,164,0.22);
          border-color: rgba(42,159,164,0.45);
          color: #45b8bc;
        }

        .ot__item-label {
          font-family: 'Mulish', sans-serif;
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.25);
          margin-bottom: 0.2rem;
        }
        .ot__item-value {
          font-family: 'Mulish', sans-serif;
          font-size: 0.88rem;
          font-weight: 600;
          color: rgba(255,255,255,0.8);
          line-height: 1.45;
        }

        /* ── WhatsApp button — now matches Guarantee CTA ── */
        .ot__whatsapp {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 0.95rem 2.3rem;        /* matches Guarantee CTA */
          background: #2a9fa4;
          color: #fff;
          font-family: 'Nunito', sans-serif;
          font-size: 0.72rem;             /* matches Guarantee CTA */
          font-weight: 800;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          text-decoration: none;
          border-radius: 0;               /* sharp edges */
          border: none;
          cursor: pointer;
          transition: background 0.22s ease, box-shadow 0.22s ease;
          box-shadow: 0 4px 24px rgba(42,159,164,0.4), inset 0 1px 0 rgba(255,255,255,0.14);
        }
        .ot__whatsapp svg { width: 20px; height: 20px; flex-shrink: 0; }
        .ot__whatsapp:hover {
          background: #217f85;
          box-shadow: 0 8px 34px rgba(42,159,164,0.55), inset 0 1px 0 rgba(255,255,255,0.14);
          color: #fff;
        }
        .ot__whatsapp:active { transform: scale(0.985); }

        /* ── ProZ badge ── */
        .ot__proz {
          margin-top: 2rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.9rem 1.1rem;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 8px;
          background: rgba(255,255,255,0.03);
        }
        .ot__proz-stars { display: flex; gap: 3px; color: #f5a623; }
        .ot__proz-stars svg { width: 13px; height: 13px; fill: currentColor; }
        .ot__proz-text {
          font-family: 'Mulish', sans-serif;
          font-size: 0.78rem;
          color: rgba(255,255,255,0.35);
          font-weight: 600;
        }
        .ot__proz-text strong { color: rgba(255,255,255,0.7); }

        /* ── Right panel ── */
        .ot__right {
          padding: 3rem 0 3rem 3rem;
        }

        .ot__form-label {
          font-family: 'Nunito', sans-serif;
          font-size: 0.68rem;
          font-weight: 800;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #2a9fa4;
          margin-bottom: 0.6rem;
          display: block;
        }

        .ot__form-title {
          font-family: 'Nunito', sans-serif;
          font-size: clamp(1.6rem, 3.5vw, 2.2rem);
          font-weight: 800;
          color: #ffffff;
          letter-spacing: -0.03em;
          line-height: 1.1;
          margin: 0 0 0.75rem;
        }
        .ot__form-title em {
          font-style: normal;
          color: #45b8bc;
        }

        .ot__form-desc {
          font-family: 'Mulish', sans-serif;
          font-size: 0.88rem;
          color: rgba(255,255,255,0.4);
          line-height: 1.7;
          margin: 0 0 2.5rem;
        }

        .ot-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.25rem;
        }

        .ot-field {
          margin-bottom: 1.5rem;
        }
        .ot-field__label {
          display: block;
          font-family: 'Mulish', sans-serif;
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.35);
          margin-bottom: 0.5rem;
          transition: color 0.2s;
        }
        .ot-field--focused .ot-field__label { color: #45b8bc; }
        .ot-field__req { color: #45b8bc; }

        .ot-field__input {
          width: 100%;
          display: block;
          background: rgba(255,255,255,0.04);
          border: 1.5px solid rgba(255,255,255,0.1);
          border-radius: 6px;
          padding: 0.75rem 1rem;
          font-family: 'Mulish', sans-serif;
          font-size: 0.9rem;
          color: rgba(255,255,255,0.85);
          outline: none;
          transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
          resize: vertical;
          -webkit-appearance: none;
        }
        .ot-field__input::placeholder { color: rgba(255,255,255,0.18); }
        .ot-field--focused .ot-field__input {
          border-color: #2a9fa4;
          background: rgba(42,159,164,0.06);
          box-shadow: 0 0 0 3px rgba(42,159,164,0.14);
        }

        .ot__chips-label {
          font-family: 'Mulish', sans-serif;
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.35);
          margin-bottom: 0.65rem;
          display: block;
        }
        .ot__chips {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-bottom: 1.75rem;
        }
        .ot__chip {
          position: relative;
        }
        .ot__chip input {
          position: absolute;
          opacity: 0;
          width: 0; height: 0;
        }
        .ot__chip label {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 0.4rem 0.85rem;
          background: rgba(42,159,164,0.08);
          border: 1px solid rgba(42,159,164,0.18);
          border-radius: 4px;
          font-family: 'Nunito', sans-serif;
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.05em;
          color: rgba(255,255,255,0.45);
          cursor: pointer;
          transition: background 0.18s, border-color 0.18s, color 0.18s;
          user-select: none;
        }
        .ot__chip input:checked + label {
          background: rgba(42,159,164,0.22);
          border-color: #2a9fa4;
          color: #45b8bc;
        }
        .ot__chip label:hover {
          border-color: rgba(42,159,164,0.5);
          color: rgba(255,255,255,0.7);
        }

        .ot__submit-row {
          display: flex;
          align-items: center;
          gap: 1.25rem;
          flex-wrap: wrap;
          margin-top: 0.5rem;
        }

        /* ── Submit button — now matches Guarantee CTA exactly ── */
        .ot__submit {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 0.95rem 2.3rem;        /* matches Guarantee CTA */
          background: #2a9fa4;
          color: #fff;
          font-family: 'Nunito', sans-serif;
          font-size: 0.72rem;             /* matches Guarantee CTA */
          font-weight: 800;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          border: none;
          border-radius: 0;               /* sharp edges */
          cursor: pointer;
          transition: background 0.22s ease, box-shadow 0.22s ease, transform 0.15s;
          box-shadow: 0 4px 24px rgba(42,159,164,0.4), inset 0 1px 0 rgba(255,255,255,0.14);
          flex-shrink: 0;
        }
        .ot__submit:hover {
          background: #217f85;
          box-shadow: 0 8px 34px rgba(42,159,164,0.55), inset 0 1px 0 rgba(255,255,255,0.14);
        }
        .ot__submit:hover .ot__submit-arrow { transform: translateX(4px); }
        .ot__submit:active { transform: scale(0.985); }
        .ot__submit:disabled { opacity: 0.55; cursor: not-allowed; transform: none; }
        .ot__submit-arrow { transition: transform 0.22s ease; }

        .ot__submit-note {
          font-family: 'Mulish', sans-serif;
          font-size: 0.75rem;
          color: rgba(255,255,255,0.28);
          line-height: 1.6;
        }

        .ot__success {
          padding: 3rem 0;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .ot__success-icon {
          width: 52px;
          height: 52px;
          border-radius: 50%;
          background: rgba(42,159,164,0.12);
          border: 1.5px solid rgba(42,159,164,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #45b8bc;
        }
        .ot__success-icon svg { width: 24px; height: 24px; }
        .ot__success h4 {
          font-family: 'Nunito', sans-serif;
          font-size: 1.3rem;
          font-weight: 800;
          color: #fff;
          margin: 0;
          letter-spacing: -0.02em;
        }
        .ot__success p {
          font-family: 'Mulish', sans-serif;
          font-size: 0.9rem;
          color: rgba(255,255,255,0.45);
          margin: 0;
          line-height: 1.7;
          max-width: 380px;
        }

        /* ── Responsive ── */
        @media (max-width: 860px) {
          .ot__body {
            grid-template-columns: 1fr;
          }
          .ot__left {
            padding: 3rem 0 3rem 0;
            border-right: none;
            border-bottom: 1.5px solid rgba(255,255,255,0.08);
          }
          .ot__right {
            padding: 3rem 0 2rem 0;
          }
        }
        @media (max-width: 520px) {
          .ot__header { padding: 2.5rem 1.5rem 1.75rem; }
          .ot-row { grid-template-columns: 1fr; }
          .ot__submit-row { flex-direction: column; align-items: flex-start; }
          .ot__submit { width: 100%; justify-content: center; }
          .ot__whatsapp { width: 100%; justify-content: center; }
        }

        /* ── FAQ — reduced padding to match other sections ── */
        .ot-faq {
          position: relative;
          z-index: 1;
          border-top: 1.5px solid var(--color-border);
          padding: 3rem 0 3.5rem;         /* was 3.5rem 0 4rem */
          background: #ffffff;
        }
        .ot-faq__inner {
          max-width: 1000px;
          margin: 0 auto;
        }
        .ot-faq__header {
          text-align: center;
          margin-bottom: 2rem;            /* was 2.5rem */
        }
        .ot-faq__header .ot__eyebrow {
          color: #2a9fa4;
        }
        .ot-faq__header .ot__eyebrow::before,
        .ot-faq__header .ot__eyebrow::after {
          background: #2a9fa4;
        }
        .ot-faq__header .ot__heading {
          color: #0d1a1c;
        }
        .ot-faq__header .ot__heading em {
          color: #2a9fa4;
        }
        .ot-faq__header .ot__subhead {
          color: #6b8a90;
        }
        .ot-faq__grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 0px;
        }
        @media (max-width: 768px) {
          .ot-faq__grid { grid-template-columns: 1fr; }
        }
        .ot-faq__item {
          background: #f8fafb;
          border: 1px solid #e4eaec;
          border-radius: 12px;
          overflow: hidden;
          transition: border-color 0.2s ease;
        }
        .ot-faq__item:hover { border-color: rgba(42,159,164,0.4); }
        .ot-faq__item--open { border-color: #2a9fa4; background: #f0fafa; }
        .ot-faq__q {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0px;
          padding: 18px 20px;
          background: none;
          border: none;
          cursor: pointer;
          text-align: left;
          font-family: 'Nunito', sans-serif;
          font-size: 14px;
          font-weight: 700;
          color: #0d1a1c;
          line-height: 1.4;
          transition: color 0.2s;
        }
        .ot-faq__item--open .ot-faq__q { color: #2a9fa4; }
        .ot-faq__chevron {
          flex-shrink: 0;
          width: 18px; height: 18px;
          border-radius: 50%;
          background: rgba(42,159,164,0.1);
          display: flex; align-items: center; justify-content: center;
          transition: transform 0.25s ease, background 0.2s;
          color: #4a6970;
        }
        .ot-faq__item--open .ot-faq__chevron {
          transform: rotate(180deg);
          background: rgba(42,159,164,0.2);
          color: #2a9fa4;
        }
        .ot-faq__chevron svg { stroke: currentColor; }
        .ot-faq__a {
          padding: 0;
          max-height: 0;
          overflow: hidden;
          transition: max-height 0.35s ease, padding 0.25s ease;
        }
        .ot-faq__item--open .ot-faq__a {
          max-height: 400px;
          padding: 0 20px 18px;
        }
        .ot-faq__a p {
          font-family: 'Mulish', sans-serif;
          font-size: 13px;
          line-height: 1.75;
          color: #4a6970;
          margin: 0;
        }
      `}</style>

      <section className="ot-section" id="order" aria-labelledby="ot-heading">

        {/* ── Header ── */}
        <div
          ref={headerRef}
          className="ot__header"
          style={{
            opacity: headerVisible ? 1 : 0,
            transform: headerVisible ? "translateY(0)" : "translateY(24px)",
            transition: "opacity 0.7s ease, transform 0.7s ease",
          }}
        >
          <div className="ot__eyebrow">Get in Touch</div>
          <h2 className="ot__heading" id="ot-heading">
            Order your <em>translation</em><br />today.
          </h2>
          <p className="ot__subhead">
            Questions? We love our customers. Talk to us any time — every enquiry is answered promptly and personally.
          </p>
        </div>

        {/* ── Two-column body ── */}
        <div className="ot__body">

          {/* Left — contact */}
          <div
            ref={leftRef}
            className="ot__left"
            style={{
              opacity: leftVisible ? 1 : 0,
              transform: leftVisible ? "translateY(0)" : "translateY(24px)",
              transition: "opacity 0.65s ease 0.1s, transform 0.65s ease 0.1s",
            }}
          >
            <span className="ot__panel-label">Contact us directly</span>
            <h3 className="ot__panel-title">
              Any channel.<br /><em>Any time.</em>
            </h3>
            <p className="ot__panel-desc">
              We cover all time zones and respond within 2 hours on working days.
            </p>

            <div className="ot__items">
              {contactItems.map((item, i) => {
                const Tag = item.href ? "a" : "div";
                const linkProps = item.href
                  ? { href: item.href }
                  : {};
                return (
                  <Tag
                    key={item.id}
                    className="ot__item"
                    {...linkProps}
                    style={{
                      opacity: leftVisible ? 1 : 0,
                      transform: leftVisible ? "translateY(0)" : "translateY(14px)",
                      transition: `opacity 0.5s ease ${0.18 + i * 0.09}s, transform 0.5s ease ${0.18 + i * 0.09}s`,
                    }}
                  >
                    <div className="ot__item-icon">{item.icon}</div>
                    <div>
                      <div className="ot__item-label">{item.label}</div>
                      <div className="ot__item-value">{item.value}</div>
                    </div>
                  </Tag>
                );
              })}
            </div>

            <a
              href="https://wa.me/265987807720"
              target="_blank"
              rel="noopener noreferrer"
              className="ot__whatsapp"
            >
              <IconWhatsApp />
              Message us on WhatsApp
            </a>

            <div
              className="ot__proz"
              style={{
                opacity: leftVisible ? 1 : 0,
                transition: "opacity 0.6s ease 0.7s",
              }}
            >
              <div className="ot__proz-stars">
                {[1,2,3,4,5].map(n => (
                  <svg key={n} viewBox="0 0 20 20"><path d="M10 1l2.4 6.5H19l-5.4 3.9 2.1 6.5L10 14l-5.7 3.9 2.1-6.5L1 7.5h6.6z"/></svg>
                ))}
              </div>
              <p className="ot__proz-text"><strong>Rated 5 stars</strong> on ProZ.com</p>
            </div>

            <div
              style={{
                marginTop: '2rem',
                display: 'flex',
                gap: '16px',
                alignItems: 'center',
                flexWrap: 'wrap',
                opacity: leftVisible ? 1 : 0,
                transition: 'opacity 0.6s ease 0.85s',
              }}
            >
              <a
                href="https://www.proz.com/profile/3076954"
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: 'block', flexShrink: 0 }}
              >
                <img
                  src={ProzCertImg}
                  alt="ProZ Certified PRO Network Certificate"
                  style={{
                    height: '110px',
                    width: 'auto',
                    borderRadius: '8px',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
                    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.04)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(0,0,0,0.4)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.3)'; }}
                />
              </a>
              <img
                src={SealImg}
                alt="Certificate of Accuracy — Earthwide Translations Ltd"
                style={{
                  height: '110px',
                  width: 'auto',
                  borderRadius: '50%',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.04)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(0,0,0,0.4)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.3)'; }}
              />
            </div>

          </div>

          {/* Right — form */}
          <div
            ref={rightRef}
            className="ot__right"
            style={{
              opacity: rightVisible ? 1 : 0,
              transform: rightVisible ? "translateY(0)" : "translateY(24px)",
              transition: "opacity 0.65s ease 0.2s, transform 0.65s ease 0.2s",
            }}
          >
            <span className="ot__form-label">Free quote</span>
            <h3 className="ot__form-title">
              Tell us about<br /><em>your project.</em>
            </h3>
            <p className="ot__form-desc">
              Fields marked <span style={{color:"#45b8bc"}}>*</span> are required. We'll reply with a competitive quote — no obligation.
            </p>

            {submitted ? (
              <div className="ot__success">
                <div className="ot__success-icon">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h4>Quote request received!</h4>
                <p>
                  Thank you — we'll review your project details and reply within 2 hours on working days.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="ot-row">
                  <Field
                    label="First name"
                    name="firstName"
                    required
                    placeholder="Amara"
                    value={formData.firstName}
                    onChange={handleChange}
                  />
                  <Field
                    label="Last name"
                    name="lastName"
                    required
                    placeholder="Phiri"
                    value={formData.lastName}
                    onChange={handleChange}
                  />
                </div>

                <Field
                  label="Email address"
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                />

                <span className="ot__chips-label">Service type</span>
                <div className="ot__chips">
                  {[
                    { v: "translation",    l: "Translation"    },
                    { v: "interpretation", l: "Interpretation" },
                    { v: "proofreading",   l: "Proofreading"   },
                    { v: "localisation",   l: "Localisation"   },
                    { v: "certified",      l: "Certified"      },
                    { v: "other",          l: "Other"          },
                  ].map(opt => (
                    <div key={opt.v} className="ot__chip">
                      <input
                        type="checkbox"
                        id={`svc-${opt.v}`}
                        name="serviceType"
                        value={opt.v}
                        checked={formData.serviceType.includes(opt.v)}
                        onChange={handleChange}
                      />
                      <label htmlFor={`svc-${opt.v}`}>{opt.l}</label>
                    </div>
                  ))}
                </div>

                <Field
                  label="Your message"
                  name="message"
                  as="textarea"
                  required
                  placeholder="Languages needed, word count, deadline, file format…"
                  value={formData.message}
                  onChange={handleChange}
                />

                {error && (
                  <div className="ot__error" style={{ color: '#dc2626', fontSize: '0.875rem', marginBottom: '1rem' }}>
                    {error}
                  </div>
                )}

                <div className="ot__submit-row">
                  <button type="submit" className="ot__submit" disabled={submitting || loading}>
                    {submitting || loading ? (
                      <>
                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Sending…
                      </>
                    ) : (
                      <>
                        Send Request
                        <span className="ot__submit-arrow"><IconArrow /></span>
                      </>
                    )}
                  </button>
                  <p className="ot__submit-note">
                    Reply within 2 hours on working days.<br />
                    100% confidential.
                  </p>
                </div>
              </form>
            )}
          </div>

        </div>

        {/* ── FAQ Section ── */}
        <div className="ot-faq">
          <div className="ot-faq__inner">
            <div className="ot-faq__header">
              <div className="ot__eyebrow" style={{ justifyContent: 'center' }}>FAQ</div>
              <h2 className="ot__heading" style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', marginBottom: '0.5rem' }}>
                Frequently asked <em>questions</em>
              </h2>
              <p className="ot__subhead">
                We've gathered answers to the most common questions about our services, processes, and approach.
              </p>
            </div>
            <div className="ot-faq__grid">
              {[
                {
                  q: "What services do you provide?",
                  a: "We offer professional translation, interpretation, localization, proofreading, subtitling, and live-streaming support in virtually all global languages. Our expertise covers legal, medical, technical, scientific, audio-visual, and general content.",
                },
                {
                  q: "How much does translation cost?",
                  a: "Translation costs vary depending on the language pair, subject matter, word count, turnaround time, and additional services required. We provide transparent, customized quotes after assessing your project — no hidden fees.",
                },
                {
                  q: "Who are your translators and interpreters?",
                  a: "Our team consists of native linguists and subject-matter experts worldwide. Each project is assigned to professionals with proven expertise in the relevant industry to ensure accuracy, naturalness, and consistency.",
                },
                {
                  q: "How long does a translation project take?",
                  a: "Turnaround time depends on length, complexity, and language pair. Small documents may be completed within 24–48 hours, while larger projects are scheduled with clear milestones. We always prioritize timely delivery without compromising quality.",
                },
                {
                  q: "How do you ensure confidentiality?",
                  a: "We strictly adhere to confidentiality agreements and use secure systems to protect client data. All translators sign non-disclosure protocols, ensuring sensitive information remains private.",
                },
                {
                  q: "What makes Earthwide Translations different?",
                  a: "Global reach serving clients across continents, native expertise with cultural and industry knowledge, meaning-based and contextual translation, a multi-step quality assurance process, and a client-centered approach with flexible solutions tailored to your needs.",
                },
                {
                  q: "Do you provide certified translations?",
                  a: "Yes. We deliver certified translations for official documents such as contracts, medical records, academic transcripts, and legal filings. We also provide a Certificate of Accuracy usable at Immigration Offices, Embassies, or Education Institutions.",
                },
                {
                  q: "Do you offer simultaneous interpretation for events?",
                  a: "Absolutely. We provide simultaneous and consecutive interpretation for conferences in Malawi and across Africa, workshops, and international meetings, ensuring smooth communication across languages.",
                },
                {
                  q: "Can you handle multimedia projects?",
                  a: "Yes. We specialize in audio-visual translations, subtitling, and voice-over services, helping clients localize films, training videos, and promotional content.",
                },
                {
                  q: "What is your translation process like?",
                  a: "1. Project Intake — assess needs, deadlines, and language pairs. 2. Team Selection — native linguists assigned. 3. Translation — cultural and contextual accuracy. 4. Editing & Proofreading — reviewed by a second linguist. 5. Quality Assurance — final checks. 6. Delivery & Feedback — delivered on time.",
                },
                {
                  q: "How can I request a quote?",
                  a: "Simply send us your documents or project details via our contact form or email. A project manager will assess your needs and provide a tailored quotation with clear timelines.",
                },
                {
                  q: "How do you work with clients long-term?",
                  a: "We build lasting partnerships by offering consistent quality, dedicated project managers, and flexible packages for organizations with ongoing translation and interpretation needs.",
                },
              ].map(({ q, a }, i) => (
                <FaqItem key={i} q={q} a={a} />
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}