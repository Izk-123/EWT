import { useEffect, useMemo, useState, useRef } from 'react';
import DOMPurify from 'dompurify';
import {
  useAnnouncements,
  ANNOUNCEMENT_STATUS,
  ANNOUNCEMENT_PRIORITY,
} from '../../context/AnnouncementContext';
import RichTextEditor from '../../components/common/RichTextEditor';

/* ─────────────────────────────────────────────────────────────
   TOKENS — mirrors ArticlesPage CATEGORY_VARS
───────────────────────────────────────────────────────────── */
const CATEGORY_VARS = {
  teal:   { fg: 'var(--color-dashboard-accent-strong)', bg: 'var(--color-dashboard-accent-light)',  border: 'var(--color-dashboard-accent-border)' },
  violet: { fg: 'var(--color-dashboard-violet)',        bg: 'var(--color-dashboard-violet-bg)',     border: 'var(--color-dashboard-violet-border)' },
  sky:    { fg: 'var(--color-dashboard-sky)',           bg: 'var(--color-dashboard-sky-bg)',        border: 'var(--color-dashboard-sky-border)' },
  amber:  { fg: 'var(--color-dashboard-amber)',         bg: 'var(--color-dashboard-amber-bg)',      border: 'var(--color-dashboard-amber-border)' },
  coral:  { fg: 'var(--color-dashboard-coral)',         bg: 'var(--color-dashboard-coral-bg)',      border: 'var(--color-dashboard-coral-border)' },
  danger: { fg: 'var(--color-dashboard-danger)',        bg: 'var(--color-dashboard-danger-bg)',     border: 'var(--color-dashboard-danger-border)' },
};

const STATUS_TONE = {
  [ANNOUNCEMENT_STATUS.PUBLISHED]: { fg: 'var(--color-dashboard-success)', bg: 'var(--color-dashboard-success-bg)', border: 'var(--color-dashboard-success-border)' },
  [ANNOUNCEMENT_STATUS.DRAFT]:     { fg: 'var(--color-dashboard-text-muted)', bg: 'var(--color-dashboard-bg-sunken)', border: 'var(--color-dashboard-border)' },
  [ANNOUNCEMENT_STATUS.ARCHIVED]:  { fg: 'var(--color-dashboard-text-faint)', bg: 'var(--color-dashboard-bg-sunken)', border: 'var(--color-dashboard-border)' },
};

const PRIORITY_TONE = {
  [ANNOUNCEMENT_PRIORITY.LOW]:    CATEGORY_VARS.teal,
  [ANNOUNCEMENT_PRIORITY.MEDIUM]: CATEGORY_VARS.sky,
  [ANNOUNCEMENT_PRIORITY.HIGH]:   CATEGORY_VARS.amber,
  [ANNOUNCEMENT_PRIORITY.URGENT]: CATEGORY_VARS.danger,
};

const SORT_OPTIONS = [
  { value: 'createdAt:DESC', label: 'Newest first' },
  { value: 'createdAt:ASC',  label: 'Oldest first' },
  { value: 'priority:DESC',  label: 'Priority' },
  { value: 'title:ASC',      label: 'Title A–Z' },
];

/* ─────────────────────────────────────────────────────────────
   ICONS
───────────────────────────────────────────────────────────── */
const ICON = {
  search:   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />,
  plus:     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />,
  dots:     <path d="M12 6a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4z" />,
  x:        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />,
  sparkle:  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 3l1.6 4.8L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.2L12 3zM5 16l.8 2.2L8 19l-2.2.8L5 22l-.8-2.2L2 19l2.2-.8L5 16zm14 0l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />,
  check:    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 12.75l2.25 2.25L15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />,
  pencil:   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />,
  trash:    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M14.74 9l-.346 9m-4.788 0L9.26 9M19.228 5.79l-1.06 14.144A2.25 2.25 0 0115.926 22H8.074a2.25 2.25 0 01-2.242-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .397a48.108 48.108 0 013.478-.397m7.5 0V4.62c0-1.153-.93-2.09-2.083-2.121a51.964 51.964 0 00-3.334 0c-1.153.031-2.083.967-2.083 2.121v.397m7.5 0a48.667 48.667 0 00-7.5 0" />,
  announcement: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />,
  globe:    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />,
  draft:    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />,
  archive:  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M5 8h14M5 8a2 2 0 01-2-2V4a2 2 0 012-2h14a2 2 0 012 2v2a2 2 0 01-2 2M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />,
  pin:      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />,
  alert:    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />,
  clock:    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />,
  image:    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14M14 8h.01M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2z" />,
  chevLeft: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />,
  chevRight:<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />,
  grid:     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />,
  list:     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" />,
  upload:   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14M14 8h.01M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2z" />,
};

/* ─────────────────────────────────────────────────────────────
   HTML HELPERS — content is now rich HTML, not plain text
───────────────────────────────────────────────────────────── */
function stripHtml(html = '') {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}
function isRichTextEmpty(html) {
  return stripHtml(html).length === 0;
}

/* ─────────────────────────────────────────────────────────────
   BADGES
───────────────────────────────────────────────────────────── */
function StatusBadge({ status, getStatusMeta }) {
  const meta = getStatusMeta(status);
  const t = STATUS_TONE[status] || STATUS_TONE[ANNOUNCEMENT_STATUS.DRAFT];
  return (
    <span
      className="inline-flex items-center gap-1 font-bold uppercase rounded-full whitespace-nowrap text-[10px] px-2 py-0.5"
      style={{ color: t.fg, background: t.bg, border: `1px solid ${t.border}`, letterSpacing: 'var(--letter-spacing-wide)' }}
    >
      <span className="inline-block w-1.5 h-1.5 rounded-full shrink-0" style={{ background: t.fg }} />
      {meta.label}
    </span>
  );
}

function PriorityBadge({ priority, getPriorityMeta }) {
  const meta = getPriorityMeta(priority);
  const t = PRIORITY_TONE[priority] || CATEGORY_VARS.teal;
  const isUrgent = priority === ANNOUNCEMENT_PRIORITY.URGENT;
  return (
    <span
      className="inline-flex items-center gap-1 font-bold uppercase rounded-full whitespace-nowrap text-[10px] px-2 py-0.5"
      style={{ color: t.fg, background: t.bg, border: `1px solid ${t.border}`, letterSpacing: 'var(--letter-spacing-wide)' }}
    >
      {isUrgent && (
        <svg className="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
        </svg>
      )}
      {meta.label}
    </span>
  );
}

function PinIcon({ pinned }) {
  if (!pinned) return null;
  return (
    <span title="Pinned" className="inline-flex items-center justify-center w-5 h-5 rounded-full shrink-0"
      style={{ background: 'var(--color-dashboard-accent-light)' }}>
      <svg className="w-3 h-3" fill="var(--color-dashboard-accent-strong)" viewBox="0 0 24 24">{ICON.pin}</svg>
    </span>
  );
}

/* ─────────────────────────────────────────────────────────────
   STAT CARD — mirrors ArticlesPage StatCard
───────────────────────────────────────────────────────────── */
function StatCard({ label, value, icon, category, sub, subTone, loading }) {
  const c = CATEGORY_VARS[category] || CATEGORY_VARS.teal;
  const subColor = subTone
    ? (subTone === 'success' ? 'var(--color-dashboard-success)' : subTone === 'warning' ? 'var(--color-dashboard-warning)' : 'var(--color-dashboard-danger)')
    : 'var(--color-dashboard-text-faint)';

  return (
    <div className="dashboard-card dashboard-card-hover p-4 sm:p-5 min-w-0 relative overflow-hidden group">
      <div
        className="absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: c.bg }}
      />
      <div className="relative flex items-start justify-between mb-3 sm:mb-4">
        <div
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-[12px] flex items-center justify-center shrink-0"
          style={{ background: c.bg, border: `1px solid ${c.border}` }}
        >
          <svg className="w-4.5 h-4.5 sm:w-5 sm:h-5" fill="none" stroke={c.fg} viewBox="0 0 24 24">{icon}</svg>
        </div>
      </div>
      <p className="relative text-[10px] sm:text-[11px] font-bold uppercase mb-1 truncate"
        style={{ color: 'var(--color-dashboard-text-muted)', letterSpacing: 'var(--letter-spacing-wider)' }}>
        {label}
      </p>
      {loading ? (
        <div className="h-7 w-20 rounded animate-pulse relative" style={{ background: 'var(--color-dashboard-bg-sunken)' }} />
      ) : (
        <p
          className="relative font-display font-extrabold leading-tight break-words"
          style={{ color: 'var(--color-dashboard-text-primary)', fontVariantNumeric: 'tabular-nums', fontSize: 'clamp(1.05rem, 4.2vw, 1.5rem)' }}
        >
          {value}
        </p>
      )}
      {sub && !loading && (
        <p className="relative text-[11px] mt-1.5 truncate font-semibold" style={{ color: subColor }}>{sub}</p>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   ACTIONS MENU
───────────────────────────────────────────────────────────── */
function ActionsMenu({ announcement, onEdit, onDelete, onCycleStatus, onTogglePin }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open]);

  const nextStatus = {
    [ANNOUNCEMENT_STATUS.DRAFT]:     { label: 'Publish',          next: ANNOUNCEMENT_STATUS.PUBLISHED, icon: ICON.globe },
    [ANNOUNCEMENT_STATUS.PUBLISHED]: { label: 'Archive',          next: ANNOUNCEMENT_STATUS.ARCHIVED,  icon: ICON.archive },
    [ANNOUNCEMENT_STATUS.ARCHIVED]:  { label: 'Restore to Draft', next: ANNOUNCEMENT_STATUS.DRAFT,      icon: ICON.draft },
  }[announcement.status];

  const items = [
    { label: 'Edit', icon: ICON.pencil, onClick: () => onEdit(announcement) },
    { label: announcement.isPinned ? 'Unpin' : 'Pin to top', icon: ICON.pin, onClick: () => onTogglePin(announcement) },
    nextStatus && { label: nextStatus.label, icon: nextStatus.icon, onClick: () => onCycleStatus(announcement, nextStatus.next) },
    { label: 'Delete', icon: ICON.trash, danger: true, divider: true, onClick: () => onDelete(announcement) },
  ].filter(Boolean);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        className="w-8 h-8 flex items-center justify-center rounded-lg transition-all duration-150"
        style={{
          color: open ? 'var(--color-dashboard-accent-strong)' : 'var(--color-dashboard-text-faint)',
          background: open ? 'var(--color-dashboard-accent-light)' : 'transparent',
        }}
        onMouseEnter={(e) => { if (!open) { e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; e.currentTarget.style.color = 'var(--color-dashboard-text-secondary)'; } }}
        onMouseLeave={(e) => { if (!open) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--color-dashboard-text-faint)'; } }}
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">{ICON.dots}</svg>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            className="absolute right-0 top-9 z-50 w-48 rounded-xl py-1.5"
            style={{ background: 'var(--color-dashboard-bg)', border: '1px solid var(--color-dashboard-border)', boxShadow: 'var(--shadow-dashboard-card-hover)' }}
          >
            {items.map(it => (
              <div key={it.label}>
                {it.divider && <div className="my-1.5 mx-2" style={{ borderTop: '1px solid var(--color-dashboard-border-soft)' }} />}
                <button
                  onClick={() => { setOpen(false); it.onClick(); }}
                  className="w-full text-left px-3.5 py-2 text-sm font-medium flex items-center gap-2.5 transition-colors duration-150"
                  style={{ color: it.danger ? 'var(--color-dashboard-danger)' : 'var(--color-dashboard-text-secondary)' }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = it.danger ? 'var(--color-dashboard-danger-bg)' : 'var(--color-dashboard-bg-hover)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                >
                  {it.icon && (
                    <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">{it.icon}</svg>
                  )}
                  {it.label}
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   IMAGE PLACEHOLDER
───────────────────────────────────────────────────────────── */
function ImgPlaceholder({ size = 'md' }) {
  const dim = { sm: 'w-5 h-5', md: 'w-7 h-7', lg: 'w-10 h-10' }[size];
  return (
    <div className="w-full h-full flex items-center justify-center" style={{ background: 'var(--color-dashboard-accent-light)' }}>
      <svg className={dim} fill="none" stroke="var(--color-dashboard-accent-border)" viewBox="0 0 24 24">{ICON.image}</svg>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   GRID CARD
───────────────────────────────────────────────────────────── */
function AnnouncementGridCard({ ann, onEdit, onDelete, onCycleStatus, onTogglePin, getPriorityMeta, getStatusMeta, formatDate }) {
  const [imgErr, setImgErr] = useState(false);
  const t = PRIORITY_TONE[ann.priority] || CATEGORY_VARS.teal;

  return (
    <div
      className="dashboard-card overflow-hidden flex flex-col group transition-all duration-200"
      style={{ borderTop: `3px solid ${t.fg}` }}
      onMouseEnter={(e) => { e.currentTarget.style.boxShadow = 'var(--shadow-dashboard-card-hover)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.boxShadow = 'var(--shadow-dashboard-card)'; e.currentTarget.style.transform = 'translateY(0)'; }}
    >
      {ann.imageUrl && (
        <div className="relative h-32 overflow-hidden shrink-0" style={{ background: 'var(--color-dashboard-bg-sunken)' }}>
          {!imgErr ? (
            <img
              src={ann.imageUrl}
              alt={ann.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={() => setImgErr(true)}
            />
          ) : (
            <ImgPlaceholder size="lg" />
          )}
        </div>
      )}

      <div className="flex flex-col flex-1 p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <PriorityBadge priority={ann.priority} getPriorityMeta={getPriorityMeta} />
            <StatusBadge status={ann.status} getStatusMeta={getStatusMeta} />
            <PinIcon pinned={ann.isPinned} />
          </div>
          <ActionsMenu announcement={ann} onEdit={onEdit} onDelete={onDelete} onCycleStatus={onCycleStatus} onTogglePin={onTogglePin} />
        </div>

        <h3 className="font-display font-bold text-sm leading-snug line-clamp-2 mb-2" style={{ color: 'var(--color-dashboard-text-primary)' }}>
          {ann.title}
        </h3>

        {ann.content && (
          <p className="text-xs line-clamp-3 flex-1 mb-3 leading-relaxed" style={{ color: 'var(--color-dashboard-text-faint)' }}>
            {stripHtml(ann.content)}
          </p>
        )}

        {ann.tags && ann.tags.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-1">
            {ann.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full"
                style={{ color: CATEGORY_VARS.teal.fg, background: CATEGORY_VARS.teal.bg, border: `1px solid ${CATEGORY_VARS.teal.border}`, letterSpacing: 'var(--letter-spacing-wide)' }}>
                {tag}
              </span>
            ))}
            {ann.tags.length > 3 && (
              <span className="text-xs" style={{ color: 'var(--color-dashboard-text-faint)' }}>+{ann.tags.length - 3} more</span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pt-3 mt-auto" style={{ borderTop: '1px solid var(--color-dashboard-border-soft)' }}>
          <span className="text-xs" style={{ color: 'var(--color-dashboard-text-faint)' }}>{formatDate(ann.publishedAt || ann.createdAt)}</span>
          {ann.expiresAt && (
            <span className="text-xs flex items-center gap-1" style={{ color: 'var(--color-dashboard-text-faint)' }}>
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.clock}</svg>
              Expires {formatDate(ann.expiresAt)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   TABLE ROW (desktop)
───────────────────────────────────────────────────────────── */
function AnnouncementTableRow({ ann, onEdit, onDelete, onCycleStatus, onTogglePin, getPriorityMeta, getStatusMeta, formatDate }) {
  const t = PRIORITY_TONE[ann.priority] || CATEGORY_VARS.teal;
  return (
    <tr
      className="transition-colors duration-150"
      style={{ borderBottom: '1px solid var(--color-dashboard-border)' }}
      onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
    >
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="w-1 h-10 rounded-full shrink-0" style={{ background: t.fg }} />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              <PinIcon pinned={ann.isPinned} />
              <p className="font-semibold text-sm truncate max-w-[260px]" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{ann.title}</p>
            </div>
            {ann.content && (
              <p className="text-xs truncate max-w-[260px]" style={{ color: 'var(--color-dashboard-text-faint)' }}>{stripHtml(ann.content)}</p>
            )}
          </div>
        </div>
      </td>
      <td className="px-5 py-3.5"><PriorityBadge priority={ann.priority} getPriorityMeta={getPriorityMeta} /></td>
      <td className="px-5 py-3.5"><StatusBadge status={ann.status} getStatusMeta={getStatusMeta} /></td>
      <td className="px-5 py-3.5 text-xs whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-muted)' }}>
        {ann.tags && ann.tags.length > 0 ? ann.tags.join(', ') : '—'}
      </td>
      <td className="px-5 py-3.5 text-xs whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-faint)' }}>
        {formatDate(ann.publishedAt || ann.createdAt)}
      </td>
      <td className="px-5 py-3.5 text-xs whitespace-nowrap"
        style={{ color: ann.expiresAt && new Date(ann.expiresAt) < new Date() ? 'var(--color-dashboard-danger)' : 'var(--color-dashboard-text-faint)' }}>
        {formatDate(ann.expiresAt)}
      </td>
      <td className="px-5 py-3.5">
        <ActionsMenu announcement={ann} onEdit={onEdit} onDelete={onDelete} onCycleStatus={onCycleStatus} onTogglePin={onTogglePin} />
      </td>
    </tr>
  );
}

/* ─────────────────────────────────────────────────────────────
   MOBILE CARD
───────────────────────────────────────────────────────────── */
function AnnouncementMobileRow({ ann, onEdit, onDelete, onCycleStatus, onTogglePin, getPriorityMeta, getStatusMeta, formatDate }) {
  const t = PRIORITY_TONE[ann.priority] || CATEGORY_VARS.teal;
  return (
    <div
      className="p-4 transition-colors duration-150"
      style={{ borderBottom: '1px solid var(--color-dashboard-border)', borderLeft: `3px solid ${t.fg}` }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
            <PinIcon pinned={ann.isPinned} />
            <PriorityBadge priority={ann.priority} getPriorityMeta={getPriorityMeta} />
            <StatusBadge status={ann.status} getStatusMeta={getStatusMeta} />
          </div>
          <p className="font-semibold text-sm leading-snug line-clamp-2" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{ann.title}</p>
          {ann.tags && ann.tags.length > 0 && (
            <p className="text-xs mt-1" style={{ color: 'var(--color-dashboard-text-faint)' }}>{ann.tags.join(', ')}</p>
          )}
        </div>
        <ActionsMenu announcement={ann} onEdit={onEdit} onDelete={onDelete} onCycleStatus={onCycleStatus} onTogglePin={onTogglePin} />
      </div>
      <p className="text-xs mt-2" style={{ color: 'var(--color-dashboard-text-faint)' }}>{formatDate(ann.publishedAt || ann.createdAt)}</p>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   FORM DRAWER
───────────────────────────────────────────────────────────── */
function blankForm() {
  return {
    title: '',
    content: '',
    excerpt: '',
    status: ANNOUNCEMENT_STATUS.DRAFT,
    priority: ANNOUNCEMENT_PRIORITY.MEDIUM,
    isPinned: false,
    tags: '',
    publishedAt: '',
    expiresAt: '',
    imageUrl: '',
  };
}

function Field({ label, children, span }) {
  return (
    <label className={`flex flex-col gap-1.5 ${span ? 'sm:col-span-2' : ''}`}>
      <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{label}</span>
      {children}
    </label>
  );
}

function FormSection({ title, subtitle, children }) {
  return (
    <div className="py-6" style={{ borderBottom: '1px solid var(--color-dashboard-border-soft)' }}>
      <h4 className="font-display font-bold text-sm mb-1" style={{ color: 'var(--color-dashboard-text-primary)' }}>{title}</h4>
      {subtitle && <p className="text-xs mb-4" style={{ color: 'var(--color-dashboard-text-faint)' }}>{subtitle}</p>}
      {!subtitle && <div className="mb-4" />}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>
    </div>
  );
}

const inputBase = 'w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150';

function useInputHandlers() {
  return {
    onFocus: (e) => { e.currentTarget.style.borderColor = 'var(--color-dashboard-accent)'; e.currentTarget.style.background = 'var(--color-dashboard-bg)'; },
    onBlur:  (e) => { e.currentTarget.style.borderColor = 'var(--color-dashboard-border)'; e.currentTarget.style.background = 'var(--color-dashboard-bg-sunken)'; },
  };
}

function DashInput({ value, onChange, placeholder, type = 'text', required, autoFocus }) {
  const fh = useInputHandlers();
  return (
    <input
      type={type} value={value} onChange={onChange} placeholder={placeholder}
      required={required} autoFocus={autoFocus}
      className={inputBase}
      style={{ border: '1.5px solid var(--color-dashboard-border)', background: 'var(--color-dashboard-bg-sunken)', color: 'var(--color-dashboard-text-secondary)' }}
      {...fh}
    />
  );
}

function DashTextarea({ value, onChange, placeholder, rows = 3 }) {
  const fh = useInputHandlers();
  return (
    <textarea
      rows={rows} value={value} onChange={onChange} placeholder={placeholder}
      className={inputBase}
      style={{ border: '1.5px solid var(--color-dashboard-border)', background: 'var(--color-dashboard-bg-sunken)', color: 'var(--color-dashboard-text-secondary)', resize: 'vertical' }}
      {...fh}
    />
  );
}

function DashSelect({ value, onChange, children }) {
  const fh = useInputHandlers();
  return (
    <select
      value={value} onChange={onChange}
      className="px-3.5 py-2.5 text-sm rounded-xl outline-none transition-colors duration-150"
      style={{ border: '1.5px solid var(--color-dashboard-border)', background: 'var(--color-dashboard-bg-sunken)', color: 'var(--color-dashboard-text-secondary)' }}
      {...fh}
    >
      {children}
    </select>
  );
}

function ToggleSwitch({ value, onChange, label, description }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer">
      <button
        type="button"
        onClick={() => onChange(!value)}
        className="relative w-11 h-6 rounded-full transition-colors duration-200 shrink-0"
        style={{ background: value ? 'var(--color-dashboard-accent)' : 'var(--color-dashboard-border)' }}
      >
        <span className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200"
          style={{ transform: value ? 'translateX(20px)' : 'translateX(0)' }} />
      </button>
      <div>
        <p className="text-sm font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{label}</p>
        {description && <p className="text-xs" style={{ color: 'var(--color-dashboard-text-faint)' }}>{description}</p>}
      </div>
    </label>
  );
}

function AnnouncementFormDrawer({ open, onClose, announcement, onSaved }) {
  const { createAnnouncement, updateAnnouncement } = useAnnouncements();
  const [form, setForm] = useState(blankForm());
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);
  const isEditing = Boolean(announcement);

  useEffect(() => {
    if (announcement) {
      setForm({
        title: announcement.title || '',
        content: announcement.content || '',
        excerpt: announcement.excerpt || '',
        status: announcement.status || ANNOUNCEMENT_STATUS.DRAFT,
        priority: announcement.priority || ANNOUNCEMENT_PRIORITY.MEDIUM,
        isPinned: announcement.isPinned ?? false,
        tags: Array.isArray(announcement.tags) ? announcement.tags.join(', ') : '',
        publishedAt: announcement.publishedAt ? announcement.publishedAt.slice(0, 10) : '',
        expiresAt: announcement.expiresAt ? announcement.expiresAt.slice(0, 10) : '',
        imageUrl: announcement.imageUrl || '',
      });
      setImagePreview(announcement.imageUrl || null);
    } else {
      setForm(blankForm());
      setImagePreview(null);
    }
    setImageFile(null);
    setFormError(null);
  }, [announcement, open]);

  if (!open) return null;

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));
  const setContent = (html) => setForm(f => ({ ...f, content: html }));

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    if (!form.title.trim()) { setFormError('Title is required.'); return; }
    if (isRichTextEmpty(form.content)) { setFormError('Content is required.'); return; }
    if (stripHtml(form.content).length < 10) { setFormError('Content must be at least 10 characters.'); return; }

    setSubmitting(true);

    let payload;
    if (imageFile) {
      payload = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (key === 'tags') {
          payload.append(key, value);
        } else if (value !== undefined && value !== null && value !== '') {
          payload.append(key, value);
        }
      });
      payload.append('image', imageFile);
    } else {
      payload = {
        title: form.title,
        content: form.content,
        excerpt: form.excerpt || undefined,
        status: form.status,
        priority: form.priority,
        isPinned: form.isPinned,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        publishedAt: form.publishedAt ? new Date(form.publishedAt).toISOString() : undefined,
        expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : undefined,
        imageUrl: form.imageUrl || undefined,
      };
    }

    const result = isEditing
      ? await updateAnnouncement(announcement.id, payload)
      : await createAnnouncement(payload);
    setSubmitting(false);

    if (result.success) {
      onSaved?.(result.data);
      onClose();
    } else {
      setFormError(result.error);
    }
  };

  const t = PRIORITY_TONE[form.priority] || CATEGORY_VARS.teal;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div
        className="fixed top-0 right-0 z-50 h-full w-full sm:max-w-2xl flex flex-col"
        style={{ background: 'var(--color-dashboard-bg)', boxShadow: 'var(--shadow-dashboard-card-hover)' }}
      >
        <div
          className="flex items-center justify-between px-5 sm:px-6 py-5 shrink-0"
          style={{ borderBottom: `3px solid ${t.fg}` }}
        >
          <div>
            <h3 className="font-display font-extrabold text-lg" style={{ color: 'var(--color-dashboard-text-primary)' }}>
              {isEditing ? 'Edit Announcement' : 'New Announcement'}
            </h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--color-dashboard-text-faint)' }}>
              {isEditing ? announcement.title : 'Broadcast a message to your audience'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-lg transition-colors shrink-0"
            style={{ color: 'var(--color-dashboard-text-faint)' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; e.currentTarget.style.color = 'var(--color-dashboard-text-secondary)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--color-dashboard-text-faint)'; }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.x}</svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 sm:px-6">

          <div className="py-6" style={{ borderBottom: '1px solid var(--color-dashboard-border-soft)' }}>
            <h4 className="font-display font-bold text-sm mb-4" style={{ color: 'var(--color-dashboard-text-primary)' }}>Featured Image</h4>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="relative cursor-pointer rounded-xl overflow-hidden transition-all duration-200 hover:opacity-90"
              style={{
                height: imagePreview ? '160px' : '100px',
                border: '2px dashed var(--color-dashboard-border)',
                background: imagePreview ? 'transparent' : 'var(--color-dashboard-bg-sunken)',
              }}
            >
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center justify-center h-full gap-2">
                  <svg className="w-7 h-7" fill="none" stroke="var(--color-dashboard-border)" viewBox="0 0 24 24">{ICON.upload}</svg>
                  <p className="text-xs font-medium" style={{ color: 'var(--color-dashboard-text-faint)' }}>Click to upload image</p>
                </div>
              )}
              {imagePreview && (
                <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                  style={{ background: 'rgba(0,0,0,0.4)' }}>
                  <span className="text-white text-xs font-semibold">Change image</span>
                </div>
              )}
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
            {!imageFile && (
              <div className="mt-3">
                <Field label="Or paste image URL">
                  <DashInput value={form.imageUrl} onChange={set('imageUrl')} placeholder="https://…" />
                </Field>
              </div>
            )}
          </div>

          <FormSection title="Content" subtitle="What you want to say">
            <Field label="Title *" span>
              <DashInput value={form.title} onChange={set('title')} required placeholder="e.g. Office Closed on 25 December" />
            </Field>
            <div className="sm:col-span-2 flex flex-col gap-1.5">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>
                Message <span className="text-dashboard-danger">*</span>
              </span>
              <RichTextEditor
                value={form.content}
                onChange={setContent}
                placeholder="Write the full announcement here… (min 10 characters)"
                showPreview={false}
              />
            </div>
            <Field label="Excerpt (optional)" span>
              <DashTextarea rows={2} value={form.excerpt} onChange={set('excerpt')} placeholder="Short summary…" />
            </Field>
            <Field label="Tags (comma separated)" span>
              <DashInput value={form.tags} onChange={set('tags')} placeholder="general, important, holiday" />
            </Field>
          </FormSection>

          <FormSection title="Priority & Status" subtitle="Controls visibility and urgency level">
            <Field label="Priority">
              <DashSelect value={form.priority} onChange={set('priority')}>
                <option value={ANNOUNCEMENT_PRIORITY.LOW}>Low</option>
                <option value={ANNOUNCEMENT_PRIORITY.MEDIUM}>Medium</option>
                <option value={ANNOUNCEMENT_PRIORITY.HIGH}>High</option>
                <option value={ANNOUNCEMENT_PRIORITY.URGENT}>Urgent</option>
              </DashSelect>
            </Field>
            <Field label="Status">
              <DashSelect value={form.status} onChange={set('status')}>
                <option value={ANNOUNCEMENT_STATUS.DRAFT}>Draft</option>
                <option value={ANNOUNCEMENT_STATUS.PUBLISHED}>Published</option>
                <option value={ANNOUNCEMENT_STATUS.ARCHIVED}>Archived</option>
              </DashSelect>
            </Field>
            <div className="sm:col-span-2 flex flex-col gap-4 pt-1">
              <ToggleSwitch
                value={form.isPinned}
                onChange={(v) => setForm(f => ({ ...f, isPinned: v }))}
                label="Pin to top"
                description="Pinned announcements always appear first"
              />
            </div>
          </FormSection>

          <FormSection title="Scheduling" subtitle="Control when this announcement goes live and expires">
            <Field label="Publish date">
              <DashInput type="date" value={form.publishedAt} onChange={set('publishedAt')} />
            </Field>
            <Field label="Expiry date">
              <DashInput type="date" value={form.expiresAt} onChange={set('expiresAt')} />
            </Field>
          </FormSection>

          {formError && (
            <div className="mb-4 px-4 py-3 rounded-xl text-sm font-medium" style={{ background: 'var(--color-dashboard-danger-bg)', color: 'var(--color-dashboard-danger)', border: '1px solid var(--color-dashboard-danger-border)' }}>
              {formError}
            </div>
          )}
          <div className="h-4" />
        </form>

        <div
          className="flex items-center justify-end gap-3 px-5 sm:px-6 py-4 shrink-0"
          style={{ borderTop: '1px solid var(--color-dashboard-border)' }}
        >
          <button
            type="button" onClick={onClose}
            className="px-4 py-2.5 rounded-full text-sm font-semibold transition-colors"
            style={{ color: 'var(--color-dashboard-text-muted)' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
          >
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={submitting}
            className="ets-btn-primary disabled:opacity-60 disabled:cursor-not-allowed"
            style={{ height: '42px' }}>
            {submitting ? 'Saving…' : isEditing ? 'Save Changes' : 'Create Announcement'}
          </button>
        </div>
      </div>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────
   DELETE MODAL
───────────────────────────────────────────────────────────── */
function DeleteModal({ announcement, onClose, onConfirm, deleting }) {
  if (!announcement) return null;
  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="rounded-2xl w-full max-w-sm p-6" style={{ background: 'var(--color-dashboard-bg)', boxShadow: 'var(--shadow-dashboard-card-hover)' }}>
          <div className="w-11 h-11 rounded-full flex items-center justify-center mb-4" style={{ background: 'var(--color-dashboard-danger-bg)' }}>
            <svg className="w-5 h-5" fill="none" stroke="var(--color-dashboard-danger)" viewBox="0 0 24 24">{ICON.trash}</svg>
          </div>
          <h3 className="font-display font-extrabold text-lg mb-1" style={{ color: 'var(--color-dashboard-text-primary)' }}>Delete announcement?</h3>
          <p className="text-sm mb-6 leading-relaxed" style={{ color: 'var(--color-dashboard-text-muted)' }}>
            "<span className="font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{announcement.title}</span>" will be permanently removed.
          </p>
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-full text-sm font-semibold transition-colors"
              style={{ color: 'var(--color-dashboard-text-muted)' }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
            >
              Keep it
            </button>
            <button onClick={onConfirm} disabled={deleting}
              className="px-5 py-2.5 rounded-full text-sm font-semibold text-white transition-colors disabled:opacity-60"
              style={{ background: 'var(--color-dashboard-danger)' }}>
              {deleting ? 'Deleting…' : 'Yes, delete'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────
   PAGINATION
───────────────────────────────────────────────────────────── */
function Pagination({ currentPage, totalPages, onPage }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
    if (totalPages <= 7) return i + 1;
    if (currentPage <= 4) return i + 1;
    if (currentPage >= totalPages - 3) return totalPages - 6 + i;
    return currentPage - 3 + i;
  });
  return (
    <div className="flex items-center gap-1">
      <button
        disabled={currentPage === 1} onClick={() => onPage(currentPage - 1)}
        className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors disabled:opacity-30"
        style={{ color: 'var(--color-dashboard-text-muted)' }}
        onMouseEnter={(e) => { if (currentPage !== 1) e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.chevLeft}</svg>
      </button>
      {pages.map(p => (
        <button key={p} onClick={() => onPage(p)}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-sm font-semibold transition-colors"
          style={p === currentPage
            ? { background: 'var(--color-dashboard-accent)', color: 'var(--color-dashboard-text-inverse)' }
            : { color: 'var(--color-dashboard-text-muted)' }}
          onMouseEnter={(e) => { if (p !== currentPage) e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; }}
          onMouseLeave={(e) => { if (p !== currentPage) e.currentTarget.style.background = 'transparent'; }}
        >
          {p}
        </button>
      ))}
      <button
        disabled={currentPage === totalPages} onClick={() => onPage(currentPage + 1)}
        className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors disabled:opacity-30"
        style={{ color: 'var(--color-dashboard-text-muted)' }}
        onMouseEnter={(e) => { if (currentPage !== totalPages) e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.chevRight}</svg>
      </button>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   VIEW TOGGLE
───────────────────────────────────────────────────────────── */
function ViewToggle({ view, setView }) {
  return (
    <div
      className="flex items-center rounded-xl overflow-hidden shrink-0"
      style={{ border: '1.5px solid var(--color-dashboard-border)', background: 'var(--color-dashboard-bg)' }}
    >
      {[
        { key: 'grid', icon: ICON.grid, title: 'Grid view' },
        { key: 'table', icon: ICON.list, title: 'Table view' },
      ].map(({ key, icon, title }) => (
        <button
          key={key}
          onClick={() => setView(key)}
          title={title}
          className="w-9 h-9 flex items-center justify-center transition-all duration-150"
          style={{
            background: view === key ? 'var(--color-dashboard-accent)' : 'transparent',
            color: view === key ? 'var(--color-dashboard-text-inverse)' : 'var(--color-dashboard-text-faint)',
          }}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">{icon}</svg>
        </button>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────────────────────── */
export default function AnnouncementsPage() {
  const {
    announcements, loading, error, total, totalPages, currentPage,
    fetchAnnouncements, updateAnnouncement, deleteAnnouncement,
    getPriorityMeta, getStatusMeta, formatDate,
    setCurrentPage,
  } = useAnnouncements();

  const [view, setView]                     = useState('grid');
  const [search, setSearch]                 = useState('');
  const [statusFilter, setStatusFilter]     = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortValue, setSortValue]           = useState('createdAt:DESC');

  const [drawerOpen, setDrawerOpen]     = useState(false);
  const [drawerAnn, setDrawerAnn]       = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting]         = useState(false);
  const [toast, setToast]               = useState(null);

  const [sortBy, sortOrder] = sortValue.split(':');

  useEffect(() => {
    fetchAnnouncements({
      page: currentPage,
      search: search || undefined,
      status: statusFilter || undefined,
      priority: priorityFilter || undefined,
      sortBy,
      sortOrder,
    });
  }, [currentPage, search, statusFilter, priorityFilter, sortBy, sortOrder]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const stats = useMemo(() => {
    const published = announcements.filter(a => a.status === ANNOUNCEMENT_STATUS.PUBLISHED).length;
    const drafts    = announcements.filter(a => a.status === ANNOUNCEMENT_STATUS.DRAFT).length;
    const pinned    = announcements.filter(a => a.isPinned).length;
    const urgent    = announcements.filter(a => a.priority === ANNOUNCEMENT_PRIORITY.URGENT || a.priority === ANNOUNCEMENT_PRIORITY.HIGH).length;
    return { published, drafts, pinned, urgent };
  }, [announcements]);

  const activeFilterCount = [search, statusFilter, priorityFilter].filter(Boolean).length;

  const clearAllFilters = () => { setSearch(''); setStatusFilter(''); setPriorityFilter(''); };

  const handleCycleStatus = async (ann, next) => {
    const result = await updateAnnouncement(ann.id, { status: next });
    setToast(result.success
      ? { type: 'success', message: `"${ann.title}" status updated.` }
      : { type: 'error', message: result.error });
  };

  const handleTogglePin = async (ann) => {
    const result = await updateAnnouncement(ann.id, { isPinned: !ann.isPinned });
    setToast(result.success
      ? { type: 'success', message: `"${ann.title}" ${result.data.isPinned ? 'pinned' : 'unpinned'}.` }
      : { type: 'error', message: result.error });
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const result = await deleteAnnouncement(deleteTarget.id);
    setDeleting(false);
    if (result.success) {
      setToast({ type: 'success', message: `"${deleteTarget.title}" deleted.` });
      setDeleteTarget(null);
    } else {
      setToast({ type: 'error', message: result.error });
    }
  };

  const openCreate = () => { setDrawerAnn(null); setDrawerOpen(true); };
  const openEdit   = (a) => { setDrawerAnn(a);   setDrawerOpen(true); };

  const sharedProps = { onEdit: openEdit, onDelete: setDeleteTarget, onCycleStatus: handleCycleStatus, onTogglePin: handleTogglePin, getPriorityMeta, getStatusMeta, formatDate };

  const handlePageChange = (p) => { setCurrentPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  return (
    <div className="dashboard-container" style={{ background: 'var(--color-dashboard-bg-canvas)' }}>

      {/* ── Header ── */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <p className="text-[11px] font-bold uppercase mb-1.5 inline-flex items-center gap-2"
            style={{ color: 'var(--color-dashboard-accent-strong)', letterSpacing: 'var(--letter-spacing-widest)' }}>
            <svg className="w-3 h-3" fill="none" stroke="var(--color-dashboard-accent-strong)" viewBox="0 0 24 24">{ICON.sparkle}</svg>
            Content
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl leading-tight" style={{ color: 'var(--color-dashboard-text-primary)' }}>
            Announcements
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-dashboard-text-muted)' }}>
            Broadcast messages to staff, clients, and the public
          </p>
        </div>
        <button onClick={openCreate} className="ets-btn-primary" style={{ height: '42px', fontSize: '0.8125rem' }}>
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.plus}</svg>
          New Announcement
        </button>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total" value={total} icon={ICON.announcement} category="violet" loading={loading} />
        <StatCard
          label="Live" value={stats.published}
          icon={ICON.globe} category="teal" loading={loading}
          sub="Currently published" subTone="success"
        />
        <StatCard
          label="Pinned" value={stats.pinned}
          icon={ICON.pin} category="sky" loading={loading}
          sub="Always shown first"
        />
        <StatCard
          label="High / Urgent" value={stats.urgent}
          icon={ICON.alert} category="amber" loading={loading}
          sub={stats.urgent > 0 ? 'Needs attention' : 'All clear'}
          subTone={stats.urgent > 0 ? 'warning' : 'success'}
        />
      </div>

      {/* ── Filters ── */}
      <div className="dashboard-card p-4 sm:p-5 mb-5">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1 min-w-0">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
              fill="none" stroke="var(--color-dashboard-text-faint)" viewBox="0 0 24 24">{ICON.search}</svg>
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              placeholder="Search announcements…"
              className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl outline-none transition-colors duration-150"
              style={{ border: '1.5px solid var(--color-dashboard-border)', background: 'var(--color-dashboard-bg-sunken)', color: 'var(--color-dashboard-text-secondary)' }}
              onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--color-dashboard-accent)'; e.currentTarget.style.background = 'var(--color-dashboard-bg)'; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--color-dashboard-border)'; e.currentTarget.style.background = 'var(--color-dashboard-bg-sunken)'; }}
            />
            {search && (
              <button onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center rounded-full"
                style={{ color: 'var(--color-dashboard-text-faint)' }}>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.x}</svg>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <DashSelect value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}>
              <option value="">All statuses</option>
              <option value={ANNOUNCEMENT_STATUS.DRAFT}>Draft</option>
              <option value={ANNOUNCEMENT_STATUS.PUBLISHED}>Published</option>
              <option value={ANNOUNCEMENT_STATUS.ARCHIVED}>Archived</option>
            </DashSelect>

            <DashSelect value={priorityFilter} onChange={(e) => { setPriorityFilter(e.target.value); setCurrentPage(1); }}>
              <option value="">All priorities</option>
              <option value={ANNOUNCEMENT_PRIORITY.LOW}>Low</option>
              <option value={ANNOUNCEMENT_PRIORITY.MEDIUM}>Medium</option>
              <option value={ANNOUNCEMENT_PRIORITY.HIGH}>High</option>
              <option value={ANNOUNCEMENT_PRIORITY.URGENT}>Urgent</option>
            </DashSelect>

            <DashSelect value={sortValue} onChange={(e) => setSortValue(e.target.value)}>
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </DashSelect>

            <ViewToggle view={view} setView={setView} />

            {activeFilterCount > 0 && (
              <button
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1 text-xs font-bold px-3 py-2.5 rounded-xl transition-colors duration-150 shrink-0"
                style={{ color: 'var(--color-dashboard-danger)' }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-danger-bg)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.x}</svg>
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Error ── */}
      {error && (
        <div className="mb-5 px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2"
          style={{ background: 'var(--color-dashboard-danger-bg)', color: 'var(--color-dashboard-danger)', border: '1px solid var(--color-dashboard-danger-border)' }}>
          {error}
        </div>
      )}

      {/* ── Content panel ── */}
      <div className="dashboard-card overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-14 rounded-lg animate-pulse" style={{ background: 'var(--color-dashboard-bg-sunken)' }} />
            ))}
          </div>
        ) : announcements.length === 0 ? (
          <div className="py-20 text-center">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: 'var(--color-dashboard-violet-bg)', border: '1px solid var(--color-dashboard-violet-border)' }}>
              <svg className="w-7 h-7" fill="none" stroke="var(--color-dashboard-violet)" viewBox="0 0 24 24">{ICON.announcement}</svg>
            </div>
            <p className="font-display font-bold text-base mb-1" style={{ color: 'var(--color-dashboard-text-primary)' }}>No announcements found</p>
            <p className="text-sm max-w-xs mx-auto" style={{ color: 'var(--color-dashboard-text-muted)' }}>
              {activeFilterCount > 0 ? 'Try adjusting your filters to see more results.' : 'Create your first announcement to get the word out.'}
            </p>
            {activeFilterCount > 0 ? (
              <button onClick={clearAllFilters} className="mt-5 text-sm font-bold px-4 py-2 rounded-full"
                style={{ color: 'var(--color-dashboard-accent-strong)', background: 'var(--color-dashboard-accent-light)' }}>
                Clear all filters
              </button>
            ) : (
              <button onClick={openCreate} className="ets-btn-primary mt-5 mx-auto" style={{ height: '38px', fontSize: '0.8125rem' }}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.plus}</svg>
                New Announcement
              </button>
            )}
          </div>
        ) : (
          <>
            {view === 'grid' && (
              <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {announcements.map(a => <AnnouncementGridCard key={a.id} ann={a} {...sharedProps} />)}
              </div>
            )}

            {view === 'table' && (
              <>
                <div className="sm:hidden">
                  {announcements.map(a => <AnnouncementMobileRow key={a.id} ann={a} {...sharedProps} />)}
                </div>
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr style={{ background: 'var(--color-dashboard-bg-sunken)' }}>
                        {['Announcement', 'Priority', 'Status', 'Tags', 'Created', 'Expires', ''].map(h => (
                          <th
                            key={h}
                            className="text-left text-[11px] font-bold uppercase px-5 py-3.5 whitespace-nowrap"
                            style={{ color: 'var(--color-dashboard-text-faint)', letterSpacing: 'var(--letter-spacing-wider)', borderBottom: '1px solid var(--color-dashboard-border)' }}
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {announcements.map(a => <AnnouncementTableRow key={a.id} ann={a} {...sharedProps} />)}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            <div
              className="px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3"
              style={{ borderTop: '1px solid var(--color-dashboard-border-soft)', background: 'var(--color-dashboard-bg-sunken)' }}
            >
              <p className="text-xs order-2 sm:order-1" style={{ color: 'var(--color-dashboard-text-faint)' }}>
                Showing{' '}
                <span className="font-bold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{announcements.length}</span>
                {' '}of {total} announcement{total !== 1 ? 's' : ''}
              </p>
              <div className="order-1 sm:order-2">
                <Pagination currentPage={currentPage} totalPages={totalPages} onPage={handlePageChange} />
              </div>
            </div>
          </>
        )}
      </div>

      <AnnouncementFormDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        announcement={drawerAnn}
        onSaved={(saved) => setToast({ type: 'success', message: `"${saved.title}" saved.` })}
      />

      <DeleteModal
        announcement={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        deleting={deleting}
      />

      {toast && (
        <div
          className="fixed bottom-6 right-6 z-[60] px-4 py-3.5 rounded-xl text-sm font-semibold flex items-center gap-2.5"
          style={{
            color: 'var(--color-dashboard-text-inverse)',
            background: toast.type === 'error' ? 'var(--color-dashboard-danger)' : 'var(--color-dashboard-accent-strong)',
            boxShadow: 'var(--shadow-dashboard-card-hover)',
          }}
        >
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {toast.type === 'error' ? ICON.x : ICON.check}
          </svg>
          {toast.message}
        </div>
      )}

      <style>{`
        .scrollbar-none::-webkit-scrollbar { display: none; }
        .scrollbar-none { scrollbar-width: none; }
      `}</style>
    </div>
  );
}