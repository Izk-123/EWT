import { useEffect, useMemo, useState } from 'react';
import {
  useInvoices,
  INVOICE_STATUS,
  ALLOWED_STATUS_TRANSITIONS,
  PAYABLE_STATUSES,
} from '../../context/InvoiceContext';
import { useReceipts } from '../../context/ReceiptContext';
import InvoiceFormDrawer from '../../components/admin/InvoiceFormDrawer';

/* ─────────────────────────────────────────────────────────────────────────
   Tokens
───────────────────────────────────────────────────────────────────────── */

const TONE_VARS = {
  success: { fg: 'var(--color-dashboard-success)', bg: 'var(--color-dashboard-success-bg)', border: 'var(--color-dashboard-success-border)' },
  danger:  { fg: 'var(--color-dashboard-danger)',  bg: 'var(--color-dashboard-danger-bg)',  border: 'var(--color-dashboard-danger-border)' },
  warning: { fg: 'var(--color-dashboard-warning)', bg: 'var(--color-dashboard-warning-bg)', border: 'var(--color-dashboard-warning-border)' },
  neutral: { fg: 'var(--color-dashboard-text-muted)', bg: 'var(--color-dashboard-bg-sunken)', border: 'var(--color-dashboard-border)' },
  sky:     { fg: 'var(--color-dashboard-sky)',     bg: 'var(--color-dashboard-sky-bg)',     border: 'var(--color-dashboard-sky-border)' },
};

const CATEGORY_VARS = {
  teal:   { fg: 'var(--color-dashboard-accent-strong)', bg: 'var(--color-dashboard-accent-light)', border: 'var(--color-dashboard-accent-border)' },
  danger: { fg: 'var(--color-dashboard-danger)', bg: 'var(--color-dashboard-danger-bg)', border: 'var(--color-dashboard-danger-border)' },
  violet: { fg: 'var(--color-dashboard-violet)', bg: 'var(--color-dashboard-violet-bg)', border: 'var(--color-dashboard-violet-border)' },
  sky:    { fg: 'var(--color-dashboard-sky)',    bg: 'var(--color-dashboard-sky-bg)',    border: 'var(--color-dashboard-sky-border)' },
  amber:  { fg: 'var(--color-dashboard-amber)',  bg: 'var(--color-dashboard-amber-bg)',  border: 'var(--color-dashboard-amber-border)' },
};

const STATUS_META = {
  [INVOICE_STATUS.DRAFT]:          { label: 'Draft',          tone: 'neutral' },
  [INVOICE_STATUS.SENT]:           { label: 'Sent',           tone: 'sky' },
  [INVOICE_STATUS.PARTIALLY_PAID]: { label: 'Partially Paid', tone: 'warning' },
  [INVOICE_STATUS.OVERDUE]:        { label: 'Overdue',        tone: 'danger' },
  [INVOICE_STATUS.PAID]:           { label: 'Paid',           tone: 'success' },
  [INVOICE_STATUS.CANCELLED]:      { label: 'Cancelled',      tone: 'neutral' },
};

const STATUS_VERB = {
  sent: 'Mark as Sent',
  overdue: 'Mark Overdue',
  cancelled: 'Cancel Invoice',
};

const ICON = {
  search: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />,
  plus: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />,
  dots: <path d="M12 6a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4z" />,
  invoice: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2M9 12h6M9 16h4" />,
  coins: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 8c-1.11 0-2.08.402-2.599 1M12 8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M12 16c1.11 0 2.08-.402 2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />,
  check: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 12.75l2.25 2.25L15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />,
  clock: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 8v4l2.5 2.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />,
  x: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />,
  sparkle: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 3l1.6 4.8L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.2L12 3zM5 16l.8 2.2L8 19l-2.2.8L5 22l-.8-2.2L2 19l2.2-.8L5 16zm14 0l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />,
  download: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" />,
  eye: <><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></>,
  pencil: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />,
  trash: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M14.74 9l-.346 9m-4.788 0L9.26 9M19.228 5.79l-1.06 14.144A2.25 2.25 0 0115.926 22H8.074a2.25 2.25 0 01-2.242-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .397a48.108 48.108 0 013.478-.397m7.5 0V4.62c0-1.153-.93-2.09-2.083-2.121a51.964 51.964 0 00-3.334 0c-1.153.031-2.083.967-2.083 2.121v.397m7.5 0a48.667 48.667 0 00-7.5 0" />,
  arrowRight: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />,
  cash: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 8c-1.657 0-3 .672-3 1.5S10.343 11 12 11s3 .672 3 1.5-1.343 1.5-3 1.5m0-6V6m0 8v1.5M3 6h18M5 6v12a2 2 0 002 2h10a2 2 0 002-2V6" />,
  fileArrow: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 12h6m-6 4h6M9 8h2M7 4h7l5 5v11a2 2 0 01-2 2H7a2 2 0 01-2-2V6a2 2 0 012-2z" />,
  receipt: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M5.5 2.5h13c.83 0 1.5.67 1.5 1.5v17c0 .83-.67 1.5-1.5 1.5h-13c-.83 0-1.5-.67-1.5-1.5V4c0-.83.67-1.5 1.5-1.5zM8.5 7.5h7M8.5 11.5h7M8.5 15.5h4" />,
};

const ITEM_ICON = {
  Edit: ICON.pencil,
  View: ICON.eye,
  'Record Payment': ICON.cash,
  'Download PDF': ICON.download,
  'Download Receipt PDF': ICON.receipt,
  'Download Receipt Word': ICON.receipt,
  Delete: ICON.trash,
  'Mark as Sent': ICON.arrowRight,
  'Mark Overdue': ICON.clock,
  'Cancel Invoice': ICON.x,
};

/* ─────────────────────────────────────────────────────────────────────────
   Helpers
───────────────────────────────────────────────────────────────────────── */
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

function balanceDue(inv) {
  return Math.round(((Number(inv.totalDue) || 0) - (Number(inv.amountPaid) || 0) + Number.EPSILON) * 100) / 100;
}

function isOverdueByDate(inv) {
  if ([INVOICE_STATUS.PAID, INVOICE_STATUS.CANCELLED].includes(inv.status)) return false;
  const due = new Date(inv.dueDate);
  return !Number.isNaN(due.getTime()) && due < new Date();
}

function initialsOf(name) {
  if (!name) return '—';
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase();
}

const AVATAR_PALETTE = ['teal', 'violet', 'sky', 'amber'];
function avatarVarsFor(name) {
  const code = (name || '').split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return CATEGORY_VARS[AVATAR_PALETTE[code % AVATAR_PALETTE.length]];
}

/* ─────────────────────────────────────────────────────────────────────────
   Status badge
───────────────────────────────────────────────────────────────────────── */
function StatusBadge({ status }) {
  const meta = STATUS_META[status] ?? STATUS_META[INVOICE_STATUS.DRAFT];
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

/* ─────────────────────────────────────────────────────────────────────────
   Payment progress bar
───────────────────────────────────────────────────────────────────────── */
function PaymentBar({ invoice }) {
  const total = Number(invoice.totalDue) || 0;
  const paid = Number(invoice.amountPaid) || 0;
  const pct = total > 0 ? Math.min(100, (paid / total) * 100) : 0;
  if (invoice.status === INVOICE_STATUS.DRAFT || invoice.status === INVOICE_STATUS.CANCELLED) return null;
  return (
    <div className="w-24 h-1.5 rounded-full overflow-hidden mt-1.5" style={{ background: 'var(--color-dashboard-bg-sunken)' }}>
      <div
        className="h-full rounded-full transition-all"
        style={{ width: `${pct}%`, background: pct >= 100 ? 'var(--color-dashboard-success)' : 'var(--color-dashboard-accent)' }}
      />
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Stat card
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
   Record payment modal
───────────────────────────────────────────────────────────────────────── */
function RecordPaymentModal({ invoice, onClose, onRecorded }) {
  const { recordPayment } = useInvoices();
  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState(null);

  if (!invoice) return null;
  const due = balanceDue(invoice);

  const submit = async (e) => {
    e.preventDefault();
    const value = Number(amount);
    if (!value || value <= 0) { setErr('Enter a valid payment amount.'); return; }
    if (value > due) { setErr(`Cannot exceed the outstanding balance of ${formatMoney(due, invoice.currency)}.`); return; }
    setSubmitting(true);
    const result = await recordPayment(invoice.id, value);
    setSubmitting(false);
    if (result.success) {
      onRecorded(result.data);
      onClose();
    } else {
      setErr(result.error);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <form
          onSubmit={submit}
          className="rounded-2xl w-full max-w-sm p-6"
          style={{ background: 'var(--color-dashboard-bg)', boxShadow: 'var(--shadow-dashboard-card-hover)' }}
        >
          <div className="w-11 h-11 rounded-full flex items-center justify-center mb-4" style={{ background: 'var(--color-dashboard-accent-light)' }}>
            <svg className="w-5 h-5" fill="none" stroke="var(--color-dashboard-accent-strong)" viewBox="0 0 24 24">{ICON.cash}</svg>
          </div>
          <h3 className="font-display font-extrabold text-lg mb-1" style={{ color: 'var(--color-dashboard-text-primary)' }}>Record Payment</h3>
          <p className="text-xs mb-5" style={{ color: 'var(--color-dashboard-text-faint)' }}>{invoice.invoiceNumber} · Outstanding {formatMoney(due, invoice.currency)}</p>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>Amount received</span>
            <input
              type="number" step="0.01" min="0" autoFocus
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150"
              style={{ border: '1.5px solid var(--color-dashboard-border)', background: 'var(--color-dashboard-bg-sunken)', color: 'var(--color-dashboard-text-secondary)' }}
              onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--color-dashboard-accent)'; e.currentTarget.style.background = 'var(--color-dashboard-bg)'; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--color-dashboard-border)'; e.currentTarget.style.background = 'var(--color-dashboard-bg-sunken)'; }}
            />
          </label>

          {err && (
            <div className="mt-3 px-3 py-2 rounded-lg text-xs font-medium" style={{ background: 'var(--color-dashboard-danger-bg)', color: 'var(--color-dashboard-danger)', border: '1px solid var(--color-dashboard-danger-border)' }}>
              {err}
            </div>
          )}

          <div className="flex justify-end gap-3 mt-6">
            <button type="button" onClick={onClose}
              className="px-4 py-2.5 rounded-full text-sm font-semibold transition-colors"
              style={{ color: 'var(--color-dashboard-text-muted)' }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}>
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="ets-btn-primary disabled:opacity-60" style={{ height: '42px' }}>
              {submitting ? 'Recording…' : 'Record Payment'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Generate-from-quotation modal
───────────────────────────────────────────────────────────────────────── */
function GenerateFromQuotationModal({ onClose, onGenerated }) {
  const { createInvoiceFromQuotation } = useInvoices();
  const [quotationId, setQuotationId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    
    let idValue = quotationId.trim();
    if (!idValue) {
      setErr('Please enter a quotation ID.');
      return;
    }
    
    const numberMatch = idValue.match(/(\d+)$/);
    let numericId;
    
    if (numberMatch) {
      numericId = parseInt(numberMatch[1], 10);
    } else {
      const allDigits = idValue.replace(/\D/g, '');
      if (allDigits) {
        numericId = parseInt(allDigits, 10);
      } else {
        numericId = parseInt(idValue, 10);
      }
    }
    
    if (isNaN(numericId) || numericId <= 0) {
      setErr('Please enter a valid quotation ID number.');
      return;
    }
    
    if (!dueDate) {
      setErr('Due date is required.');
      return;
    }
    
    setSubmitting(true);
    const result = await createInvoiceFromQuotation(numericId, { dueDate });
    setSubmitting(false);
    if (result.success) {
      onGenerated(result.data);
      onClose();
    } else {
      setErr(result.error);
    }
  };

  const fieldSty = { 
    border: '1.5px solid var(--color-dashboard-border)', 
    background: 'var(--color-dashboard-bg-sunken)', 
    color: 'var(--color-dashboard-text-secondary)' 
  };
  const focusEvt = {
    onFocus: (e) => { 
      e.currentTarget.style.borderColor = 'var(--color-dashboard-accent)'; 
      e.currentTarget.style.background = 'var(--color-dashboard-bg)'; 
    },
    onBlur:  (e) => { 
      e.currentTarget.style.borderColor = 'var(--color-dashboard-border)'; 
      e.currentTarget.style.background = 'var(--color-dashboard-bg-sunken)'; 
    },
  };

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <form onSubmit={submit} className="rounded-2xl w-full max-w-sm p-6" style={{ background: 'var(--color-dashboard-bg)', boxShadow: 'var(--shadow-dashboard-card-hover)' }}>
          <div className="w-11 h-11 rounded-full flex items-center justify-center mb-4" style={{ background: 'var(--color-dashboard-violet-bg)' }}>
            <svg className="w-5 h-5" fill="none" stroke="var(--color-dashboard-violet)" viewBox="0 0 24 24">{ICON.fileArrow}</svg>
          </div>
          <h3 className="font-display font-extrabold text-lg mb-1" style={{ color: 'var(--color-dashboard-text-primary)' }}>Generate from Quotation</h3>
          <p className="text-xs mb-5" style={{ color: 'var(--color-dashboard-text-faint)' }}>
            The quotation must already be in <strong>Accepted</strong> status.
          </p>

          <div className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>Quotation ID</span>
              <input
                type="text"
                autoFocus
                value={quotationId}
                onChange={(e) => setQuotationId(e.target.value)}
                placeholder="e.g. 5, QUO-5, or QUO-2026-00005"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150"
                style={fieldSty} {...focusEvt}
              />
              <span className="text-xs" style={{ color: 'var(--color-dashboard-text-faint)' }}>
                Enter just the number (e.g. 5) or the full ID (e.g. QUO-2026-00005)
              </span>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>Due date</span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150"
                style={fieldSty} {...focusEvt}
              />
            </label>
          </div>

          {err && (
            <div className="mt-3 px-3 py-2 rounded-lg text-xs font-medium" style={{ background: 'var(--color-dashboard-danger-bg)', color: 'var(--color-dashboard-danger)', border: '1px solid var(--color-dashboard-danger-border)' }}>
              {err}
            </div>
          )}

          <div className="flex justify-end gap-3 mt-6">
            <button type="button" onClick={onClose}
              className="px-4 py-2.5 rounded-full text-sm font-semibold transition-colors"
              style={{ color: 'var(--color-dashboard-text-muted)' }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}>
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="ets-btn-primary disabled:opacity-60" style={{ height: '42px' }}>
              {submitting ? 'Generating…' : 'Generate Invoice'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Row actions dropdown
───────────────────────────────────────────────────────────────────────── */
function ActionsMenu({ 
  invoice, 
  onView, 
  onEdit, 
  onStatus, 
  onDelete, 
  onDownload, 
  onDownloadReceipt,
  hasReceipt 
}) {
  const [open, setOpen] = useState(false);
  const allowedNext = ALLOWED_STATUS_TRANSITIONS[invoice.status] ?? [];

  const items = [];
  if (invoice.status === INVOICE_STATUS.DRAFT) {
    items.push({ label: 'Edit', onClick: () => onEdit(invoice) });
  } else {
    items.push({ label: 'View', onClick: () => onView(invoice) });
  }
  if (PAYABLE_STATUSES.includes(invoice.status)) {
    items.push({ label: 'Record Payment', onClick: () => onPay(invoice) });
  }
  allowedNext.forEach((next) => {
    items.push({ label: STATUS_VERB[next] || next, danger: next === 'cancelled', onClick: () => onStatus(invoice, next) });
  });
  items.push({ label: 'Download PDF', onClick: () => onDownload(invoice) });
  
  // Add receipt download options if invoice is paid or partially paid
  if (hasReceipt && (invoice.status === INVOICE_STATUS.PAID || invoice.status === INVOICE_STATUS.PARTIALLY_PAID)) {
    items.push({ label: 'Download Receipt PDF', onClick: () => onDownloadReceipt(invoice, 'pdf') });
    items.push({ label: 'Download Receipt Word', onClick: () => onDownloadReceipt(invoice, 'docx') });
  }
  
  if (invoice.status === INVOICE_STATUS.DRAFT) {
    items.push({ label: 'Delete', danger: true, onClick: () => onDelete(invoice), divider: true });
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
            className="absolute right-0 top-9 z-50 w-52 rounded-xl py-1.5"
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
function InvoiceCard({ inv, hasReceipt, ...handlers }) {
  const overdue = isOverdueByDate(inv);
  const av = avatarVarsFor(inv.clientName);
  return (
    <div
      className="p-4 transition-colors duration-150"
      style={{ borderBottom: '1px solid var(--color-dashboard-border)', borderLeft: overdue ? '3px solid var(--color-dashboard-danger)' : '3px solid transparent' }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-bold text-xs" style={{ background: av.bg, color: av.fg, border: `1px solid ${av.border}` }}>
            {initialsOf(inv.clientName)}
          </div>
          <div className="min-w-0">
            <p className="font-mono text-[11px]" style={{ color: 'var(--color-dashboard-text-faint)' }}>{inv.invoiceNumber}</p>
            <p className="font-semibold text-sm mt-0.5 truncate" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{inv.clientName}</p>
            <p className="text-xs truncate" style={{ color: 'var(--color-dashboard-text-faint)' }}>{inv.clientCompany || '—'}</p>
          </div>
        </div>
        <ActionsMenu invoice={inv} hasReceipt={hasReceipt} {...handlers} />
      </div>
      <div className="flex items-center justify-between mt-3.5">
        <span className="text-xs font-medium" style={{ color: overdue ? 'var(--color-dashboard-danger)' : 'var(--color-dashboard-text-faint)', fontWeight: overdue ? 700 : 500 }}>
          Due {formatDate(inv.dueDate)}
        </span>
        <StatusBadge status={inv.status} />
      </div>
      <div className="flex items-center justify-between mt-3">
        <div>
          <p className="font-bold text-base" style={{ color: 'var(--color-dashboard-text-primary)', fontVariantNumeric: 'tabular-nums' }}>{formatMoney(inv.totalDue, inv.currency)}</p>
          {balanceDue(inv) > 0 && inv.status !== INVOICE_STATUS.DRAFT && (
            <p className="text-xs" style={{ color: 'var(--color-dashboard-amber)' }}>Balance {formatMoney(balanceDue(inv), inv.currency)}</p>
          )}
        </div>
        <PaymentBar invoice={inv} />
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Status filter pills
───────────────────────────────────────────────────────────────────────── */
function StatusPills({ invoices, value, onChange }) {
  const counts = useMemo(() => {
    const c = { '': invoices.length };
    Object.keys(STATUS_META).forEach((k) => { c[k] = invoices.filter((i) => i.status === k).length; });
    return c;
  }, [invoices]);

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
export default function InvoicesPage() {
  const { invoices, loading, error, fetchInvoices, updateStatus, removeInvoice, downloadPdf } = useInvoices();
  const { getReceiptsByInvoice } = useReceipts();

  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState(null);
  const [invoiceReceipts, setInvoiceReceipts] = useState({});

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerInvoice, setDrawerInvoice] = useState(null);
  const [drawerReadOnly, setDrawerReadOnly] = useState(false);
  const [payInvoice, setPayInvoice] = useState(null);
  const [showGenerate, setShowGenerate] = useState(false);

  useEffect(() => { 
    fetchInvoices(); 
  }, [fetchInvoices]);

  // Fetch receipts for paid/partially paid invoices
  useEffect(() => {
    const paidInvoices = invoices.filter(i => 
      i.status === INVOICE_STATUS.PAID || i.status === INVOICE_STATUS.PARTIALLY_PAID
    );
    paidInvoices.forEach(async (invoice) => {
      if (!invoiceReceipts[invoice.id]) {
        const result = await getReceiptsByInvoice(invoice.id);
        if (result.success && result.data.length > 0) {
          setInvoiceReceipts(prev => ({
            ...prev,
            [invoice.id]: result.data
          }));
        }
      }
    });
  }, [invoices, getReceiptsByInvoice]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    return invoices.filter((i) => {
      if (statusFilter && i.status !== statusFilter) return false;
      if (search) {
        const haystack = `${i.invoiceNumber} ${i.clientName} ${i.clientCompany ?? ''}`.toLowerCase();
        if (!haystack.includes(search.toLowerCase())) return false;
      }
      return true;
    });
  }, [invoices, statusFilter, search]);

  const stats = useMemo(() => {
    const outstanding = invoices
      .filter((i) => PAYABLE_STATUSES.includes(i.status))
      .reduce((sum, i) => sum + balanceDue(i), 0);
    const paidValue = invoices
      .filter((i) => i.status === INVOICE_STATUS.PAID)
      .reduce((sum, i) => sum + (Number(i.totalDue) || 0), 0);
    const overdueCount = invoices.filter((i) => i.status === INVOICE_STATUS.OVERDUE || isOverdueByDate(i)).length;
    const currency = invoices[0]?.currency;
    return {
      total: invoices.length,
      outstanding,
      paidValue,
      overdueCount,
      currency,
    };
  }, [invoices]);

  const activeFilterCount = [statusFilter, search].filter(Boolean).length;
  const clearAllFilters = () => { setStatusFilter(''); setSearch(''); };

  const openCreate = () => { setDrawerInvoice(null); setDrawerReadOnly(false); setDrawerOpen(true); };
  const openEdit = (i) => { setDrawerInvoice(i); setDrawerReadOnly(false); setDrawerOpen(true); };
  const openView = (i) => { setDrawerInvoice(i); setDrawerReadOnly(true); setDrawerOpen(true); };

  const handleStatus = async (i, next) => {
    const result = await updateStatus(i.id, next);
    setToast(result.success
      ? { type: 'success', message: `${i.invoiceNumber} marked ${next.replace('_', ' ')}.` }
      : { type: 'error', message: result.error });
  };

  const handleDelete = async (i) => {
    if (!window.confirm(`Delete draft invoice ${i.invoiceNumber}? This cannot be undone.`)) return;
    const result = await removeInvoice(i.id);
    setToast(result.success
      ? { type: 'success', message: `${i.invoiceNumber} deleted.` }
      : { type: 'error', message: result.error });
  };

  const handleDownload = async (i) => {
    const result = await downloadPdf(i.id, `${i.invoiceNumber}.pdf`);
    if (!result.success) setToast({ type: 'error', message: result.error });
  };

  const handleDownloadReceipt = async (invoice, kind) => {
    const receipts = invoiceReceipts[invoice.id];
    if (!receipts || receipts.length === 0) {
      setToast({ type: 'error', message: 'No receipts found for this invoice.' });
      return;
    }
    
    const receipt = receipts[0];
    const extension = kind === 'pdf' ? 'pdf' : 'docx';
    const url = `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/receipts/${receipt.id}/${extension}`;
    
    try {
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        }
      });
      
      if (!response.ok) throw new Error('Download failed');
      
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `receipt-${receipt.receiptNumber}.${extension}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
      setToast({ type: 'success', message: 'Receipt downloaded successfully.' });
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to download receipt.' });
    }
  };

  const hasReceiptForInvoice = (invoice) => {
    const receipts = invoiceReceipts[invoice.id];
    return receipts && receipts.length > 0;
  };

  const handlers = {
    onView: openView,
    onEdit: openEdit,
    onStatus: handleStatus,
    onDelete: handleDelete,
    onDownload: handleDownload,
    onPay: (i) => setPayInvoice(i),
    onDownloadReceipt: handleDownloadReceipt,
  };

  if (error && !loading && invoices.length === 0) {
    return (
      <div className="dashboard-container py-16 text-center">
        <p className="font-semibold text-sm" style={{ color: 'var(--color-dashboard-text-primary)' }}>Couldn't load invoices</p>
        <p className="text-sm mt-1" style={{ color: 'var(--color-dashboard-text-muted)' }}>{error}</p>
        <button onClick={() => fetchInvoices()} className="ets-btn-primary mt-5 mx-auto">Try again</button>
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
            Billing
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl leading-tight" style={{ color: 'var(--color-dashboard-text-primary)' }}>Invoices</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-dashboard-text-muted)' }}>Bill clients, track payments, and stay on top of what's owed</p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowGenerate(true)}
            className="text-sm font-semibold px-4 py-2.5 rounded-full transition-colors duration-150"
            style={{ color: 'var(--color-dashboard-accent-strong)', border: '1.5px solid var(--color-dashboard-accent-border)', background: 'var(--color-dashboard-bg)' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-accent-light)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-bg)'; }}
          >
            From Quotation
          </button>
          <button onClick={openCreate} className="ets-btn-primary" style={{ height: '42px', fontSize: '0.8125rem' }}>
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.plus}</svg>
            New Invoice
          </button>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Invoices" value={stats.total} icon={ICON.invoice} category="violet" loading={loading} />
        <StatCard
          label="Outstanding Balance"
          value={formatMoneyCompact(stats.outstanding, stats.currency)}
          icon={ICON.coins}
          category="amber"
          loading={loading}
          sub="Awaiting payment"
          subTone="warning"
        />
        <StatCard
          label="Paid (all time)"
          value={formatMoneyCompact(stats.paidValue, stats.currency)}
          icon={ICON.check}
          category="teal"
          loading={loading}
          sub="Fully settled"
          subTone="success"
        />
        <StatCard
          label="Overdue"
          value={stats.overdueCount}
          icon={ICON.clock}
          category={stats.overdueCount > 0 ? 'danger' : 'teal'}
          loading={loading}
          sub={stats.overdueCount > 0 ? 'Needs follow-up' : 'All on track'}
          subTone={stats.overdueCount > 0 ? 'danger' : 'success'}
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
              placeholder="Search by client or invoice number…"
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

          {activeFilterCount > 0 && (
            <button
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1 text-xs font-bold px-3 py-2.5 rounded-xl transition-colors duration-150 shrink-0"
              style={{ color: 'var(--color-dashboard-danger)' }}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.x}</svg>
              Clear
            </button>
          )}
        </div>

        <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--color-dashboard-border-soft)' }}>
          <StatusPills invoices={invoices} value={statusFilter} onChange={setStatusFilter} />
        </div>
      </div>

      {/* ── Error banner ── */}
      {error && invoices.length > 0 && (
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
              <svg className="w-7 h-7" fill="none" stroke="var(--color-dashboard-violet)" viewBox="0 0 24 24">{ICON.invoice}</svg>
            </div>
            <p className="font-display font-bold text-base mb-1" style={{ color: 'var(--color-dashboard-text-primary)' }}>No invoices found</p>
            <p className="text-sm max-w-xs mx-auto" style={{ color: 'var(--color-dashboard-text-muted)' }}>
              {activeFilterCount > 0 ? 'Try adjusting your filters to see more results.' : 'Create your first invoice to get started.'}
            </p>
            {activeFilterCount > 0 ? (
              <button onClick={clearAllFilters} className="mt-5 text-sm font-bold px-4 py-2 rounded-full" style={{ color: 'var(--color-dashboard-accent-strong)', background: 'var(--color-dashboard-accent-light)' }}>
                Clear all filters
              </button>
            ) : (
              <button onClick={openCreate} className="ets-btn-primary mt-5 mx-auto" style={{ height: '38px', fontSize: '0.8125rem' }}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.plus}</svg>
                New Invoice
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile */}
            <div className="md:hidden">
              {filtered.map((i) => (
                <InvoiceCard 
                  key={i.id} 
                  inv={i} 
                  hasReceipt={hasReceiptForInvoice(i)}
                  {...handlers} 
                />
              ))}
            </div>

            {/* Desktop */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr style={{ background: 'var(--color-dashboard-bg-sunken)' }}>
                    {['Invoice #', 'Client', 'Issued', 'Due Date', 'Amount', 'Balance', 'Status', ''].map((h) => (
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
                  {filtered.map((i) => {
                    const overdue = isOverdueByDate(i);
                    const bal = balanceDue(i);
                    const av = avatarVarsFor(i.clientName);
                    return (
                      <tr
                        key={i.id}
                        className="transition-colors duration-150"
                        style={{
                          borderBottom: '1px solid var(--color-dashboard-border)',
                          borderLeft: overdue ? '3px solid var(--color-dashboard-danger)' : '3px solid transparent',
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                      >
                        <td className="px-5 py-4 font-mono text-xs whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-muted)' }}>{i.invoiceNumber}</td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 font-bold text-[11px]" style={{ background: av.bg, color: av.fg, border: `1px solid ${av.border}` }}>
                              {initialsOf(i.clientName)}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{i.clientName}</p>
                              {i.clientCompany && <p className="text-xs whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-faint)' }}>{i.clientCompany}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-xs whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-muted)' }}>{formatDate(i.issueDate)}</td>
                        <td
                          className="px-5 py-4 text-xs whitespace-nowrap"
                          style={{ color: overdue ? 'var(--color-dashboard-danger)' : 'var(--color-dashboard-text-muted)', fontWeight: overdue ? 700 : 400 }}
                        >
                          {overdue && '⚠ '}{formatDate(i.dueDate)}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <p className="font-bold" style={{ color: 'var(--color-dashboard-text-primary)', fontVariantNumeric: 'tabular-nums' }}>{formatMoney(i.totalDue, i.currency)}</p>
                          <PaymentBar invoice={i} />
                        </td>
                        <td
                          className="px-5 py-4 whitespace-nowrap font-semibold"
                          style={{ color: bal > 0 ? 'var(--color-dashboard-amber)' : 'var(--color-dashboard-text-faint)', fontVariantNumeric: 'tabular-nums' }}
                        >
                          {i.status === INVOICE_STATUS.DRAFT ? '—' : formatMoney(bal, i.currency)}
                        </td>
                        <td className="px-5 py-4"><StatusBadge status={i.status} /></td>
                        <td className="px-5 py-4">
                          <ActionsMenu 
                            invoice={i} 
                            hasReceipt={hasReceiptForInvoice(i)}
                            {...handlers} 
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Footer */}
            <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-2" style={{ borderTop: '1px solid var(--color-dashboard-border-soft)', background: 'var(--color-dashboard-bg-sunken)' }}>
              <p className="text-xs" style={{ color: 'var(--color-dashboard-text-faint)' }}>Showing <span className="font-bold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{filtered.length}</span> of {invoices.length} invoices</p>
              <p className="text-xs" style={{ color: 'var(--color-dashboard-text-faint)' }}>
                Outstanding: <span className="font-bold" style={{ color: 'var(--color-dashboard-amber)' }}>{formatMoney(stats.outstanding, stats.currency)}</span>
              </p>
            </div>
          </>
        )}
      </div>

      {/* ── Drawer ── */}
      <InvoiceFormDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        invoice={drawerInvoice}
        readOnly={drawerReadOnly}
        onSaved={(saved) => setToast({ type: 'success', message: `${saved.invoiceNumber} saved.` })}
      />

      {/* ── Record payment modal ── */}
      {payInvoice && (
        <RecordPaymentModal
          invoice={payInvoice}
          onClose={() => setPayInvoice(null)}
          onRecorded={(saved) => setToast({ type: 'success', message: `Payment recorded on ${saved.invoiceNumber}.` })}
        />
      )}

      {/* ── Generate-from-quotation modal ── */}
      {showGenerate && (
        <GenerateFromQuotationModal
          onClose={() => setShowGenerate(false)}
          onGenerated={(saved) => setToast({ type: 'success', message: `${saved.invoiceNumber} generated.` })}
        />
      )}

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