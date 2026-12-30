/**
 * Earthwide Translations Ltd – Announcements Section (Homepage)
 * src/components/home_components/AnnouncementsSection.jsx
 */
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useAnnouncements } from "../../context/AnnouncementContext";

/* ─── Helpers ────────────────────────────────────────────── */
function excerptOf(text = "", max = 120) {
  const plain = text.replace(/\s+/g, " ").trim();
  return plain.length > max ? plain.slice(0, max).trim() + "…" : plain;
}
function formatShortDate(d) {
  if (!d) return "Recent";
  return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}
function initials(name = "") {
  return (
    name.split(" ").filter(Boolean).slice(0, 2).map((n) => n[0]?.toUpperCase()).join("") || "EW"
  );
}
function readMinutes(content = "") {
  return Math.max(1, Math.ceil((content.split(/\s+/).length || 0) / 200));
}

/* ─── Icons ──────────────────────────────────────────────── */
const IconArrow = () => (
  <svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M3.5 9h11M10 4.5l4.5 4.5L10 13.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const IconClock = () => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.4" /><path d="M10 5.5V10l3 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const IconEye = () => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M1 10s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /><circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.4" /></svg>
);
const IconPin = () => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 2l1.6 4.9L17 8l-4 3.3L14.2 17 10 13.8 5.8 17 7 11.3 3 8l5.4-1.1L10 2z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" /></svg>
);

/* ─── Priority badge ─────────────────────────────────────── */
function PriorityBadge({ priority }) {
  const meta = {
    low: { label: "Low" },
    medium: { label: "Medium" },
    high: { label: "High" },
    urgent: { label: "Urgent" },
  };
  const m = meta[priority] || meta.medium;
  return (
    <span className={`an-badge an-badge--${priority || "medium"}`}>
      {priority === "urgent" && <span className="an-badge__dot" />}
      {m.label}
    </span>
  );
}

/* ─── Card ───────────────────────────────────────────────── */
function AnnouncementCard({ announcement }) {
  const to = `/announcements/${announcement.id}`;
  const imageUrl = announcement.imageUrl || announcement.image || 
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=200&fit=crop&crop=center&q=80';

  return (
    <Link to={to} className="an-card">
      <div className="an-card__image-wrapper">
        <img 
          src={imageUrl} 
          alt={announcement.title || "Announcement"} 
          className="an-card__image"
          loading="lazy"
        />
        {announcement.isPinned && (
          <span className="an-card__pin"><IconPin /> Pinned</span>
        )}
      </div>

      <div className="an-card__content">
        <div className="an-card__top">
          <span className="an-card__date">{formatShortDate(announcement.publishedAt || announcement.createdAt)}</span>
          <PriorityBadge priority={announcement.priority} />
        </div>

        <h3 className="an-card__title">{announcement.title || "Untitled"}</h3>
        <p className="an-card__excerpt">{excerptOf(announcement.content || "", 110)}</p>

        <div className="an-card__footer">
          <div className="an-card__author">
            <span className="an-card__avatar">{initials(announcement.author?.name || "Admin")}</span>
            <span className="an-card__author-name">{announcement.author?.name || "Admin"}</span>
          </div>
          <div className="an-card__stats">
            <span><IconClock /> {readMinutes(announcement.content || "")}m</span>
            <span><IconEye /> {announcement.viewCount || 0}</span>
          </div>
        </div>

        <div className="an-card__glow" />
      </div>
    </Link>
  );
}

/* ─── Main ───────────────────────────────────────────────── */
export default function AnnouncementsSection() {
  const { announcements, loading, error, fetchAnnouncements } = useAnnouncements();

  useEffect(() => {
    fetchAnnouncements({ page: 1, limit: 3, status: "published", sortBy: "publishedAt", sortOrder: "DESC" });
  }, [fetchAnnouncements]);

  if (loading) return null;
  if (error || !announcements || announcements.length === 0) return null;

  return (
    <>
      <style>{`
        /* ── Section – more compact ── */
        .an-section {
          position: relative;
          overflow: hidden;
          min-height: 380px;
          background-color: #1a2e33;
          padding: 3.5rem 1.5rem 4rem;
        }

        .an-inner {
          position: relative;
          z-index: 1;
          max-width: 1200px;
          margin: 0 auto;
        }

        /* ── Header – tighter spacing ── */
        .an-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 1.5rem;
          flex-wrap: wrap;
          margin-bottom: 2.25rem;
          padding-bottom: 1.4rem;
          border-bottom: 1.5px solid rgba(255,255,255,0.09);
        }
        .an-eyebrow {
          display: inline-flex; align-items: center; gap: 9px;
          font-family: 'Mulish', sans-serif;
          font-size: 0.62rem; font-weight: 800;
          letter-spacing: 0.2em; text-transform: uppercase;
          color: #45b8bc; margin-bottom: 0.4rem;
        }
        .an-eyebrow__dot {
          width: 5px; height: 5px; border-radius: 50%;
          background: #4ecdc4;
        }
        .an-title {
          font-family: 'Nunito', sans-serif;
          font-size: clamp(1.4rem, 2.6vw, 1.85rem);
          font-weight: 800; letter-spacing: -0.02em;
          color: #ffffff; margin: 0;
        }
        .an-title em { font-style: normal; color: #45b8bc; }
        .an-viewall {
          display: inline-flex; align-items: center; gap: 7px;
          font-family: 'Nunito', sans-serif;
          font-size: 0.78rem; font-weight: 800;
          color: #7dd0d2; text-decoration: none;
          padding-bottom: 2px; border-bottom: 1.5px solid transparent;
          transition: border-color 0.2s ease, color 0.2s ease;
          flex-shrink: 0;
        }
        .an-viewall svg { width: 14px; height: 14px; transition: transform 0.2s ease; }
        .an-viewall:hover { color: #fff; border-color: #45b8bc; }
        .an-viewall:hover svg { transform: translateX(3px); }

        /* ── Grid – prevents stretching ── */
        .an-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 1.5rem;
          justify-items: center; /* centers single card */
        }

        /* ── Card – now with max-width ── */
        .an-card {
          display: flex;
          flex-direction: column;
          width: 100%;
          max-width: 380px; /* keeps it from becoming too wide */
          border-radius: 14px;
          background: rgba(255,255,255,0.035);
          border: 1px solid rgba(255,255,255,0.08);
          text-decoration: none;
          color: inherit;
          overflow: hidden;
          transition: transform 0.3s cubic-bezier(0.16,1,0.3,1), background 0.3s ease, border-color 0.3s ease;
        }
        .an-card:hover {
          transform: translateY(-5px);
          background: rgba(255,255,255,0.06);
          border-color: rgba(69,184,188,0.35);
        }

        /* ── Image – slightly shorter ── */
        .an-card__image-wrapper {
          position: relative;
          width: 100%;
          padding-top: 40%; /* was 45% – more compact */
          overflow: hidden;
          flex-shrink: 0;
        }
        .an-card__image {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.4s ease;
        }
        .an-card:hover .an-card__image {
          transform: scale(1.03);
        }

        .an-card__pin {
          position: absolute;
          top: 8px;
          right: 8px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 9px;
          border-radius: 999px;
          background: rgba(0,0,0,0.65);
          backdrop-filter: blur(4px);
          font-family: 'Nunito', sans-serif;
          font-size: 0.5rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #f5c563;
        }
        .an-card__pin svg { width: 10px; height: 10px; }

        .an-card__content {
          display: flex;
          flex-direction: column;
          padding: 1.1rem 1.1rem 1.2rem;
          position: relative;
          flex: 1;
        }

        .an-card__top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 0.6rem;
        }
        .an-card__date {
          font-family: 'Mulish', sans-serif;
          font-size: 0.68rem;
          font-weight: 700;
          color: rgba(255,255,255,0.4);
        }

        .an-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-family: 'Nunito', sans-serif;
          font-size: 0.52rem;
          font-weight: 800;
          letter-spacing: 0.09em;
          text-transform: uppercase;
          padding: 3px 8px;
          border-radius: 999px;
          flex-shrink: 0;
        }
        .an-badge--low { background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.4); border: 1px solid rgba(255,255,255,0.1); }
        .an-badge--medium { background: rgba(42,159,164,0.14); color: #7dd0d2; border: 1px solid rgba(42,159,164,0.3); }
        .an-badge--high { background: rgba(42,159,164,0.24); color: #d9f2f2; border: 1px solid rgba(42,159,164,0.5); }
        .an-badge--urgent { background: #4ecdc4; color: #0d1a1c; }
        .an-badge__dot { width: 4px; height: 4px; border-radius: 50%; background: #0d1a1c; }

        .an-card__title {
          font-family: 'Nunito', sans-serif;
          font-size: 0.95rem; /* slightly smaller */
          font-weight: 800;
          line-height: 1.3;
          letter-spacing: -0.01em;
          color: #ffffff;
          margin: 0 0 0.4rem;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          transition: color 0.2s ease;
        }
        .an-card:hover .an-card__title { color: #d9f2f2; }

        .an-card__excerpt {
          font-family: 'Mulish', sans-serif;
          font-size: 0.8rem;
          line-height: 1.6;
          color: rgba(255,255,255,0.42);
          flex: 1;
          margin: 0 0 0.9rem;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .an-card__footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 0.7rem;
          border-top: 1px solid rgba(255,255,255,0.07);
        }
        .an-card__author {
          display: flex;
          align-items: center;
          gap: 6px;
          min-width: 0;
        }
        .an-card__avatar {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: rgba(42,159,164,0.16);
          border: 1px solid rgba(42,159,164,0.35);
          color: #7dd0d2;
          font-family: 'Nunito', sans-serif;
          font-size: 0.5rem;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .an-card__author-name {
          font-family: 'Mulish', sans-serif;
          font-size: 0.7rem;
          font-weight: 700;
          color: rgba(255,255,255,0.55);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .an-card__stats {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }
        .an-card__stats span {
          display: flex;
          align-items: center;
          gap: 3px;
          font-family: 'Mulish', sans-serif;
          font-size: 0.66rem;
          font-weight: 700;
          color: rgba(255,255,255,0.32);
        }
        .an-card__stats svg { width: 11px; height: 11px; }

        .an-card__glow {
          position: absolute;
          inset: 0;
          z-index: -1;
          background: radial-gradient(140px circle at 20% 0%, rgba(69,184,188,0.14), transparent 70%);
          opacity: 0;
          transition: opacity 0.35s ease;
          pointer-events: none;
        }
        .an-card:hover .an-card__glow { opacity: 1; }

        /* ── Responsive ── */
        @media (max-width: 900px) {
          .an-grid { grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); }
        }
        @media (max-width: 620px) {
          .an-section { padding: 2.5rem 1.25rem 3rem; }
          .an-grid { grid-template-columns: 1fr; gap: 1rem; }
          .an-card { max-width: 100%; }
          .an-header { margin-bottom: 1.5rem; padding-bottom: 1rem; }
          .an-card__image-wrapper { padding-top: 45%; }
        }
      `}</style>

      <section className="an-section" aria-labelledby="an-heading">
        <div className="an-inner">
          <div className="an-header">
            <div>
              <div className="an-eyebrow"><span className="an-eyebrow__dot" /> Live updates</div>
              <h2 className="an-title" id="an-heading">Latest <em>announcements</em></h2>
            </div>
            <Link to="/announcements" className="an-viewall">
              View all <IconArrow />
            </Link>
          </div>

          <div className="an-grid">
            {announcements.map((item) => (
              <AnnouncementCard key={item.id} announcement={item} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}