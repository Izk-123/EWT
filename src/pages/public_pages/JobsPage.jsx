import { useEffect, useRef, useState } from "react";
import jobsHeroImg from "../../assets/images/jobs-hero.jfif";
import { useJobs } from "../../context/JobsContext"; // adjust path to your context file
import { useAuth } from "../../context/AuthContext";   // adjust path to your context file

// ─── Scroll reveal — applied to wrappers, NOT to cards directly ────────────
function useScrollReveal(deps = []) {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

// ─── Helpers ───────────────────────────────────────────────────────────────
// Backend stores requirements/responsibilities/benefits as free text.
// Split on newlines (and strip leading bullet/dash characters) to render
// them as a bullet list, same look as before.
function splitToItems(text) {
  if (!text) return [];
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•\u2022*\s]+/, "").trim())
    .filter(Boolean);
}

function buildSections(job) {
  const sections = [];
  const responsibilities = splitToItems(job.responsibilities);
  const requirements = splitToItems(job.requirements);
  const benefits = splitToItems(job.benefits);

  if (responsibilities.length) {
    sections.push({ title: "Key Responsibilities", items: responsibilities });
  }
  if (requirements.length) {
    sections.push({ title: "Requirements", items: requirements });
  }
  if (benefits.length) {
    sections.push({ title: "What We Offer", items: benefits });
  }
  return sections;
}

function Section({ title, items }) {
  return (
    <div className="jobs-section">
      <h3 className="jobs-section__title">{title}</h3>
      <ul className="jobs-section__list">
        {items.map((item, i) => (
          <li key={i} className="jobs-section__item">
            <span className="jobs-section__bullet">—</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// MAX file size: 5 MB
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ".pdf,.doc,.docx,.txt";

function ApplicationForm({ jobId }) {
  const { applyForJob } = useJobs();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [marketing, setMarketing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const fileRef = useRef(null);

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (f.size > MAX_FILE_SIZE) {
      setFileError("File exceeds 5 MB limit. Please upload a smaller file.");
      setFile(null);
      e.target.value = "";
      return;
    }
    setFileError("");
    setFile(f);
  };

  const removeFile = () => {
    setFile(null);
    setFileError("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const canSubmit = firstName.trim() && lastName.trim() && email.trim() && coverLetter.trim();

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    setSubmitError("");
    const result = await applyForJob(
      jobId,
      { firstName, lastName, email, coverLetter, portfolioUrl },
      file
    );
    setSubmitting(false);
    if (result.success) {
      setSubmitted(true);
    } else {
      setSubmitError(result.error || "Something went wrong. Please try again.");
    }
  };

  if (submitted) {
    return (
      <div className="jobs-form-success">
        <span className="jobs-form-success__icon">✓</span>
        <div>
          <p className="jobs-form-success__title">Application received!</p>
          <p className="jobs-form-success__sub">
            We'll follow up with <strong>{email}</strong> within 2–3 working days.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="jobs-form">
      <div className="jobs-form__inner">
        <div className="jobs-form__row">
          <div className="jobs-form__field">
            <label className="jobs-form__label">First Name *</label>
            <input
              className="jobs-form__input"
              placeholder="Amara"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </div>
          <div className="jobs-form__field">
            <label className="jobs-form__label">Last Name *</label>
            <input
              className="jobs-form__input"
              placeholder="Phiri"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>
        </div>

        <div className="jobs-form__field">
          <label className="jobs-form__label">Email Address *</label>
          <input
            className="jobs-form__input"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="jobs-form__field">
          <label className="jobs-form__label">Cover Letter *</label>
          <textarea
            className="jobs-form__input jobs-form__textarea"
            placeholder="Tell us why you're a great fit for this role..."
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
          />
        </div>

        <div className="jobs-form__field">
          <label className="jobs-form__label">
            Portfolio / Website URL <span className="jobs-form__label-hint">(optional)</span>
          </label>
          <input
            className="jobs-form__input"
            placeholder="https://"
            value={portfolioUrl}
            onChange={(e) => setPortfolioUrl(e.target.value)}
          />
        </div>

        {/* File upload */}
        <div className="jobs-form__field">
          <label className="jobs-form__label">
            CV / Resume <span className="jobs-form__label-hint">(PDF, DOC, DOCX — max 5 MB)</span>
          </label>
          {file ? (
            <div className="jobs-form__file-pill">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
              </svg>
              <span className="jobs-form__file-name">{file.name}</span>
              <span className="jobs-form__file-size">({(file.size / 1024 / 1024).toFixed(1)} MB)</span>
              <button type="button" className="jobs-form__file-remove" onClick={removeFile} aria-label="Remove file">×</button>
            </div>
          ) : (
            <div className="jobs-form__upload-zone" onClick={() => fileRef.current?.click()}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/>
                <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
              </svg>
              <span>Click to upload your CV</span>
              <span className="jobs-form__upload-hint">PDF, DOC or DOCX up to 5 MB</span>
            </div>
          )}
          <input ref={fileRef} type="file" accept={ACCEPTED_TYPES} style={{ display: "none" }} onChange={handleFile} />
          {fileError && <p className="jobs-form__file-error">{fileError}</p>}
        </div>

        <label className="jobs-form__checkbox-label">
          <input type="checkbox" className="jobs-form__checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
          <span>I agree to receiving marketing and promotional materials</span>
        </label>

        {submitError && <p className="jobs-form__file-error">{submitError}</p>}

        <div className="jobs-form__footer">
          <button className="ets-btn-primary" disabled={submitting || !canSubmit} onClick={handleSubmit}>
            {submitting ? "Submitting…" : "Submit Application"}
          </button>
          <p className="jobs-form__note">We'll reply within 2–3 working days.</p>
        </div>
      </div>
    </div>
  );
}

// ─── Accordion body — smooth height + content slide ───────────────────────
function AccordionBody({ open, children }) {
  const outerRef = useRef(null);
  const innerRef = useRef(null);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    if (open) {
      outer.style.maxHeight = "0px";
      outer.style.overflow = "hidden";
      void outer.offsetHeight;
      outer.style.transition = "max-height 0.5s cubic-bezier(0.4, 0, 0.2, 1)";
      outer.style.maxHeight = inner.scrollHeight + "px";
      inner.style.transition = "none";
      inner.style.opacity = "0";
      inner.style.transform = "translateY(14px)";
      void inner.offsetHeight;
      inner.style.transition = "opacity 0.38s ease 0.1s, transform 0.38s cubic-bezier(0.2,0,0,1) 0.1s";
      inner.style.opacity = "1";
      inner.style.transform = "translateY(0)";
      const onEnd = () => {
        outer.style.maxHeight = "none";
        outer.style.overflow = "visible";
      };
      outer.addEventListener("transitionend", onEnd, { once: true });
    } else {
      outer.style.overflow = "hidden";
      outer.style.maxHeight = inner.scrollHeight + "px";
      void outer.offsetHeight;
      outer.style.transition = "max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1)";
      outer.style.maxHeight = "0px";
      inner.style.transition = "opacity 0.22s ease, transform 0.22s ease";
      inner.style.opacity = "0";
      inner.style.transform = "translateY(8px)";
    }
  }, [open]);

  return (
    <div className="jobs-card__body" ref={outerRef} style={{ maxHeight: 0, overflow: "hidden" }}>
      <div className="jobs-card__body-inner" ref={innerRef}>
        {children}
      </div>
    </div>
  );
}

// ─── Job card ──────────────────────────────────────────────────────────────
function JobCard({ job, index, isOpen, onToggle }) {
  const { formatSalary, formatDate } = useJobs();
  const sections = buildSections(job);
  const salaryText = formatSalary(job.salaryMin, job.salaryMax, job.currency);
  const hasSalary = job.salaryMin || job.salaryMax;

  return (
    <div className={`jobs-card-wrapper reveal${index === 1 ? " reveal--delay" : ""}`}>
      <div className={`jobs-card${isOpen ? " jobs-card--open" : ""}`}>

        <button className="jobs-card__header" onClick={onToggle} aria-expanded={isOpen}>
          <div className="jobs-card__header-left">
            <span className="jobs-card__index">0{index + 1}</span>
            <div className="jobs-card__tags">
              <span className="jobs-card__tag">{job.jobType || "Full-Time"}</span>
              <span className="jobs-card__tag jobs-card__tag--muted">
                {job.isRemote ? "Remote" : job.location || "On-site"}
              </span>
            </div>
          </div>

          <div className="jobs-card__header-centre">
            <h2 className="jobs-card__title">{job.title}</h2>
            {(job.category || job.company) && (
              <p className="jobs-card__subtitle">{job.category || job.company}</p>
            )}
          </div>

          <div className="jobs-card__chevron-wrap" aria-hidden="true">
            <svg className="jobs-card__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
        </button>

        <AccordionBody open={isOpen}>
          <div className="jobs-card__divider" />
          <p className="jobs-card__desc">{job.description}</p>

          {(hasSalary || job.applicationDeadline) && (
            <div className="jobs-card__meta">
              {hasSalary && (
                <span className="jobs-card__meta-item">
                  <strong>Salary:</strong> {salaryText}
                </span>
              )}
              {job.applicationDeadline && (
                <span className="jobs-card__meta-item">
                  <strong>Apply by:</strong> {formatDate(job.applicationDeadline)}
                </span>
              )}
            </div>
          )}

          {sections.map((s) => (
            <Section key={s.title} title={s.title} items={s.items} />
          ))}

          <div className="jobs-card__apply">
            <p className="jobs-card__apply-eyebrow">Apply — Briefly Tell Us About You</p>
            <p className="jobs-card__apply-text" style={{ marginBottom: "20px" }}>
              Fill in the form below. We'll follow up by email within 2–3 working days.
            </p>
            <ApplicationForm jobId={job.id} />
          </div>
        </AccordionBody>

      </div>
    </div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────
export default function JobsPage() {
  const { jobs, loading, error, fetchJobs } = useJobs();
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  // Re-run reveal observer once jobs have actually loaded and rendered
  useScrollReveal([loading, jobs.length]);

  const toggle = (id) => setOpenId((prev) => (prev === id ? null : id));

  return (
    <section className="jobs-page">

      {/* HERO */}
      <div className="jobs-hero">
        <div className="jobs-hero__text">
          <p className="jobs-hero__eyebrow reveal">Careers</p>
          <h1 className="jobs-hero__title reveal">We're <em>Hiring!</em></h1>
          <p className="jobs-hero__subtitle reveal">
            Join a growing international company connecting businesses with global
            audiences through expert translation and localization.
          </p>
        </div>
        <div className="jobs-hero__image-wrap">
            <img
              src={jobsHeroImg}
              alt="Interview at Earthwide Translations"
              className="jobs-hero__image"
              onError={(e) => { e.target.style.display = "none"; }}
            />
        </div>
      </div>

      {/* LISTINGS */}
      <div className="jobs-listings">
        <div className="jobs-listings__inner">

          <div className="jobs-listings__header reveal">
            <h2 className="jobs-listings__heading">Current Roles</h2>
            <div className="jobs-listings__line" />
            <span className="jobs-listings__count">{jobs.length} open</span>
          </div>

          {loading && (
            <p className="jobs-listings__status">Loading open roles…</p>
          )}

          {!loading && error && (
            <p className="jobs-listings__status jobs-listings__status--error">
              {error}
            </p>
          )}

          {!loading && !error && jobs.length === 0 && (
            <p className="jobs-listings__status">
              No open roles right now. Check back soon.
            </p>
          )}

          {!loading && jobs.map((job, i) => (
            <JobCard
              key={job.id}
              job={job}
              index={i}
              isOpen={openId === job.id}
              onToggle={() => toggle(job.id)}
            />
          ))}

        </div>
      </div>

      {/* FOOTER CTA */}
      <div className="jobs-footer-cta-wrapper">
        <div className="jobs-listings__inner">
          <div className="jobs-footer-cta reveal">
            <p className="jobs-footer-cta__label">Don't see a role that fits?</p>
            <p className="jobs-footer-cta__text">
              We're always interested in talented people. Send us your CV and we'll be in touch.
            </p>
            <a href="mailto:jobs@earthwidetranslation.co.uk" className="jobs-footer-cta__link">
              jobs@earthwidetranslation.co.uk
            </a>
          </div>
        </div>
      </div>

      <style>{`
        /* ── SCROLL REVEAL ── */
        .reveal {
          opacity: 0;
          transform: translateY(28px);
          transition: opacity 0.65s ease, transform 0.65s ease;
        }
        .reveal.visible {
          opacity: 1;
          transform: translateY(0);
        }
        .reveal--delay { transition-delay: 0.15s; }

        /* ── PAGE ── */
        .jobs-page {
          background-color: var(--color-bg-subtle);
          font-family: var(--font-family-body);
          min-height: 100vh;
        }

        /* ── HERO ── */
        .jobs-hero {
          display: grid;
          grid-template-columns: 1fr 1fr;
          min-height: 420px;
          background-color: var(--color-teal-800);
        }
        .jobs-hero__text {
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 80px 56px 80px 48px;
          background: linear-gradient(135deg, #0a4a50 0%, #0d6e6e 100%);
        }
        .jobs-hero__eyebrow {
          font-family: var(--font-family-heading);
          font-size: 11px; font-weight: 700;
          letter-spacing: 0.16em; text-transform: uppercase;
          color: #7ee8d8; margin-bottom: 16px;
        }
        .jobs-hero__title {
          font-family: var(--font-family-heading);
          font-size: clamp(2rem, 4vw, 3rem);
          font-weight: 800; color: #ffffff;
          line-height: 1.1; margin: 0 0 16px;
        }
        .jobs-hero__title em { font-style: normal; color: #7ee8d8; }
        .jobs-hero__subtitle {
          font-size: 15px; color: rgba(255,255,255,0.78);
          line-height: 1.75; max-width: 380px;
        }
        .jobs-hero__image-wrap { overflow: hidden; position: relative; }
        .jobs-hero__image {
          width: 100%; height: 100%;
          object-fit: cover; object-position: center; display: block;
        }

        /* ── LISTINGS ── */
        .jobs-listings { padding: 64px var(--section-padding-x) 48px; }
        .jobs-listings__inner { max-width: var(--container-max-xl); margin: 0 auto; }
        .jobs-listings__header {
          display: flex; align-items: center; gap: 16px; margin-bottom: 36px;
        }
        .jobs-listings__heading {
          font-family: var(--font-family-heading);
          font-size: 11px; font-weight: 700;
          letter-spacing: 0.16em; text-transform: uppercase;
          color: var(--color-brand); margin: 0; white-space: nowrap;
        }
        .jobs-listings__line {
          flex: 1; height: 1px;
          background: linear-gradient(90deg, var(--color-teal-200), transparent);
        }
        .jobs-listings__count {
          font-family: var(--font-family-heading);
          font-size: 12px; font-weight: 700;
          color: var(--color-brand);
          background: var(--color-teal-50);
          border: 1.5px solid var(--color-teal-200);
          padding: 3px 14px; border-radius: var(--radius-full);
          white-space: nowrap;
        }
        .jobs-listings__status {
          font-size: 14px; color: var(--color-text-muted);
          padding: 24px 0;
        }
        .jobs-listings__status--error { color: #c0392b; }

        /* ── CARD WRAPPER (owns the reveal animation) ── */
        .jobs-card-wrapper { margin-bottom: 16px; }

        /* ── CARD ── */
        .jobs-card {
          background: #ffffff;
          border: 1.5px solid var(--color-teal-200);
          border-radius: var(--radius-xl);
          box-shadow: var(--shadow-sm);
          overflow: hidden;
          transition: box-shadow 0.25s ease, border-color 0.25s ease;
        }
        .jobs-card:hover { box-shadow: var(--shadow-md); }
        .jobs-card--open {
          border-color: var(--color-brand);
          box-shadow: var(--shadow-teal);
        }

        /* ── HEADER ── */
        .jobs-card__header {
          width: 100%;
          display: grid;
          grid-template-columns: 120px 1fr auto;
          align-items: center;
          gap: 20px;
          padding: 24px 28px;
          background: none; border: none;
          cursor: pointer; text-align: left;
          transition: background 0.2s;
        }
        .jobs-card__header:hover { background: var(--color-teal-50); }
        .jobs-card--open .jobs-card__header { background: var(--color-teal-50); }

        .jobs-card__header-left {
          display: flex; flex-direction: column;
          align-items: flex-start; gap: 6px;
        }
        .jobs-card__index {
          font-family: monospace; font-size: 10px;
          letter-spacing: 2px; color: var(--color-brand); opacity: 0.5;
        }
        .jobs-card__tags { display: flex; flex-wrap: wrap; gap: 5px; }
        .jobs-card__tag {
          font-family: var(--font-family-heading);
          font-size: 10px; font-weight: 700; letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--color-teal-700);
          background: var(--color-teal-50);
          border: 1.5px solid var(--color-teal-200);
          padding: 2px 8px; border-radius: var(--radius-full);
          white-space: nowrap;
        }
        .jobs-card__tag--muted {
          color: var(--color-text-muted);
          background: var(--color-slate-100);
          border-color: var(--color-slate-200);
        }
        .jobs-card__header-centre { min-width: 0; }
        .jobs-card__title {
          font-family: var(--font-family-heading);
          font-size: clamp(16px, 2vw, 21px);
          font-weight: 800; color: var(--color-text-heading);
          margin: 0 0 3px; line-height: 1.25;
        }
        .jobs-card__subtitle {
          font-size: 13px; color: var(--color-brand);
          font-weight: 600; margin: 0;
        }

        /* ── CHEVRON ── */
        .jobs-card__chevron-wrap {
          width: 36px; height: 36px;
          display: flex; align-items: center; justify-content: center;
          border-radius: 50%;
          border: 1.5px solid var(--color-teal-200);
          color: var(--color-brand);
          flex-shrink: 0;
          transition: background 0.2s, border-color 0.2s;
        }
        .jobs-card--open .jobs-card__chevron-wrap {
          background: var(--color-brand);
          border-color: var(--color-brand);
          color: #ffffff;
        }
        .jobs-card__chevron {
          width: 16px; height: 16px;
          transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1);
          display: block;
        }
        .jobs-card--open .jobs-card__chevron { transform: rotate(180deg); }

        /* ── ACCORDION BODY ── */
        .jobs-card__body {
          max-height: 0;
          overflow: hidden;
        }
        .jobs-card__body-inner {
          padding: 0 28px 32px;
          border-top: 1px solid var(--color-border);
          opacity: 0;
          transform: translateY(14px);
          will-change: opacity, transform;
        }
        .jobs-card__divider {
          width: 40px; height: 3px;
          background: var(--color-brand);
          border-radius: var(--radius-full);
          margin: 24px 0 20px;
        }
        .jobs-card__desc {
          font-size: 15px; color: var(--color-text-body);
          line-height: 1.8; margin-bottom: 20px;
        }
        .jobs-card__meta {
          display: flex; flex-wrap: wrap; gap: 20px;
          font-size: 13px; color: var(--color-text-body);
          margin-bottom: 24px;
        }
        .jobs-card__meta-item strong {
          color: var(--color-text-heading);
          font-weight: 700; margin-right: 4px;
        }

        /* ── SECTION LIST ── */
        .jobs-section { margin-bottom: 24px; }
        .jobs-section__title {
          font-family: var(--font-family-heading);
          font-size: 11px; font-weight: 700;
          letter-spacing: 0.14em; text-transform: uppercase;
          color: var(--color-brand); margin-bottom: 10px;
        }
        .jobs-section__list {
          list-style: none; padding: 0; margin: 0;
          display: flex; flex-direction: column; gap: 5px;
        }
        .jobs-section__item {
          display: flex; gap: 10px;
          font-size: 14px; color: var(--color-text-body); line-height: 1.7;
        }
        .jobs-section__bullet { color: var(--color-brand); flex-shrink: 0; }

        /* ── APPLY ── */
        .jobs-card__apply {
          margin-top: 28px; padding-top: 24px;
          border-top: 1px solid var(--color-border);
        }
        .jobs-card__apply-eyebrow {
          font-family: var(--font-family-heading);
          font-size: 11px; font-weight: 700;
          letter-spacing: 0.14em; text-transform: uppercase;
          color: var(--color-brand); margin-bottom: 8px;
        }
        .jobs-card__apply-text {
          font-size: 14px; color: var(--color-text-body); margin-bottom: 10px;
        }

        /* ── FORM ── */
        .jobs-form { margin-top: 4px; }
        .jobs-form__inner { max-width: 560px; }
        .jobs-form__field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 14px; }
        .jobs-form__label {
          font-family: var(--font-family-heading);
          font-size: 11px; font-weight: 700;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: var(--color-text-heading);
        }
        .jobs-form__input {
          width: 100%; background: var(--color-slate-50);
          border: 1.5px solid var(--color-border);
          border-radius: var(--radius-md);
          color: var(--color-text-heading);
          font-family: var(--font-family-body); font-size: 14px;
          padding: 10px 14px; outline: none; box-sizing: border-box;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .jobs-form__input:focus {
          border-color: var(--color-brand);
          box-shadow: 0 0 0 3px rgba(42,159,164,0.12);
        }
        .jobs-form__textarea { min-height: 120px; resize: vertical; }
        .jobs-form__checkbox-label {
          display: flex; align-items: flex-start; gap: 10px;
          font-size: 13px; color: var(--color-text-body);
          cursor: pointer; margin-bottom: 20px; line-height: 1.5;
        }
        .jobs-form__checkbox {
          margin-top: 2px; accent-color: var(--color-brand);
          width: 15px; height: 15px; flex-shrink: 0;
        }
        .jobs-form__footer { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
        .jobs-form__note { font-size: 13px; color: var(--color-text-muted); margin: 0; }

        /* ── FILE UPLOAD ── */
        .jobs-form__label-hint {
          font-weight: 400; text-transform: none; letter-spacing: 0;
          color: var(--color-text-muted); font-size: 11px;
        }
        .jobs-form__upload-zone {
          display: flex; flex-direction: column; align-items: center;
          justify-content: center; gap: 6px;
          padding: 24px 16px;
          border: 1.5px dashed var(--color-teal-300);
          border-radius: var(--radius-md);
          background: var(--color-teal-50);
          color: var(--color-brand);
          cursor: pointer;
          transition: background 0.2s, border-color 0.2s;
          text-align: center;
          font-size: 13px; font-weight: 600;
          font-family: var(--font-family-heading);
        }
        .jobs-form__upload-zone:hover {
          background: var(--color-teal-100);
          border-color: var(--color-brand);
        }
        .jobs-form__upload-hint {
          font-size: 11px; font-weight: 400;
          color: var(--color-text-muted);
          font-family: var(--font-family-body);
        }
        .jobs-form__file-pill {
          display: flex; align-items: center; gap: 8px;
          padding: 10px 14px;
          border: 1.5px solid var(--color-teal-300);
          border-radius: var(--radius-md);
          background: var(--color-teal-50);
          color: var(--color-teal-700);
          font-size: 13px;
        }
        .jobs-form__file-name {
          flex: 1; font-weight: 600;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .jobs-form__file-size { color: var(--color-text-muted); font-size: 12px; flex-shrink: 0; }
        .jobs-form__file-remove {
          background: none; border: none; cursor: pointer;
          color: var(--color-text-muted); font-size: 18px; line-height: 1;
          padding: 0 2px; flex-shrink: 0;
          transition: color 0.15s;
        }
        .jobs-form__file-remove:hover { color: #c0392b; }
        .jobs-form__file-error {
          font-size: 12px; color: #c0392b; margin: 4px 0 0;
        }

        /* ── FORM LOGIN PROMPT ── */
        .jobs-form-login-prompt {
          padding: 20px 24px;
          background: var(--color-teal-50);
          border: 1.5px dashed var(--color-teal-300);
          border-radius: var(--radius-lg);
          max-width: 480px;
          font-size: 14px;
          color: var(--color-text-body);
        }
        .jobs-form-login-prompt a {
          color: var(--color-brand);
          font-weight: 700;
          text-decoration: none;
          border-bottom: 1.5px solid var(--color-teal-300);
        }

        /* ── FORM SUCCESS ── */
        .jobs-form-success {
          display: flex; align-items: flex-start; gap: 14px;
          padding: 20px 24px;
          background: var(--color-teal-50);
          border: 1.5px solid var(--color-teal-300);
          border-radius: var(--radius-lg);
          max-width: 480px;
        }
        .jobs-form-success__icon {
          font-size: 20px; color: var(--color-brand);
          font-weight: 700; flex-shrink: 0; margin-top: 1px;
        }
        .jobs-form-success__title {
          font-family: var(--font-family-heading);
          font-size: 15px; font-weight: 700;
          color: var(--color-teal-700); margin: 0 0 4px;
        }
        .jobs-form-success__sub { font-size: 13px; color: var(--color-text-body); margin: 0; }

        /* ── FOOTER CTA ── */
        .jobs-footer-cta-wrapper { padding: 48px var(--section-padding-x) 80px; }
        .jobs-footer-cta {
          padding: 40px; text-align: center;
          border: 1.5px dashed var(--color-teal-300);
          border-radius: var(--radius-xl); background: #ffffff;
        }
        .jobs-footer-cta__label {
          font-family: var(--font-family-heading);
          font-size: 12px; font-weight: 700; letter-spacing: 0.1em;
          text-transform: uppercase; color: var(--color-text-muted); margin-bottom: 8px;
        }
        .jobs-footer-cta__text { font-size: 15px; color: var(--color-text-body); margin-bottom: 14px; }
        .jobs-footer-cta__link {
          font-family: var(--font-family-heading); font-size: 14px; font-weight: 700;
          color: var(--color-brand); text-decoration: none;
          border-bottom: 1.5px solid var(--color-teal-300); padding-bottom: 2px;
          transition: color 0.2s, border-color 0.2s;
        }
        .jobs-footer-cta__link:hover { color: var(--color-teal-700); border-color: var(--color-teal-700); }

        /* ── RESPONSIVE ── */
        @media (max-width: 700px) {
          .jobs-hero { grid-template-columns: 1fr; }
          .jobs-hero__image-wrap { display: none; }
          .jobs-hero__text { padding: 60px 24px; }
          .jobs-card__header { grid-template-columns: 1fr auto; padding: 20px; }
          .jobs-card__header-left { display: none; }
          .jobs-card__body-inner { padding: 0 20px 28px; }
          .jobs-footer-cta { padding: 28px 20px; }
        }
      `}</style>
    </section>
  );
}