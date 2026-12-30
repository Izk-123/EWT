import { useEffect, useMemo, useState, useRef } from 'react';
import { useArticles } from '../../context/ArticleContext';
import RichTextEditor from '../../components/common/RichTextEditor';

/* ─────────────────────────────────────────────────────────────
   TOKENS — mirrors InvoicesPage TONE_VARS / CATEGORY_VARS
───────────────────────────────────────────────────────────── */
const CATEGORY_VARS = {
  teal:   { fg: 'var(--color-dashboard-accent-strong)', bg: 'var(--color-dashboard-accent-light)',  border: 'var(--color-dashboard-accent-border)' },
  violet: { fg: 'var(--color-dashboard-violet)',        bg: 'var(--color-dashboard-violet-bg)',     border: 'var(--color-dashboard-violet-border)' },
  sky:    { fg: 'var(--color-dashboard-sky)',           bg: 'var(--color-dashboard-sky-bg)',        border: 'var(--color-dashboard-sky-border)' },
  amber:  { fg: 'var(--color-dashboard-amber)',         bg: 'var(--color-dashboard-amber-bg)',      border: 'var(--color-dashboard-amber-border)' },
  danger: { fg: 'var(--color-dashboard-danger)',        bg: 'var(--color-dashboard-danger-bg)',     border: 'var(--color-dashboard-danger-border)' },
};

const SORT_OPTIONS = [
  { value: 'createdAt:DESC', label: 'Newest first' },
  { value: 'createdAt:ASC',  label: 'Oldest first' },
  { value: 'title:ASC',      label: 'Title A–Z' },
  { value: 'title:DESC',     label: 'Title Z–A' },
  { value: 'viewCount:DESC', label: 'Most viewed' },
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
  eye:      <><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></>,
  article:  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />,
  globe:    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />,
  draft:    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />,
  image:    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14M14 8h.01M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2z" />,
  chevLeft: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />,
  chevRight:<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />,
  grid:     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />,
  list:     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" />,
  upload:   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14M14 8h.01M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2z" />,
};

const AVATAR_PALETTE = ['teal', 'violet', 'sky', 'amber'];
function avatarVarsFor(name) {
  const code = (name || '').split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return CATEGORY_VARS[AVATAR_PALETTE[code % AVATAR_PALETTE.length]];
}

/* ─────────────────────────────────────────────────────────────
   STATUS BADGE
───────────────────────────────────────────────────────────── */
function StatusBadge({ isPublished }) {
  const t = isPublished
    ? { fg: 'var(--color-dashboard-success)', bg: 'var(--color-dashboard-success-bg)', border: 'var(--color-dashboard-success-border)', label: 'Published' }
    : { fg: 'var(--color-dashboard-text-muted)', bg: 'var(--color-dashboard-bg-sunken)', border: 'var(--color-dashboard-border)', label: 'Draft' };

  return (
    <span
      className="inline-flex items-center gap-1 font-bold uppercase rounded-full whitespace-nowrap text-[10px] px-2 py-0.5"
      style={{ color: t.fg, background: t.bg, border: `1px solid ${t.border}`, letterSpacing: 'var(--letter-spacing-wide)' }}
    >
      <span className="inline-block w-1.5 h-1.5 rounded-full shrink-0" style={{ background: t.fg }} />
      {t.label}
    </span>
  );
}

/* ─────────────────────────────────────────────────────────────
   CATEGORY CHIP
───────────────────────────────────────────────────────────── */
function CategoryChip({ label }) {
  const t = CATEGORY_VARS.teal;
  return (
    <span
      className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full"
      style={{ color: t.fg, background: t.bg, border: `1px solid ${t.border}`, letterSpacing: 'var(--letter-spacing-wide)' }}
    >
      {label}
    </span>
  );
}

/* ─────────────────────────────────────────────────────────────
   AVATAR
───────────────────────────────────────────────────────────── */
function Avatar({ name, size = 'sm' }) {
  const initials = name
    ? name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'AU';
  const av = avatarVarsFor(name);
  const dim = size === 'lg' ? 'w-9 h-9 text-xs' : 'w-6 h-6 text-[10px]';
  return (
    <div
      className={`${dim} rounded-full flex items-center justify-center font-bold shrink-0`}
      style={{ background: av.bg, color: av.fg, border: `1px solid ${av.border}` }}
    >
      {initials}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   STAT CARD  (matches InvoicesPage StatCard structure)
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
function ActionsMenu({ article, onEdit, onDelete, onTogglePublish }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const items = [
    { label: 'Edit article', icon: ICON.pencil, onClick: () => onEdit(article) },
    { label: article.isPublished ? 'Unpublish' : 'Publish', icon: ICON.globe, onClick: () => onTogglePublish(article) },
    { label: 'Delete', icon: ICON.trash, danger: true, divider: true, onClick: () => onDelete(article) },
  ];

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
function ArticleGridCard({ article, onEdit, onDelete, onTogglePublish, getArticleImage, getAuthorName, formatDate }) {
  const [imgErr, setImgErr] = useState(false);

  return (
    <div
      className="dashboard-card overflow-hidden flex flex-col group transition-all duration-200"
      style={{ '--hover-shadow': 'var(--shadow-dashboard-card-hover)' }}
      onMouseEnter={(e) => { e.currentTarget.style.boxShadow = 'var(--shadow-dashboard-card-hover)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.boxShadow = 'var(--shadow-dashboard-card)'; e.currentTarget.style.transform = 'translateY(0)'; }}
    >
      {/* Thumbnail */}
      <div className="relative h-44 overflow-hidden shrink-0" style={{ background: 'var(--color-dashboard-bg-sunken)' }}>
        {!imgErr ? (
          <img
            src={getArticleImage(article)}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={() => setImgErr(true)}
          />
        ) : (
          <ImgPlaceholder size="lg" />
        )}
        <div className="absolute top-3 left-3">
          <StatusBadge isPublished={article.isPublished} />
        </div>
        <div className="absolute top-2 right-2">
          <ActionsMenu article={article} onEdit={onEdit} onDelete={onDelete} onTogglePublish={onTogglePublish} />
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 p-4">
        {article.category && (
          <div className="mb-2">
            <CategoryChip label={article.category} />
          </div>
        )}
        <h3
          className="font-display font-bold text-sm leading-snug line-clamp-2 mb-2 flex-1"
          style={{ color: 'var(--color-dashboard-text-primary)' }}
        >
          {article.title}
        </h3>
        {article.excerpt && (
          <p className="text-xs line-clamp-2 mb-3 leading-relaxed" style={{ color: 'var(--color-dashboard-text-faint)' }}>
            {article.excerpt}
          </p>
        )}

        <div className="flex items-center justify-between pt-3 mt-auto" style={{ borderTop: '1px solid var(--color-dashboard-border-soft)' }}>
          <div className="flex items-center gap-2 min-w-0">
            <Avatar name={getAuthorName(article)} />
            <span className="text-xs truncate" style={{ color: 'var(--color-dashboard-text-muted)' }}>
              {getAuthorName(article)}
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--color-dashboard-text-faint)' }}>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.eye}</svg>
              {(article.viewCount || 0).toLocaleString()}
            </span>
            <span className="text-xs" style={{ color: 'var(--color-dashboard-text-faint)' }}>
              {formatDate(article.publishedAt || article.createdAt)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   TABLE ROW (desktop)
───────────────────────────────────────────────────────────── */
function ArticleTableRow({ article, onEdit, onDelete, onTogglePublish, getArticleImage, getAuthorName, formatDate }) {
  const [imgErr, setImgErr] = useState(false);

  return (
    <tr
      className="transition-colors duration-150"
      style={{ borderBottom: '1px solid var(--color-dashboard-border)' }}
      onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
    >
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0" style={{ background: 'var(--color-dashboard-bg-sunken)' }}>
            {!imgErr ? (
              <img src={getArticleImage(article)} alt="" className="w-full h-full object-cover"
                onError={() => setImgErr(true)} />
            ) : (
              <ImgPlaceholder size="sm" />
            )}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate max-w-[260px]" style={{ color: 'var(--color-dashboard-text-secondary)' }}>
              {article.title}
            </p>
            {article.slug && (
              <p className="text-xs font-mono truncate max-w-[260px]" style={{ color: 'var(--color-dashboard-text-faint)' }}>
                /{article.slug}
              </p>
            )}
          </div>
        </div>
      </td>
      <td className="px-5 py-3.5">
        {article.category
          ? <CategoryChip label={article.category} />
          : <span style={{ color: 'var(--color-dashboard-border)' }}>—</span>}
      </td>
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-2">
          <Avatar name={getAuthorName(article)} />
          <span className="text-sm whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-secondary)' }}>
            {getAuthorName(article)}
          </span>
        </div>
      </td>
      <td className="px-5 py-3.5">
        <StatusBadge isPublished={article.isPublished} />
      </td>
      <td className="px-5 py-3.5 whitespace-nowrap">
        <div className="flex items-center gap-1 text-sm" style={{ color: 'var(--color-dashboard-text-muted)' }}>
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.eye}</svg>
          {(article.viewCount || 0).toLocaleString()}
        </div>
      </td>
      <td className="px-5 py-3.5 text-xs whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-muted)' }}>
        {formatDate(article.publishedAt || article.createdAt)}
      </td>
      <td className="px-5 py-3.5">
        <ActionsMenu article={article} onEdit={onEdit} onDelete={onDelete} onTogglePublish={onTogglePublish} />
      </td>
    </tr>
  );
}

/* ─────────────────────────────────────────────────────────────
   MOBILE CARD
───────────────────────────────────────────────────────────── */
function ArticleMobileCard({ article, onEdit, onDelete, onTogglePublish, getArticleImage, getAuthorName, formatDate }) {
  const [imgErr, setImgErr] = useState(false);

  return (
    <div
      className="p-4 flex gap-3 transition-colors duration-150"
      style={{ borderBottom: '1px solid var(--color-dashboard-border)' }}
    >
      <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0" style={{ background: 'var(--color-dashboard-bg-sunken)' }}>
        {!imgErr ? (
          <img src={getArticleImage(article)} alt="" className="w-full h-full object-cover"
            onError={() => setImgErr(true)} />
        ) : (
          <ImgPlaceholder size="md" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            {article.category && <div className="mb-1"><CategoryChip label={article.category} /></div>}
            <p className="font-semibold text-sm leading-snug line-clamp-2" style={{ color: 'var(--color-dashboard-text-secondary)' }}>
              {article.title}
            </p>
          </div>
          <ActionsMenu article={article} onEdit={onEdit} onDelete={onDelete} onTogglePublish={onTogglePublish} />
        </div>
        <div className="flex items-center gap-3 mt-2 flex-wrap">
          <StatusBadge isPublished={article.isPublished} />
          <span className="text-xs" style={{ color: 'var(--color-dashboard-text-faint)' }}>
            {formatDate(article.publishedAt || article.createdAt)}
          </span>
          <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--color-dashboard-text-faint)' }}>
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.eye}</svg>
            {(article.viewCount || 0).toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   FORM DRAWER
───────────────────────────────────────────────────────────── */
function blankArticleForm() {
  return { title: '', slug: '', excerpt: '', content: '', category: '', tags: '', featuredImage: '', isPublished: false };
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

function ArticleFormDrawer({ open, onClose, article, onSaved }) {
  const { createArticle, updateArticle } = useArticles();
  const [form, setForm] = useState(blankArticleForm());
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);
  const isEditing = Boolean(article);

  useEffect(() => {
    if (article) {
      setForm({
        title: article.title || '',
        slug: article.slug || '',
        excerpt: article.excerpt || '',
        content: article.content || '',
        category: article.category || '',
        tags: Array.isArray(article.tags) ? article.tags.join(', ') : (article.tags || ''),
        featuredImage: article.featuredImage || '',
        isPublished: article.isPublished ?? false,
      });
      setImagePreview(article.featuredImage || null);
    } else {
      setForm(blankArticleForm());
      setImagePreview(null);
    }
    setImageFile(null);
    setFormError(null);
  }, [article, open]);

  if (!open) return null;

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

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
    setSubmitting(true);
    let payload;
    if (imageFile) {
      payload = new FormData();
      Object.entries(form).forEach(([k, v]) => payload.append(k, v));
      payload.append('image', imageFile);
    } else {
      payload = { ...form };
    }
    const result = isEditing ? await updateArticle(article.id, payload) : await createArticle(payload);
    setSubmitting(false);
    if (result.success) { onSaved?.(result.data); onClose(); }
    else setFormError(result.error);
  };

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div
        className="fixed top-0 right-0 z-50 h-full w-full sm:max-w-xl flex flex-col"
        style={{ background: 'var(--color-dashboard-bg)', boxShadow: 'var(--shadow-dashboard-card-hover)' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 sm:px-6 py-5 shrink-0"
          style={{ borderBottom: '1px solid var(--color-dashboard-border)' }}
        >
          <div>
            <h3 className="font-display font-extrabold text-lg" style={{ color: 'var(--color-dashboard-text-primary)' }}>
              {isEditing ? 'Edit Article' : 'New Article'}
            </h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--color-dashboard-text-faint)' }}>
              {isEditing ? `Editing: ${article.title}` : 'Add a new article to the blog'}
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

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 sm:px-6">
          {/* Image */}
          <div className="py-6" style={{ borderBottom: '1px solid var(--color-dashboard-border-soft)' }}>
            <h4 className="font-display font-bold text-sm mb-4" style={{ color: 'var(--color-dashboard-text-primary)' }}>
              Featured Image
            </h4>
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
                  <DashInput
                    value={form.featuredImage}
                    onChange={set('featuredImage')}
                    placeholder="https://…"
                  />
                </Field>
              </div>
            )}
          </div>

          <FormSection title="Content" subtitle="The article's main details">
            <Field label="Title *" span>
              <DashInput value={form.title} onChange={set('title')} required placeholder="e.g. The Art of Technical Translation" />
            </Field>
            <Field label="Slug" span>
              <DashInput value={form.slug} onChange={set('slug')} placeholder="auto-generated if blank" />
            </Field>
            <Field label="Excerpt" span>
              <DashTextarea rows={2} value={form.excerpt} onChange={set('excerpt')} placeholder="Short summary shown on listing pages…" />
            </Field>
<Field label="Body content" span>
  <RichTextEditor
    value={form.content}
    onChange={(html) => setForm((f) => ({ ...f, content: html }))}
    placeholder="Write your article content here…"
  />
</Field>
          </FormSection>

          <FormSection title="Categorisation" subtitle="Helps readers and search engines find the article">
            <Field label="Category">
              <DashInput value={form.category} onChange={set('category')} placeholder="e.g. Industry Insights" />
            </Field>
            <Field label="Tags (comma-separated)">
              <DashInput value={form.tags} onChange={set('tags')} placeholder="translation, legal, tips" />
            </Field>
          </FormSection>

          {/* Visibility */}
          <div className="py-6">
            <h4 className="font-display font-bold text-sm mb-4" style={{ color: 'var(--color-dashboard-text-primary)' }}>Visibility</h4>
            <label className="flex items-center gap-3 cursor-pointer">
              <button
                type="button"
                onClick={() => setForm(f => ({ ...f, isPublished: !f.isPublished }))}
                className="relative w-11 h-6 rounded-full transition-colors duration-200 shrink-0"
                style={{ background: form.isPublished ? 'var(--color-dashboard-accent)' : 'var(--color-dashboard-border)' }}
              >
                <span
                  className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200"
                  style={{ transform: form.isPublished ? 'translateX(20px)' : 'translateX(0)' }}
                />
              </button>
              <div>
                <p className="text-sm font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>
                  {form.isPublished ? 'Published' : 'Draft'}
                </p>
                <p className="text-xs" style={{ color: 'var(--color-dashboard-text-faint)' }}>
                  {form.isPublished ? 'Visible to the public on your blog' : 'Only admins can see this'}
                </p>
              </div>
            </label>
          </div>

          {formError && (
            <div className="mb-4 px-4 py-3 rounded-xl text-sm font-medium" style={{ background: 'var(--color-dashboard-danger-bg)', color: 'var(--color-dashboard-danger)', border: '1px solid var(--color-dashboard-danger-border)' }}>
              {formError}
            </div>
          )}

          <div className="h-4" />
        </form>

        {/* Footer */}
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
          <button
            onClick={handleSubmit} disabled={submitting}
            className="ets-btn-primary disabled:opacity-60 disabled:cursor-not-allowed"
            style={{ height: '42px' }}
          >
            {submitting ? 'Saving…' : isEditing ? 'Save Changes' : 'Create Article'}
          </button>
        </div>
      </div>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────
   DELETE MODAL
───────────────────────────────────────────────────────────── */
function DeleteModal({ article, onClose, onConfirm, deleting }) {
  if (!article) return null;
  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="rounded-2xl w-full max-w-sm p-6" style={{ background: 'var(--color-dashboard-bg)', boxShadow: 'var(--shadow-dashboard-card-hover)' }}>
          <div className="w-11 h-11 rounded-full flex items-center justify-center mb-4" style={{ background: 'var(--color-dashboard-danger-bg)' }}>
            <svg className="w-5 h-5" fill="none" stroke="var(--color-dashboard-danger)" viewBox="0 0 24 24">{ICON.trash}</svg>
          </div>
          <h3 className="font-display font-extrabold text-lg mb-1" style={{ color: 'var(--color-dashboard-text-primary)' }}>Delete article?</h3>
          <p className="text-sm mb-6 leading-relaxed" style={{ color: 'var(--color-dashboard-text-muted)' }}>
            "<span className="font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{article.title}</span>" will be permanently removed. This cannot be undone.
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
            <button
              onClick={onConfirm} disabled={deleting}
              className="px-5 py-2.5 rounded-full text-sm font-semibold text-white transition-colors disabled:opacity-60"
              style={{ background: 'var(--color-dashboard-danger)' }}
            >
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
        <button
          key={p} onClick={() => onPage(p)}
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
   DASHBOARD SELECT (styled to match filter inputs on invoices)
───────────────────────────────────────────────────────────── */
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

/* ─────────────────────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────────────────────── */
export default function ArticlesPage() {
  const {
    articles, loading, error, total, totalPages, currentPage,
    fetchArticles, updateArticle, deleteArticle,
    getArticleImage, getAuthorName, formatDate,
    setCurrentPage,
  } = useArticles();

  const [view, setView] = useState('grid');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [isPublishedFilter, setIsPublishedFilter] = useState('');
  const [sortValue, setSortValue] = useState('createdAt:DESC');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerArticle, setDrawerArticle] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const [sortBy, sortOrder] = sortValue.split(':');

  useEffect(() => {
    fetchArticles({
      page: currentPage,
      search: search || undefined,
      category: categoryFilter || undefined,
      isPublished: isPublishedFilter === '' ? undefined : isPublishedFilter === 'true',
      sortBy,
      sortOrder,
    });
  }, [currentPage, search, categoryFilter, isPublishedFilter, sortBy, sortOrder]);

  const derivedCategories = useMemo(() => (
    [...new Set(articles.map(a => a.category).filter(Boolean))]
  ), [articles]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const stats = useMemo(() => ({
    published: articles.filter(a => a.isPublished).length,
    drafts: articles.filter(a => !a.isPublished).length,
    totalViews: articles.reduce((s, a) => s + (a.viewCount || 0), 0),
  }), [articles]);

  const activeFilterCount = [search, categoryFilter, isPublishedFilter].filter(Boolean).length;

  const clearAllFilters = () => { setSearch(''); setCategoryFilter(''); setIsPublishedFilter(''); };

  const handleTogglePublish = async (article) => {
    const result = await updateArticle(article.id, { isPublished: !article.isPublished });
    setToast(result.success
      ? { type: 'success', message: `"${article.title}" ${result.data.isPublished ? 'published' : 'unpublished'}.` }
      : { type: 'error', message: result.error });
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const result = await deleteArticle(deleteTarget.id);
    setDeleting(false);
    if (result.success) {
      setToast({ type: 'success', message: `"${deleteTarget.title}" deleted.` });
      setDeleteTarget(null);
    } else {
      setToast({ type: 'error', message: result.error });
    }
  };

  const openCreate = () => { setDrawerArticle(null); setDrawerOpen(true); };
  const openEdit = (a) => { setDrawerArticle(a); setDrawerOpen(true); };

  const sharedCardProps = {
    onEdit: openEdit,
    onDelete: setDeleteTarget,
    onTogglePublish: handleTogglePublish,
    getArticleImage,
    getAuthorName,
    formatDate,
  };

  const handlePageChange = (p) => {
    setCurrentPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
            Articles
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-dashboard-text-muted)' }}>
            Manage your blog posts, guides, and news content
          </p>
        </div>
        <button onClick={openCreate} className="ets-btn-primary" style={{ height: '42px', fontSize: '0.8125rem' }}>
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.plus}</svg>
          New Article
        </button>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Total Articles" value={total}
          icon={ICON.article} category="violet" loading={loading}
        />
        <StatCard
          label="Published" value={stats.published}
          icon={ICON.globe} category="teal" loading={loading}
          sub="Live on your blog" subTone="success"
        />
        <StatCard
          label="Drafts" value={stats.drafts}
          icon={ICON.draft} category="amber" loading={loading}
          sub={stats.drafts > 0 ? 'Awaiting publication' : 'All published'}
          subTone={stats.drafts > 0 ? 'warning' : 'success'}
        />
        <StatCard
          label="Total Views" value={stats.totalViews.toLocaleString()}
          icon={ICON.eye} category="sky" loading={loading}
          sub="All-time reads"
        />
      </div>

      {/* ── Filters ── */}
      <div className="dashboard-card p-4 sm:p-5 mb-5">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-0">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
              fill="none" stroke="var(--color-dashboard-text-faint)" viewBox="0 0 24 24">{ICON.search}</svg>
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              placeholder="Search articles…"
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

          {/* Dropdowns + view toggle */}
          <div className="flex items-center gap-2 flex-wrap">
            <DashSelect value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }}>
              <option value="">All categories</option>
              {derivedCategories.map(c => <option key={c} value={c}>{c}</option>)}
            </DashSelect>

            <DashSelect value={isPublishedFilter} onChange={(e) => { setIsPublishedFilter(e.target.value); setCurrentPage(1); }}>
              <option value="">All statuses</option>
              <option value="true">Published</option>
              <option value="false">Drafts</option>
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
        ) : articles.length === 0 ? (
          <div className="py-20 text-center">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: 'var(--color-dashboard-violet-bg)', border: '1px solid var(--color-dashboard-violet-border)' }}>
              <svg className="w-7 h-7" fill="none" stroke="var(--color-dashboard-violet)" viewBox="0 0 24 24">{ICON.article}</svg>
            </div>
            <p className="font-display font-bold text-base mb-1" style={{ color: 'var(--color-dashboard-text-primary)' }}>No articles found</p>
            <p className="text-sm max-w-xs mx-auto" style={{ color: 'var(--color-dashboard-text-muted)' }}>
              {activeFilterCount > 0 ? 'Try adjusting your filters to see more results.' : 'Create your first article to get started.'}
            </p>
            {activeFilterCount > 0 ? (
              <button onClick={clearAllFilters} className="mt-5 text-sm font-bold px-4 py-2 rounded-full"
                style={{ color: 'var(--color-dashboard-accent-strong)', background: 'var(--color-dashboard-accent-light)' }}>
                Clear all filters
              </button>
            ) : (
              <button onClick={openCreate} className="ets-btn-primary mt-5 mx-auto" style={{ height: '38px', fontSize: '0.8125rem' }}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.plus}</svg>
                New Article
              </button>
            )}
          </div>
        ) : (
          <>
            {view === 'grid' && (
              <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {articles.map(a => <ArticleGridCard key={a.id} article={a} {...sharedCardProps} />)}
              </div>
            )}

            {view === 'table' && (
              <>
                {/* Mobile */}
                <div className="sm:hidden">
                  {articles.map(a => <ArticleMobileCard key={a.id} article={a} {...sharedCardProps} />)}
                </div>

                {/* Desktop */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr style={{ background: 'var(--color-dashboard-bg-sunken)' }}>
                        {['Article', 'Category', 'Author', 'Status', 'Views', 'Date', ''].map(h => (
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
                      {articles.map(a => <ArticleTableRow key={a.id} article={a} {...sharedCardProps} />)}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* Footer */}
            <div
              className="px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3"
              style={{ borderTop: '1px solid var(--color-dashboard-border-soft)', background: 'var(--color-dashboard-bg-sunken)' }}
            >
              <p className="text-xs order-2 sm:order-1" style={{ color: 'var(--color-dashboard-text-faint)' }}>
                Showing{' '}
                <span className="font-bold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{articles.length}</span>
                {' '}of {total} article{total !== 1 ? 's' : ''}
              </p>
              <div className="order-1 sm:order-2">
                <Pagination currentPage={currentPage} totalPages={totalPages} onPage={handlePageChange} />
              </div>
            </div>
          </>
        )}
      </div>

      {/* ── Drawer ── */}
      <ArticleFormDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        article={drawerArticle}
        onSaved={(saved) => setToast({ type: 'success', message: `"${saved.title}" saved.` })}
      />

      {/* ── Delete modal ── */}
      <DeleteModal
        article={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        deleting={deleting}
      />

      {/* ── Toast ── */}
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