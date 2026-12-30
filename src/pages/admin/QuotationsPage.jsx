import { useEffect, useMemo, useState } from 'react';
import {
  useQuotations,
  QUOTATION_STATUS,
  QUOTATION_TYPE,
  ALLOWED_STATUS_TRANSITIONS,
} from '../../context/QuotationContext';
import QuotationFormDrawer from '../../components/admin/QuotationFormDrawer';

/* ─────────────────────────────────────────────────────────────────────────
   Tokens
───────────────────────────────────────────────────────────────────────── */

const TONE_VARS = {
  success: { fg: 'var(--color-dashboard-success)', bg: 'var(--color-dashboard-success-bg)', border: 'var(--color-dashboard-success-border)' },
  danger: { fg: 'var(--color-dashboard-danger)', bg: 'var(--color-dashboard-danger-bg)', border: 'var(--color-dashboard-danger-border)' },
  warning: { fg: 'var(--color-dashboard-warning)', bg: 'var(--color-dashboard-warning-bg)', border: 'var(--color-dashboard-warning-border)' },
  neutral: { fg: 'var(--color-dashboard-text-muted)', bg: 'var(--color-dashboard-bg-sunken)', border: 'var(--color-dashboard-border)' },
  violet: { fg: 'var(--color-dashboard-violet)', bg: 'var(--color-dashboard-violet-bg)', border: 'var(--color-dashboard-violet-border)' },
};

const CATEGORY_VARS = {
  teal: { fg: 'var(--color-dashboard-accent-strong)', bg: 'var(--color-dashboard-accent-light)', border: 'var(--color-dashboard-accent-border)' },
  danger: { fg: 'var(--color-dashboard-danger)', bg: 'var(--color-dashboard-danger-bg)', border: 'var(--color-dashboard-danger-border)' },
  violet: { fg: 'var(--color-dashboard-violet)', bg: 'var(--color-dashboard-violet-bg)', border: 'var(--color-dashboard-violet-border)' },
  sky: { fg: 'var(--color-dashboard-sky)', bg: 'var(--color-dashboard-sky-bg)', border: 'var(--color-dashboard-sky-border)' },
  amber: { fg: 'var(--color-dashboard-amber)', bg: 'var(--color-dashboard-amber-bg)', border: 'var(--color-dashboard-amber-border)' },
};

const STATUS_META = {
  [QUOTATION_STATUS.DRAFT]:     { label: 'Draft',     tone: 'neutral' },
  [QUOTATION_STATUS.SENT]:      { label: 'Sent',      tone: 'warning' },
  [QUOTATION_STATUS.ACCEPTED]:  { label: 'Accepted',  tone: 'success' },
  [QUOTATION_STATUS.REJECTED]:  { label: 'Rejected',  tone: 'danger' },
  [QUOTATION_STATUS.EXPIRED]:   { label: 'Expired',   tone: 'neutral' },
  [QUOTATION_STATUS.CONVERTED]: { label: 'Converted', tone: 'violet' },
};

const STATUS_VERB = {
  sent:      'Mark as Sent',
  accepted:  'Mark Accepted',
  rejected:  'Mark Rejected',
  expired:   'Mark Expired',
  converted: 'Convert to Invoice',
};

const TYPE_LABEL = {
  [QUOTATION_TYPE.GENERAL]:        'General',
  [QUOTATION_TYPE.TRANSLATION]:    'Translation',
  [QUOTATION_TYPE.INTERPRETATION]: 'Interpretation',
};

const ICON = {
  search: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />,
  plus: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />,
  dots: <path d="M12 6a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4z" />,
  quote: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a4 4 0 115.657 0 5.5 5.5 0 00-1.414 2.06A1 1 0 0113 19h-2a1 1 0 01-.93-1.302 5.5 5.5 0 00-1.414-2.06z" />,
  coins: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 8c-3.314 0-6 1.12-6 2.5S8.686 13 12 13s6-1.12 6-2.5S15.314 8 12 8zm0 0V6m0 2v9m0 0c-3.314 0-6-1.12-6-2.5M12 17c3.314 0 6-1.12 6-2.5m0 0V10.5M6 10.5V15" />,
  check: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 12.75l2.25 2.25L15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />,
  clock: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 8v4l2.5 2.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />,
  x: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />,
  calendar: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />,
  sparkle: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 3l1.6 4.8L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.2L12 3zM5 16l.8 2.2L8 19l-2.2.8L5 22l-.8-2.2L2 19l2.2-.8L5 16zm14 0l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />,
  download: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" />,
  eye: <><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></>,
  pencil: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />,
  trash: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M14.74 9l-.346 9m-4.788 0L9.26 9M19.228 5.79l-1.06 14.144A2.25 2.25 0 0115.926 22H8.074a2.25 2.25 0 01-2.242-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .397a48.108 48.108 0 013.478-.397m7.5 0V4.62c0-1.153-.93-2.09-2.083-2.121a51.964 51.964 0 00-3.334 0c-1.153.031-2.083.967-2.083 2.121v.397m7.5 0a48.667 48.667 0 00-7.5 0" />,
  arrowRight: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />,
};

const ITEM_ICON = {
  Edit: ICON.pencil,
  View: ICON.eye,
  'Download PDF': ICON.download,
  'Download Word': ICON.download,
  Delete: ICON.trash,
  'Mark as Sent': ICON.arrowRight,
  'Mark Accepted': ICON.check,
  'Mark Rejected': ICON.x,
  'Mark Expired': ICON.clock,
  'Convert to Invoice': ICON.arrowRight,
};

function StatusBadge({ status }) {
  const meta = STATUS_META[status] ?? STATUS_META[QUOTATION_STATUS.DRAFT];
  const t = TONE_VARS[meta.tone];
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

function formatMoney(amount, currency) {
  const n = Number(amount) || 0;
  return `${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency || ''}`.trim();
}

function formatMoneyCompact(amount, currency) {
  const n = Number(amount) || 0;
  const compact = new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(n);
  return `${compact} ${currency || ''}`.trim();
}

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
}

function isExpiredByDate(q) {
  if ([QUOTATION_STATUS.ACCEPTED, QUOTATION_STATUS.CONVERTED, QUOTATION_STATUS.REJECTED].includes(q.status)) return false;
  const d = new Date(q.validUntil);
  return !Number.isNaN(d.getTime()) && d < new Date();
}

function initialsOf(name) {
  if (!name) return '—';
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase();
}

// Deterministic avatar accent so the same client always gets the same hue
const AVATAR_PALETTE = ['teal', 'violet', 'sky', 'amber'];
function avatarVarsFor(name) {
  const code = (name || '').split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return CATEGORY_VARS[AVATAR_PALETTE[code % AVATAR_PALETTE.length]];
}

/* ─────────────────────────────────────────────────────────────────────────
   Stat card — premium gradient icon chip + hover wash
───────────────────────────────────────────────────────────────────────── */
function StatCard({ label, value, icon, category, sub, subTone, loading }) {
  const c = CATEGORY_VARS[category] || CATEGORY_VARS.teal;
  const subColor = subTone ? TONE_VARS[subTone].fg : 'var(--color-dashboard-text-faint)';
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
      <p className="relative text-[10px] sm:text-[11px] font-bold uppercase mb-1 truncate" style={{ color: 'var(--color-dashboard-text-muted)', letterSpacing: 'var(--letter-spacing-wider)' }}>{label}</p>
      {loading ? (
        <div className="h-7 w-20 rounded animate-pulse relative" style={{ background: 'var(--color-dashboard-bg-sunken)' }} />
      ) : (
        <p
          className="relative font-display font-extrabold leading-tight break-words"
          style={{ color: 'var(--color-dashboard-text-primary)', fontVariantNumeric: 'tabular-nums', fontSize: 'clamp(1.05rem, 4.2vw, 1.5rem)' }}
          title={typeof value === 'string' ? value : undefined}
        >
          {value}
        </p>
      )}
      {sub && !loading && <p className="relative text-[11px] mt-1.5 truncate font-semibold" style={{ color: subColor }}>{sub}</p>}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Row actions dropdown — icon-led menu
───────────────────────────────────────────────────────────────────────── */
function ActionsMenu({ quotation, onView, onEdit, onStatus, onDelete, onDownload }) {
  const [open, setOpen] = useState(false);
  const allowedNext = ALLOWED_STATUS_TRANSITIONS[quotation.status] ?? [];

  const items = [];
  if (quotation.status === QUOTATION_STATUS.DRAFT) {
    items.push({ label: 'Edit', onClick: () => onEdit(quotation) });
  } else {
    items.push({ label: 'View', onClick: () => onView(quotation) });
  }
  allowedNext.forEach((next) => {
    items.push({ label: STATUS_VERB[next] || next, danger: next === 'rejected', onClick: () => onStatus(quotation, next) });
  });
  items.push({ label: 'Download PDF',  onClick: () => onDownload(quotation, 'pdf') });
  items.push({ label: 'Download Word', onClick: () => onDownload(quotation, 'docx') });
  if (quotation.status === QUOTATION_STATUS.DRAFT) {
    items.push({ label: 'Delete', danger: true, onClick: () => onDelete(quotation), divider: true });
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-8 h-8 flex items-center justify-center rounded-lg transition-all duration-150"
        style={{ color: open ? 'var(--color-dashboard-accent-strong)' : 'var(--color-dashboard-text-faint)', background: open ? 'var(--color-dashboard-accent-light)' : 'transparent' }}
        onMouseEnter={(e) => { if (!open) { e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; e.currentTarget.style.color = 'var(--color-dashboard-text-secondary)'; } }}
        onMouseLeave={(e) => { if (!open) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--color-dashboard-text-faint)'; } }}
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">{ICON.dots}</svg>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            className="absolute right-0 top-9 z-50 w-52 rounded-xl py-1.5 animate-[fadeIn_120ms_ease]"
            style={{ background: 'var(--color-dashboard-bg)', border: '1px solid var(--color-dashboard-border)', boxShadow: 'var(--shadow-dashboard-card-hover)' }}
          >
            {items.map((it) => (
              <div key={it.label}>
                {it.divider && <div className="my-1.5 mx-2" style={{ borderTop: '1px solid var(--color-dashboard-border-soft)' }} />}
                <button
                  onClick={() => { setOpen(false); it.onClick(); }}
                  className="w-full text-left px-3.5 py-2 text-sm font-medium flex items-center gap-2.5 transition-colors duration-150"
                  style={{ color: it.danger ? 'var(--color-dashboard-danger)' : 'var(--color-dashboard-text-secondary)' }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = it.danger ? 'var(--color-dashboard-danger-bg)' : 'var(--color-dashboard-bg-hover)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                >
                  {ITEM_ICON[it.label] && (
                    <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ITEM_ICON[it.label]}</svg>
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

/* ─────────────────────────────────────────────────────────────────────────
   Mobile card
───────────────────────────────────────────────────────────────────────── */
function QuotationCard({ q, ...handlers }) {
  const expired = isExpiredByDate(q);
  const av = avatarVarsFor(q.clientName);
  return (
    <div
      className="p-4 transition-colors duration-150"
      style={{ borderBottom: '2px solid var(--color-dashboard-border)', borderLeft: expired ? '3px solid var(--color-dashboard-danger)' : '3px solid transparent' }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-bold text-xs" style={{ background: av.bg, color: av.fg, border: `1px solid ${av.border}` }}>
            {initialsOf(q.clientName)}
          </div>
          <div className="min-w-0">
            <p className="font-mono text-[11px]" style={{ color: 'var(--color-dashboard-text-faint)' }}>{q.quotationNumber}</p>
            <p className="font-semibold text-sm mt-0.5 truncate" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{q.clientName}</p>
            <p className="text-xs truncate" style={{ color: 'var(--color-dashboard-text-faint)' }}>{q.clientCompany || '—'}</p>
          </div>
        </div>
        <ActionsMenu quotation={q} {...handlers} />
      </div>
      <div className="flex items-center justify-between mt-3.5">
        <span className="text-xs font-medium" style={{ color: expired ? 'var(--color-dashboard-danger)' : 'var(--color-dashboard-text-faint)', fontWeight: expired ? 700 : 500 }}>
          Valid until {formatDate(q.validUntil)}
        </span>
        <StatusBadge status={q.status} />
      </div>
      <div className="flex items-center justify-between mt-3">
        <div>
          <p className="font-bold text-base" style={{ color: 'var(--color-dashboard-text-primary)', fontVariantNumeric: 'tabular-nums' }}>{formatMoney(q.totalDue, q.currency)}</p>
          <p className="text-xs" style={{ color: 'var(--color-dashboard-text-faint)' }}>{TYPE_LABEL[q.quoteType] ?? q.quoteType}</p>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Status filter pills — replaces plain <select>, reads like a segmented
   pipeline filter with live counts.
───────────────────────────────────────────────────────────────────────── */
function StatusPills({ quotations, value, onChange }) {
  const counts = useMemo(() => {
    const c = { '': quotations.length };
    Object.keys(STATUS_META).forEach((k) => { c[k] = quotations.filter((q) => q.status === k).length; });
    return c;
  }, [quotations]);

  const pills = [{ key: '', label: 'All' }, ...Object.entries(STATUS_META).map(([key, meta]) => ({ key, label: meta.label, tone: meta.tone }))];

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mb-1 scrollbar-none">
      {pills.map((p) => {
        const active = value === p.key;
        const t = p.tone ? TONE_VARS[p.tone] : CATEGORY_VARS.teal;
        return (
          <button
            key={p.key || 'all'}
            onClick={() => onChange(p.key)}
            className="shrink-0 inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full transition-all duration-150"
            style={{
              color: active ? 'var(--color-dashboard-text-inverse)' : t.fg,
              background: active ? 'var(--color-dashboard-accent)' : t.bg,
              border: `1px solid ${active ? 'var(--color-dashboard-accent)' : t.border}`,
            }}
          >
            {p.label}
            <span
              className="text-[10px] font-extrabold px-1.5 py-px rounded-full"
              style={{ background: active ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.06)', color: active ? '#fff' : t.fg }}
            >
              {counts[p.key] ?? 0}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ─── Main page ─── */
export default function QuotationsPage() {
  const { quotations, loading, error, fetchQuotations, updateStatus, removeQuotation, downloadFile } = useQuotations();

  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter,   setTypeFilter]   = useState('');
  const [search,       setSearch]       = useState('');
  const [dateFrom,     setDateFrom]     = useState('');
  const [dateTo,       setDateTo]       = useState('');
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [toast,        setToast]        = useState(null);

  const [drawerOpen,      setDrawerOpen]      = useState(false);
  const [drawerQuotation, setDrawerQuotation] = useState(null);
  const [drawerReadOnly,  setDrawerReadOnly]  = useState(false);

  useEffect(() => { fetchQuotations(); }, [fetchQuotations]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    const from = dateFrom ? new Date(dateFrom) : null;
    const to = dateTo ? new Date(dateTo) : null;
    if (to) to.setHours(23, 59, 59, 999);
    return quotations.filter((q) => {
      if (statusFilter && q.status !== statusFilter) return false;
      if (typeFilter   && q.quoteType !== typeFilter) return false;
      if (search) {
        const haystack = `${q.quotationNumber} ${q.clientName} ${q.clientCompany ?? ''}`.toLowerCase();
        if (!haystack.includes(search.toLowerCase())) return false;
      }
      if (from || to) {
        const issued = q.issueDate ? new Date(q.issueDate) : null;
        if (!issued || Number.isNaN(issued.getTime())) return false;
        if (from && issued < from) return false;
        if (to && issued > to) return false;
      }
      return true;
    });
  }, [quotations, statusFilter, typeFilter, search, dateFrom, dateTo]);

  const hasDateFilter = Boolean(dateFrom || dateTo);
  const clearDateFilter = () => { setDateFrom(''); setDateTo(''); };
  const activeFilterCount = [statusFilter, typeFilter, hasDateFilter ? 'date' : '', search].filter(Boolean).length;
  const clearAllFilters = () => { setStatusFilter(''); setTypeFilter(''); setSearch(''); clearDateFilter(); };

  const stats = useMemo(() => {
    const acceptedValue = quotations
      .filter((q) => [QUOTATION_STATUS.ACCEPTED, QUOTATION_STATUS.CONVERTED].includes(q.status))
      .reduce((sum, q) => sum + (Number(q.totalDue) || 0), 0);
    const totalValue = quotations.reduce((sum, q) => sum + (Number(q.totalDue) || 0), 0);
    const expiredCount = quotations.filter((q) => q.status === QUOTATION_STATUS.EXPIRED || isExpiredByDate(q)).length;
    const currency = quotations[0]?.currency;
    const conversionRate = quotations.length > 0
      ? Math.round((quotations.filter((q) => [QUOTATION_STATUS.ACCEPTED, QUOTATION_STATUS.CONVERTED].includes(q.status)).length / quotations.length) * 100)
      : 0;
    return { total: quotations.length, acceptedValue, totalValue, expiredCount, currency, conversionRate };
  }, [quotations]);

  const openCreate = () => { setDrawerQuotation(null);  setDrawerReadOnly(false); setDrawerOpen(true); };
  const openEdit   = (q) => { setDrawerQuotation(q);    setDrawerReadOnly(false); setDrawerOpen(true); };
  const openView   = (q) => { setDrawerQuotation(q);    setDrawerReadOnly(true);  setDrawerOpen(true); };

  const handleStatus = async (q, next) => {
    const result = await updateStatus(q.id, next);
    setToast(result.success
      ? { type: 'success', message: `${q.quotationNumber} marked ${next.replace('_', ' ')}.` }
      : { type: 'error',   message: result.error });
  };

  const handleDelete = async (q) => {
    if (!window.confirm(`Delete draft quotation ${q.quotationNumber}? This cannot be undone.`)) return;
    const result = await removeQuotation(q.id);
    setToast(result.success
      ? { type: 'success', message: `${q.quotationNumber} deleted.` }
      : { type: 'error',   message: result.error });
  };

  const handleDownload = async (q, kind) => {
    const result = await downloadFile(q.id, kind, `${q.quotationNumber}.${kind}`);
    if (!result.success) setToast({ type: 'error', message: result.error });
  };

  const handlers = { onView: openView, onEdit: openEdit, onStatus: handleStatus, onDelete: handleDelete, onDownload: handleDownload };

  if (error && !loading && quotations.length === 0) {
    return (
      <div className="dashboard-container py-16 text-center">
        <p className="font-semibold text-sm" style={{ color: 'var(--color-dashboard-text-primary)' }}>Couldn't load quotations</p>
        <p className="text-sm mt-1" style={{ color: 'var(--color-dashboard-text-muted)' }}>{error}</p>
        <button onClick={() => fetchQuotations()} className="ets-btn-primary mt-5 mx-auto">Try again</button>
      </div>
    );
  }

  return (
    <div className="dashboard-container" style={{ background: 'var(--color-dashboard-bg-canvas)' }}>

      {/* ── Header ── */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <p className="text-[11px] font-bold uppercase mb-1.5 inline-flex items-center gap-2" style={{ color: 'var(--color-dashboard-accent-strong)', letterSpacing: 'var(--letter-spacing-widest)' }}>
            <svg className="w-3 h-3" fill="none" stroke="var(--color-dashboard-accent-strong)" viewBox="0 0 24 24">{ICON.sparkle}</svg>
            Sales pipeline
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl leading-tight" style={{ color: 'var(--color-dashboard-text-primary)' }}>Quotations</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-dashboard-text-muted)' }}>Prepare, track, and manage client quotations</p>
        </div>
        <button onClick={openCreate} className="ets-btn-primary" style={{ height: '42px', fontSize: '0.8125rem' }}>
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.plus}</svg>
          New Quotation
        </button>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Quotations" value={stats.total} icon={ICON.quote} category="violet" loading={loading} />
        <StatCard label="Total Value" value={formatMoneyCompact(stats.totalValue, stats.currency)} icon={ICON.coins} category="sky" loading={loading} />
        <StatCard
          label="Accepted Value"
          value={formatMoneyCompact(stats.acceptedValue, stats.currency)}
          icon={ICON.check}
          category="teal"
          loading={loading}
          sub={!loading ? `${stats.conversionRate}% conversion rate` : undefined}
          subTone="success"
        />
        <StatCard
          label="Expired"
          value={stats.expiredCount}
          icon={ICON.clock}
          category={stats.expiredCount > 0 ? 'danger' : 'teal'}
          loading={loading}
          sub={stats.expiredCount > 0 ? 'Needs follow-up' : 'All on track'}
          subTone={stats.expiredCount > 0 ? 'danger' : 'success'}
        />
      </div>

      {/* ── Filters ── */}
      <div className="dashboard-card p-4 sm:p-5 mb-5">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1 min-w-0">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" fill="none" stroke="var(--color-dashboard-text-faint)" viewBox="0 0 24 24">{ICON.search}</svg>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by client or quote number..."
              className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl outline-none transition-colors duration-150"
              style={{ border: '1.5px solid var(--color-dashboard-border)', background: 'var(--color-dashboard-bg-sunken)', color: 'var(--color-dashboard-text-secondary)' }}
              onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--color-dashboard-accent)'; e.currentTarget.style.background = 'var(--color-dashboard-bg)'; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--color-dashboard-border)'; e.currentTarget.style.background = 'var(--color-dashboard-bg-sunken)'; }}
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center rounded-full" style={{ color: 'var(--color-dashboard-text-faint)' }}>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.x}</svg>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3.5 py-2.5 text-sm font-medium rounded-xl outline-none cursor-pointer"
              style={{ border: '1.5px solid var(--color-dashboard-border)', background: 'var(--color-dashboard-bg-sunken)', color: 'var(--color-dashboard-text-secondary)' }}
            >
              <option value="">All types</option>
              {Object.entries(TYPE_LABEL).map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>

            <button
              onClick={() => setShowDateFilter((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium rounded-xl transition-colors duration-150"
              style={{
                border: `1.5px solid ${hasDateFilter ? 'var(--color-dashboard-accent)' : 'var(--color-dashboard-border)'}`,
                background: hasDateFilter ? 'var(--color-dashboard-accent-light)' : 'var(--color-dashboard-bg-sunken)',
                color: hasDateFilter ? 'var(--color-dashboard-accent-strong)' : 'var(--color-dashboard-text-secondary)',
              }}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.calendar}</svg>
              <span className="hidden sm:inline">Date range</span>
            </button>

            {activeFilterCount > 0 && (
              <button
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1 text-xs font-bold px-3 py-2.5 rounded-xl transition-colors duration-150"
                style={{ color: 'var(--color-dashboard-danger)' }}
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.x}</svg>
                Clear
              </button>
            )}
          </div>
        </div>

        {showDateFilter && (
          <div className="flex items-center gap-2 sm:gap-3 mt-4 pt-4 overflow-x-auto scrollbar-none flex-nowrap" style={{ borderTop: '1px solid var(--color-dashboard-border-soft)' }}>
            <span className="text-xs font-bold uppercase shrink-0" style={{ color: 'var(--color-dashboard-text-faint)', letterSpacing: 'var(--letter-spacing-wider)' }}>Issued</span>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} max={dateTo || undefined}
              className="shrink-0 px-2.5 sm:px-3 py-2 text-xs sm:text-sm rounded-xl outline-none"
              style={{ border: '1.5px solid var(--color-dashboard-border)', background: 'var(--color-dashboard-bg-sunken)', color: 'var(--color-dashboard-text-secondary)' }} />
            <span className="text-xs shrink-0" style={{ color: 'var(--color-dashboard-text-faint)' }}>to</span>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} min={dateFrom || undefined}
              className="shrink-0 px-2.5 sm:px-3 py-2 text-xs sm:text-sm rounded-xl outline-none"
              style={{ border: '1.5px solid var(--color-dashboard-border)', background: 'var(--color-dashboard-bg-sunken)', color: 'var(--color-dashboard-text-secondary)' }} />
            {hasDateFilter && (
              <button onClick={clearDateFilter} className="shrink-0 text-xs font-bold px-2.5 py-1 rounded-full" style={{ color: 'var(--color-dashboard-accent-strong)', background: 'var(--color-dashboard-accent-light)' }}>
                Clear
              </button>
            )}
          </div>
        )}

        <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--color-dashboard-border-soft)' }}>
          <StatusPills quotations={quotations} value={statusFilter} onChange={setStatusFilter} />
        </div>
      </div>

      {/* ── Error banner ── */}
      {error && quotations.length > 0 && (
        <div className="mb-5 px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2" style={{ background: 'var(--color-dashboard-danger-bg)', color: 'var(--color-dashboard-danger)', border: '1px solid var(--color-dashboard-danger-border)' }}>
          {error}
        </div>
      )}

      {/* ── Table / list panel ── */}
      <div className="dashboard-card overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-14 rounded-lg animate-pulse" style={{ background: 'var(--color-dashboard-bg-sunken)' }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--color-dashboard-violet-bg)', border: '1px solid var(--color-dashboard-violet-border)' }}>
              <svg className="w-7 h-7" fill="none" stroke="var(--color-dashboard-violet)" viewBox="0 0 24 24">{ICON.quote}</svg>
            </div>
            <p className="font-display font-bold text-base mb-1" style={{ color: 'var(--color-dashboard-text-primary)' }}>No quotations found</p>
            <p className="text-sm max-w-xs mx-auto" style={{ color: 'var(--color-dashboard-text-muted)' }}>
              {activeFilterCount > 0 ? 'Try adjusting your filters to see more results.' : 'Create your first quotation to get started.'}
            </p>
            {activeFilterCount > 0 ? (
              <button onClick={clearAllFilters} className="mt-5 text-sm font-bold px-4 py-2 rounded-full" style={{ color: 'var(--color-dashboard-accent-strong)', background: 'var(--color-dashboard-accent-light)' }}>
                Clear all filters
              </button>
            ) : (
              <button onClick={openCreate} className="ets-btn-primary mt-5 mx-auto" style={{ height: '38px', fontSize: '0.8125rem' }}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.plus}</svg>
                New Quotation
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile */}
            <div className="md:hidden">
              {filtered.map((q) => <QuotationCard key={q.id} q={q} {...handlers} />)}
            </div>

            {/* Desktop */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr style={{ background: 'var(--color-dashboard-bg-sunken)' }}>
                    {['Quote #', 'Client', 'Type', 'Issued', 'Valid Until', 'Amount', 'Status', ''].map((h) => (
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
                  {filtered.map((q, i) => {
                    const expired = isExpiredByDate(q);
                    const av = avatarVarsFor(q.clientName);
                    return (
                      <tr
                        key={q.id}
                        className="transition-colors duration-150 group"
                        style={{
                          borderBottom: '1px solid var(--color-dashboard-border)',
                          borderLeft: expired ? '3px solid var(--color-dashboard-danger)' : '3px solid transparent',
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                      >
                        <td className="px-5 py-4 font-mono text-xs whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-muted)' }}>{q.quotationNumber}</td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 font-bold text-[11px]" style={{ background: av.bg, color: av.fg, border: `1px solid ${av.border}` }}>
                              {initialsOf(q.clientName)}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{q.clientName}</p>
                              {q.clientCompany && <p className="text-xs whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-faint)' }}>{q.clientCompany}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-xs whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-muted)' }}>{TYPE_LABEL[q.quoteType] ?? q.quoteType}</td>
                        <td className="px-5 py-4 text-xs whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-muted)' }}>{formatDate(q.issueDate)}</td>
                        <td
                          className="px-5 py-4 text-xs whitespace-nowrap"
                          style={{ color: expired ? 'var(--color-dashboard-danger)' : 'var(--color-dashboard-text-muted)', fontWeight: expired ? 700 : 400 }}
                        >
                          {expired && '⚠ '}{formatDate(q.validUntil)}
                        </td>
                        <td className="px-5 py-4 font-bold whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-primary)', fontVariantNumeric: 'tabular-nums' }}>{formatMoney(q.totalDue, q.currency)}</td>
                        <td className="px-5 py-4"><StatusBadge status={q.status} /></td>
                        <td className="px-5 py-4"><ActionsMenu quotation={q} {...handlers} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Footer */}
            <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-2" style={{ borderTop: '1px solid var(--color-dashboard-border-soft)', background: 'var(--color-dashboard-bg-sunken)' }}>
              <p className="text-xs" style={{ color: 'var(--color-dashboard-text-faint)' }}>Showing <span className="font-bold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{filtered.length}</span> of {quotations.length} quotations</p>
              <p className="text-xs" style={{ color: 'var(--color-dashboard-text-faint)' }}>
                Total value: <span className="font-bold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{formatMoney(stats.totalValue, stats.currency)}</span>
              </p>
            </div>
          </>
        )}
      </div>

      {/* ── Drawer ── */}
      <QuotationFormDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        quotation={drawerQuotation}
        readOnly={drawerReadOnly}
        onSaved={(saved) => setToast({ type: 'success', message: `${saved.quotationNumber} saved.` })}
      />

      {/* ── Toast ── */}
      {toast && (
        <div
          className="fixed bottom-6 right-6 z-[60] px-4 py-3.5 rounded-xl text-sm font-semibold flex items-center gap-2.5 animate-[slideUp_200ms_ease]"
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
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .scrollbar-none::-webkit-scrollbar { display: none; }
        .scrollbar-none { scrollbar-width: none; }
      `}</style>
    </div>
  );
}