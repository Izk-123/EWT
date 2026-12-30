import { useEffect, useMemo, useState } from 'react';
import { useReceipts, RECEIPT_STATUS } from '../../context/ReceiptContext';
import { useAuth } from '../../context/AuthContext';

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
  [RECEIPT_STATUS.DRAFT]:  { label: 'Draft',  tone: 'neutral' },
  [RECEIPT_STATUS.ISSUED]: { label: 'Issued', tone: 'success' },
};

const ICON = {
  search:   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />,
  dots:     <path d="M12 6a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4z" />,
  receipt:  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M5.5 2.5h13c.83 0 1.5.67 1.5 1.5v17c0 .83-.67 1.5-1.5 1.5h-13c-.83 0-1.5-.67-1.5-1.5V4c0-.83.67-1.5 1.5-1.5zM8.5 7.5h7M8.5 11.5h7M8.5 15.5h4" />,
  coins:    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 8c-1.11 0-2.08.402-2.599 1M12 8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M12 16c1.11 0 2.08-.402 2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />,
  check:    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 12.75l2.25 2.25L15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />,
  pencilOff:<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 8v4l2.5 2.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />,
  x:        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />,
  sparkle:  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 3l1.6 4.8L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.2L12 3zM5 16l.8 2.2L8 19l-2.2.8L5 22l-.8-2.2L2 19l2.2-.8L5 16zm14 0l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />,
  download: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" />,
  eye:      <><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></>,
  pencil:   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />,
  trash:    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M14.74 9l-.346 9m-4.788 0L9.26 9M19.228 5.79l-1.06 14.144A2.25 2.25 0 0115.926 22H8.074a2.25 2.25 0 01-2.242-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .397a48.108 48.108 0 013.478-.397m7.5 0V4.62c0-1.153-.93-2.09-2.083-2.121a51.964 51.964 0 00-3.334 0c-1.153.031-2.083.967-2.083 2.121v.397m7.5 0a48.667 48.667 0 00-7.5 0" />,
  arrowRight: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />,
  plus:     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />,
  invoiceLink: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />,
};

const ITEM_ICON = {
  View: ICON.eye,
  Edit: ICON.pencil,
  'Mark as Issued': ICON.arrowRight,
  'Download PDF': ICON.download,
  'Download Word': ICON.download,
  Delete: ICON.trash,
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

const emptyItem = () => ({ description: '', quantity: 1, unit: 'unit', unitPrice: 0 });

/* ─────────────────────────────────────────────────────────────────────────
   Status badge
───────────────────────────────────────────────────────────────────────── */
function StatusBadge({ status }) {
  const meta = STATUS_META[status] ?? STATUS_META[RECEIPT_STATUS.DRAFT];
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
   View receipt modal
───────────────────────────────────────────────────────────────────────── */
function ViewReceiptModal({ receipt, onClose }) {
  if (!receipt) return null;
  const sorted = [...(receipt.items ?? [])].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-6"
          style={{ background: 'var(--color-dashboard-bg)', boxShadow: 'var(--shadow-dashboard-card-hover)' }}
        >
          <div className="flex items-start justify-between mb-5">
            <div>
              <p className="font-mono text-xs" style={{ color: 'var(--color-dashboard-text-faint)' }}>{receipt.receiptNumber}</p>
              <h3 className="font-display font-extrabold text-lg mt-0.5" style={{ color: 'var(--color-dashboard-text-primary)' }}>{receipt.billedTo}</h3>
              {receipt.billedToAddress && <p className="text-xs mt-0.5" style={{ color: 'var(--color-dashboard-text-faint)' }}>{receipt.billedToAddress}</p>}
            </div>
            <StatusBadge status={receipt.status} />
          </div>

          {receipt.invoiceReference && (
            <div
              className="flex items-center gap-2 text-xs font-semibold px-3 py-2 rounded-lg mb-4"
              style={{ background: 'var(--color-dashboard-sky-bg)', color: 'var(--color-dashboard-sky)', border: '1px solid var(--color-dashboard-sky-border)' }}
            >
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.invoiceLink}</svg>
              {receipt.invoiceReference}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 mb-5 text-xs">
            <div>
              <p className="font-bold uppercase mb-0.5" style={{ color: 'var(--color-dashboard-text-faint)', letterSpacing: 'var(--letter-spacing-wide)' }}>Arrive</p>
              <p style={{ color: 'var(--color-dashboard-text-secondary)' }}>{receipt.arriveDate || '—'}</p>
            </div>
            <div>
              <p className="font-bold uppercase mb-0.5" style={{ color: 'var(--color-dashboard-text-faint)', letterSpacing: 'var(--letter-spacing-wide)' }}>Depart</p>
              <p style={{ color: 'var(--color-dashboard-text-secondary)' }}>{receipt.departDate || '—'}</p>
            </div>
            <div>
              <p className="font-bold uppercase mb-0.5" style={{ color: 'var(--color-dashboard-text-faint)', letterSpacing: 'var(--letter-spacing-wide)' }}>Payment method</p>
              <p style={{ color: 'var(--color-dashboard-text-secondary)' }}>{receipt.paymentMethod || '—'}</p>
            </div>
            <div>
              <p className="font-bold uppercase mb-0.5" style={{ color: 'var(--color-dashboard-text-faint)', letterSpacing: 'var(--letter-spacing-wide)' }}>Transaction ID</p>
              <p style={{ color: 'var(--color-dashboard-text-secondary)' }}>{receipt.transactionId || '—'}</p>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden mb-5" style={{ border: '1px solid var(--color-dashboard-border)' }}>
            <table className="w-full text-xs">
              <thead>
                <tr style={{ background: 'var(--color-dashboard-bg-sunken)' }}>
                  <th className="text-left font-bold uppercase px-3 py-2" style={{ color: 'var(--color-dashboard-text-faint)' }}>Description</th>
                  <th className="text-right font-bold uppercase px-3 py-2" style={{ color: 'var(--color-dashboard-text-faint)' }}>Qty</th>
                  <th className="text-right font-bold uppercase px-3 py-2" style={{ color: 'var(--color-dashboard-text-faint)' }}>Unit price</th>
                  <th className="text-right font-bold uppercase px-3 py-2" style={{ color: 'var(--color-dashboard-text-faint)' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((item) => (
                  <tr key={item.id} style={{ borderTop: '1px solid var(--color-dashboard-border-soft)' }}>
                    <td className="px-3 py-2" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{item.description}</td>
                    <td className="px-3 py-2 text-right" style={{ color: 'var(--color-dashboard-text-muted)' }}>{item.quantity} {item.unit}</td>
                    <td className="px-3 py-2 text-right" style={{ color: 'var(--color-dashboard-text-muted)', fontVariantNumeric: 'tabular-nums' }}>{formatMoney(item.unitPrice, '')}</td>
                    <td className="px-3 py-2 text-right font-semibold" style={{ color: 'var(--color-dashboard-text-primary)', fontVariantNumeric: 'tabular-nums' }}>{formatMoney(item.lineTotal, '')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-1.5 text-xs mb-5 ml-auto max-w-[220px]">
            <div className="flex justify-between"><span style={{ color: 'var(--color-dashboard-text-faint)' }}>Amount received</span><span className="font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{formatMoney(receipt.amountReceived, receipt.currency)}</span></div>
            {receipt.discount > 0 && (
              <div className="flex justify-between"><span style={{ color: 'var(--color-dashboard-text-faint)' }}>Discount</span><span className="font-semibold" style={{ color: 'var(--color-dashboard-danger)' }}>-{formatMoney(receipt.discount, receipt.currency)}</span></div>
            )}
            <div className="flex justify-between"><span style={{ color: 'var(--color-dashboard-text-faint)' }}>Tax ({Number(receipt.taxPercent)}%)</span><span className="font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{formatMoney(receipt.taxAmount, receipt.currency)}</span></div>
            <div className="flex justify-between pt-1.5 mt-1" style={{ borderTop: '1px solid var(--color-dashboard-border)' }}>
              <span className="font-bold" style={{ color: 'var(--color-dashboard-text-primary)' }}>Total</span>
              <span className="font-bold" style={{ color: 'var(--color-dashboard-accent-strong)', fontVariantNumeric: 'tabular-nums' }}>{formatMoney(receipt.totalAmount, receipt.currency)}</span>
            </div>
          </div>

          {receipt.notes && (
            <p className="text-xs mb-5 px-3 py-2.5 rounded-lg" style={{ background: 'var(--color-dashboard-bg-sunken)', color: 'var(--color-dashboard-text-muted)' }}>
              {receipt.notes}
            </p>
          )}

          <div className="flex items-center justify-between text-xs pt-4" style={{ borderTop: '1px solid var(--color-dashboard-border-soft)', color: 'var(--color-dashboard-text-faint)' }}>
            <span>{receipt.preparedByName ? `Prepared by ${receipt.preparedByName}${receipt.preparedByTitle ? `, ${receipt.preparedByTitle}` : ''}` : ''}</span>
            <span>{formatDate(receipt.createdAt)}</span>
          </div>

          <button
            onClick={onClose}
            className="w-full mt-5 px-4 py-2.5 rounded-full text-sm font-semibold transition-colors"
            style={{ color: 'var(--color-dashboard-text-muted)', border: '1.5px solid var(--color-dashboard-border)' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
          >
            Close
          </button>
        </div>
      </div>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Edit / create receipt drawer (drafts only, or blank for manual creation)
───────────────────────────────────────────────────────────────────────── */
function ReceiptFormDrawer({ open, onClose, receipt, onSaved }) {
  const { createReceipt, updateReceipt } = useReceipts();
  const isEdit = !!receipt;

  const [form, setForm] = useState(() => blankForm(receipt));
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState(null);

  useEffect(() => { setForm(blankForm(receipt)); setErr(null); }, [receipt, open]);

  function blankForm(r) {
    if (!r) {
      return {
        billedTo: '', billedToAddress: '', arriveDate: '', departDate: '',
        paymentMethod: '', transactionId: '', currency: 'MWK',
        amountReceived: '', discount: '0', taxPercent: '20',
        preparedByName: '', preparedByTitle: '', notes: '',
        items: [emptyItem()],
      };
    }
    return {
      billedTo: r.billedTo || '',
      billedToAddress: r.billedToAddress || '',
      arriveDate: r.arriveDate || '',
      departDate: r.departDate || '',
      paymentMethod: r.paymentMethod || '',
      transactionId: r.transactionId || '',
      currency: r.currency || 'MWK',
      amountReceived: String(r.amountReceived ?? ''),
      discount: String(r.discount ?? 0),
      taxPercent: String(r.taxPercent ?? 20),
      preparedByName: r.preparedByName || '',
      preparedByTitle: r.preparedByTitle || '',
      notes: r.notes || '',
      items: (r.items?.length ? [...r.items].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)) : [emptyItem()])
        .map((i) => ({ description: i.description, quantity: i.quantity, unit: i.unit || 'unit', unitPrice: i.unitPrice })),
    };
  }

  if (!open) return null;

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const setItem = (idx, key, value) => setForm((f) => ({ ...f, items: f.items.map((it, i) => (i === idx ? { ...it, [key]: value } : it)) }));
  const addItem = () => setForm((f) => ({ ...f, items: [...f.items, emptyItem()] }));
  const removeItem = (idx) => setForm((f) => ({ ...f, items: f.items.length > 1 ? f.items.filter((_, i) => i !== idx) : f.items }));

  const fieldSty = { border: '1.5px solid var(--color-dashboard-border)', background: 'var(--color-dashboard-bg-sunken)', color: 'var(--color-dashboard-text-secondary)' };
  const focusEvt = {
    onFocus: (e) => { e.currentTarget.style.borderColor = 'var(--color-dashboard-accent)'; e.currentTarget.style.background = 'var(--color-dashboard-bg)'; },
    onBlur:  (e) => { e.currentTarget.style.borderColor = 'var(--color-dashboard-border)'; e.currentTarget.style.background = 'var(--color-dashboard-bg-sunken)'; },
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.billedTo.trim()) { setErr('Billed-to name is required.'); return; }
    if (!form.amountReceived || Number(form.amountReceived) <= 0) { setErr('Enter a valid amount received.'); return; }
    if (form.items.some((it) => !it.description.trim() || Number(it.quantity) <= 0 || Number(it.unitPrice) < 0)) {
      setErr('Each line item needs a description, a quantity greater than 0, and a valid unit price.');
      return;
    }

    const dto = {
      billedTo: form.billedTo.trim(),
      billedToAddress: form.billedToAddress || undefined,
      arriveDate: form.arriveDate || undefined,
      departDate: form.departDate || undefined,
      paymentMethod: form.paymentMethod || undefined,
      transactionId: form.transactionId || undefined,
      currency: form.currency || 'MWK',
      amountReceived: Number(form.amountReceived),
      discount: Number(form.discount) || 0,
      taxPercent: Number(form.taxPercent),
      preparedByName: form.preparedByName || undefined,
      preparedByTitle: form.preparedByTitle || undefined,
      notes: form.notes || undefined,
      items: form.items.map((it) => ({
        description: it.description.trim(),
        quantity: Number(it.quantity),
        unit: it.unit || 'unit',
        unitPrice: Number(it.unitPrice),
      })),
    };

    setSubmitting(true);
    const result = isEdit ? await updateReceipt(receipt.id, dto) : await createReceipt(dto);
    setSubmitting(false);
    if (result.success) {
      onSaved(result.data);
      onClose();
    } else {
      setErr(result.error);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] max-w-full overflow-y-auto" style={{ background: 'var(--color-dashboard-bg)', boxShadow: 'var(--shadow-dashboard-card-hover)' }}>
        <form onSubmit={submit} className="p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-extrabold text-lg" style={{ color: 'var(--color-dashboard-text-primary)' }}>
              {isEdit ? `Edit ${receipt.receiptNumber}` : 'New Receipt'}
            </h3>
            <button type="button" onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg" style={{ color: 'var(--color-dashboard-text-faint)' }}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.x}</svg>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="col-span-2 flex flex-col gap-1.5">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>Billed to</span>
              <input value={form.billedTo} onChange={(e) => set('billedTo', e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150" style={fieldSty} {...focusEvt} />
            </label>
            <label className="col-span-2 flex flex-col gap-1.5">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>Billed-to address</span>
              <textarea rows={2} value={form.billedToAddress} onChange={(e) => set('billedToAddress', e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none resize-none transition-colors duration-150" style={fieldSty} {...focusEvt} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>Arrive date</span>
              <input value={form.arriveDate} onChange={(e) => set('arriveDate', e.target.value)} placeholder="27 APRIL 2026" className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150" style={fieldSty} {...focusEvt} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>Depart date</span>
              <input value={form.departDate} onChange={(e) => set('departDate', e.target.value)} placeholder="27 APRIL 2026" className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150" style={fieldSty} {...focusEvt} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>Payment method</span>
              <input value={form.paymentMethod} onChange={(e) => set('paymentMethod', e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150" style={fieldSty} {...focusEvt} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>Transaction ID</span>
              <input value={form.transactionId} onChange={(e) => set('transactionId', e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150" style={fieldSty} {...focusEvt} />
            </label>
          </div>

          {/* Line items */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase" style={{ color: 'var(--color-dashboard-text-faint)', letterSpacing: 'var(--letter-spacing-wide)' }}>Line items</span>
              <button type="button" onClick={addItem} className="text-xs font-bold inline-flex items-center gap-1" style={{ color: 'var(--color-dashboard-accent-strong)' }}>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.plus}</svg>
                Add item
              </button>
            </div>
            <div className="flex flex-col gap-3">
              {form.items.map((item, idx) => (
                <div key={idx} className="p-3 rounded-lg flex flex-col gap-2" style={{ background: 'var(--color-dashboard-bg-sunken)', border: '1px solid var(--color-dashboard-border-soft)' }}>
                  <div className="flex items-center gap-2">
                    <input
                      value={item.description}
                      onChange={(e) => setItem(idx, 'description', e.target.value)}
                      placeholder="Description"
                      className="flex-1 min-w-0 px-2.5 py-2 text-xs rounded-md outline-none"
                      style={{ border: '1px solid var(--color-dashboard-border)', background: 'var(--color-dashboard-bg)', color: 'var(--color-dashboard-text-secondary)' }}
                    />
                    {form.items.length > 1 && (
                      <button type="button" onClick={() => removeItem(idx)} className="w-7 h-7 shrink-0 flex items-center justify-center rounded-md" style={{ color: 'var(--color-dashboard-danger)' }}>
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.trash}</svg>
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input type="number" min="0" step="0.01" value={item.quantity} onChange={(e) => setItem(idx, 'quantity', e.target.value)} placeholder="Qty"
                      className="px-2.5 py-2 text-xs rounded-md outline-none" style={{ border: '1px solid var(--color-dashboard-border)', background: 'var(--color-dashboard-bg)', color: 'var(--color-dashboard-text-secondary)' }} />
                    <input value={item.unit} onChange={(e) => setItem(idx, 'unit', e.target.value)} placeholder="Unit"
                      className="px-2.5 py-2 text-xs rounded-md outline-none" style={{ border: '1px solid var(--color-dashboard-border)', background: 'var(--color-dashboard-bg)', color: 'var(--color-dashboard-text-secondary)' }} />
                    <input type="number" min="0" step="0.01" value={item.unitPrice} onChange={(e) => setItem(idx, 'unitPrice', e.target.value)} placeholder="Unit price"
                      className="px-2.5 py-2 text-xs rounded-md outline-none" style={{ border: '1px solid var(--color-dashboard-border)', background: 'var(--color-dashboard-bg)', color: 'var(--color-dashboard-text-secondary)' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>Amount received</span>
              <input type="number" min="0" step="0.01" value={form.amountReceived} onChange={(e) => set('amountReceived', e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150" style={fieldSty} {...focusEvt} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>Currency</span>
              <input value={form.currency} onChange={(e) => set('currency', e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150" style={fieldSty} {...focusEvt} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>Discount</span>
              <input type="number" min="0" step="0.01" value={form.discount} onChange={(e) => set('discount', e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150" style={fieldSty} {...focusEvt} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>Tax %</span>
              <input type="number" min="0" max="100" step="0.01" value={form.taxPercent} onChange={(e) => set('taxPercent', e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150" style={fieldSty} {...focusEvt} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>Prepared by</span>
              <input value={form.preparedByName} onChange={(e) => set('preparedByName', e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150" style={fieldSty} {...focusEvt} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>Title</span>
              <input value={form.preparedByTitle} onChange={(e) => set('preparedByTitle', e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150" style={fieldSty} {...focusEvt} />
            </label>
            <label className="col-span-2 flex flex-col gap-1.5">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>Notes</span>
              <textarea rows={2} value={form.notes} onChange={(e) => set('notes', e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none resize-none transition-colors duration-150" style={fieldSty} {...focusEvt} />
            </label>
          </div>

          {err && (
            <div className="px-3 py-2 rounded-lg text-xs font-medium" style={{ background: 'var(--color-dashboard-danger-bg)', color: 'var(--color-dashboard-danger)', border: '1px solid var(--color-dashboard-danger-border)' }}>
              {err}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2 pb-4">
            <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-full text-sm font-semibold" style={{ color: 'var(--color-dashboard-text-muted)' }}>
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="ets-btn-primary disabled:opacity-60" style={{ height: '42px' }}>
              {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create Receipt'}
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
function ActionsMenu({ receipt, isAdmin, onView, onEdit, onIssue, onDownloadPdf, onDownloadDocx, onDelete }) {
  const [open, setOpen] = useState(false);
  const isDraft = receipt.status === RECEIPT_STATUS.DRAFT;

  const items = [
    { label: 'View', onClick: () => onView(receipt) },
  ];
  if (isDraft) items.push({ label: 'Edit', onClick: () => onEdit(receipt) });
  if (isDraft) items.push({ label: 'Mark as Issued', onClick: () => onIssue(receipt) });
  items.push({ label: 'Download PDF', onClick: () => onDownloadPdf(receipt) });
  items.push({ label: 'Download Word', onClick: () => onDownloadDocx(receipt) });
  if (isAdmin) items.push({ label: 'Delete', danger: true, divider: true, onClick: () => onDelete(receipt) });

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
          <div className="absolute right-0 top-9 z-50 w-52 rounded-xl py-1.5" style={{ background: 'var(--color-dashboard-bg)', border: '1px solid var(--color-dashboard-border)', boxShadow: 'var(--shadow-dashboard-card-hover)' }}>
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
                  {ITEM_ICON[it.label] && <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ITEM_ICON[it.label]}</svg>}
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
function ReceiptCard({ r, isAdmin, ...handlers }) {
  const av = avatarVarsFor(r.billedTo);
  return (
    <div className="p-4" style={{ borderBottom: '1px solid var(--color-dashboard-border)' }}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-bold text-xs" style={{ background: av.bg, color: av.fg, border: `1px solid ${av.border}` }}>
            {initialsOf(r.billedTo)}
          </div>
          <div className="min-w-0">
            <p className="font-mono text-[11px]" style={{ color: 'var(--color-dashboard-text-faint)' }}>{r.receiptNumber}</p>
            <p className="font-semibold text-sm mt-0.5 truncate" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{r.billedTo}</p>
            {r.invoiceReference && <p className="text-xs truncate" style={{ color: 'var(--color-dashboard-text-faint)' }}>{r.invoiceReference}</p>}
          </div>
        </div>
        <ActionsMenu receipt={r} isAdmin={isAdmin} {...handlers} />
      </div>
      <div className="flex items-center justify-between mt-3.5">
        <span className="text-xs font-medium" style={{ color: 'var(--color-dashboard-text-faint)' }}>{formatDate(r.createdAt)}</span>
        <StatusBadge status={r.status} />
      </div>
      <p className="font-bold text-base mt-2" style={{ color: 'var(--color-dashboard-text-primary)', fontVariantNumeric: 'tabular-nums' }}>{formatMoney(r.totalAmount, r.currency)}</p>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Status filter pills
───────────────────────────────────────────────────────────────────────── */
function StatusPills({ receipts, value, onChange }) {
  const counts = useMemo(() => {
    const c = { '': receipts.length };
    Object.keys(STATUS_META).forEach((k) => { c[k] = receipts.filter((r) => r.status === k).length; });
    return c;
  }, [receipts]);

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
            <span className="text-[10px] font-extrabold px-1.5 py-px rounded-full" style={{ background: active ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.06)', color: active ? '#fff' : t.fg }}>
              {counts[p.key] ?? 0}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ─── Main page ─── */
export default function ReceiptsPage() {
  const { receipts, loading, error, fetchReceipts, updateReceipt, deleteReceipt, downloadReceiptPdf, downloadReceiptDocx } = useReceipts();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState(null);

  const [viewReceipt, setViewReceipt] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerReceipt, setDrawerReceipt] = useState(null);

  useEffect(() => { fetchReceipts(); }, [fetchReceipts]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    return receipts.filter((r) => {
      if (statusFilter && r.status !== statusFilter) return false;
      if (search) {
        const haystack = `${r.receiptNumber} ${r.billedTo} ${r.invoiceReference ?? ''} ${r.transactionId ?? ''}`.toLowerCase();
        if (!haystack.includes(search.toLowerCase())) return false;
      }
      return true;
    });
  }, [receipts, statusFilter, search]);

  const stats = useMemo(() => {
    const issued = receipts.filter((r) => r.status === RECEIPT_STATUS.ISSUED);
    const drafts = receipts.filter((r) => r.status === RECEIPT_STATUS.DRAFT);
    const totalReceived = issued.reduce((sum, r) => sum + (Number(r.totalAmount) || 0), 0);
    const currency = receipts[0]?.currency;
    return { total: receipts.length, issuedCount: issued.length, draftCount: drafts.length, totalReceived, currency };
  }, [receipts]);

  const activeFilterCount = [statusFilter, search].filter(Boolean).length;
  const clearAllFilters = () => { setStatusFilter(''); setSearch(''); };

  const openView = (r) => setViewReceipt(r);
  const openEdit = (r) => { setDrawerReceipt(r); setDrawerOpen(true); };
  const openCreate = () => { setDrawerReceipt(null); setDrawerOpen(true); };

  const handleIssue = async (r) => {
    const result = await updateReceipt(r.id, { status: RECEIPT_STATUS.ISSUED });
    setToast(result.success
      ? { type: 'success', message: `${r.receiptNumber} marked as issued.` }
      : { type: 'error', message: result.error });
  };

  const handleDelete = async (r) => {
    if (!window.confirm(`Delete receipt ${r.receiptNumber}? This cannot be undone.`)) return;
    const result = await deleteReceipt(r.id);
    setToast(result.success
      ? { type: 'success', message: `${r.receiptNumber} deleted.` }
      : { type: 'error', message: result.error });
  };

  const handleDownloadPdf = async (r) => {
    const result = await downloadReceiptPdf(r.id, `${r.receiptNumber}.pdf`);
    if (!result.success) setToast({ type: 'error', message: result.error });
  };

  const handleDownloadDocx = async (r) => {
    const result = await downloadReceiptDocx(r.id, `${r.receiptNumber}.docx`);
    if (!result.success) setToast({ type: 'error', message: result.error });
  };

  const handlers = {
    onView: openView,
    onEdit: openEdit,
    onIssue: handleIssue,
    onDownloadPdf: handleDownloadPdf,
    onDownloadDocx: handleDownloadDocx,
    onDelete: handleDelete,
  };

  if (error && !loading && receipts.length === 0) {
    return (
      <div className="dashboard-container py-16 text-center">
        <p className="font-semibold text-sm" style={{ color: 'var(--color-dashboard-text-primary)' }}>Couldn't load receipts</p>
        <p className="text-sm mt-1" style={{ color: 'var(--color-dashboard-text-muted)' }}>{error}</p>
        <button onClick={() => fetchReceipts()} className="ets-btn-primary mt-5 mx-auto">Try again</button>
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
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl leading-tight" style={{ color: 'var(--color-dashboard-text-primary)' }}>Receipts</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-dashboard-text-muted)' }}>Payment receipts issued to clients, auto-generated or created manually</p>
        </div>
        <button onClick={openCreate} className="ets-btn-primary" style={{ height: '42px', fontSize: '0.8125rem' }}>
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.plus}</svg>
          New Receipt
        </button>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Receipts" value={stats.total} icon={ICON.receipt} category="violet" loading={loading} />
        <StatCard
          label="Total Received"
          value={formatMoneyCompact(stats.totalReceived, stats.currency)}
          icon={ICON.coins}
          category="teal"
          loading={loading}
          sub="Issued receipts"
          subTone="success"
        />
        <StatCard label="Issued" value={stats.issuedCount} icon={ICON.check} category="teal" loading={loading} sub="Confirmed" subTone="success" />
        <StatCard label="Drafts" value={stats.draftCount} icon={ICON.pencilOff} category={stats.draftCount > 0 ? 'amber' : 'teal'} loading={loading} sub={stats.draftCount > 0 ? 'Needs finalizing' : 'All clear'} subTone={stats.draftCount > 0 ? 'warning' : 'success'} />
      </div>

      {/* ── Filters ── */}
      <div className="dashboard-card p-4 sm:p-5 mb-5">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1 min-w-0">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" fill="none" stroke="var(--color-dashboard-text-faint)" viewBox="0 0 24 24">{ICON.search}</svg>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by client, receipt #, or invoice reference…"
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
            <button onClick={clearAllFilters} className="inline-flex items-center gap-1 text-xs font-bold px-3 py-2.5 rounded-xl transition-colors duration-150 shrink-0" style={{ color: 'var(--color-dashboard-danger)' }}>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.x}</svg>
              Clear
            </button>
          )}
        </div>

        <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--color-dashboard-border-soft)' }}>
          <StatusPills receipts={receipts} value={statusFilter} onChange={setStatusFilter} />
        </div>
      </div>

      {/* ── Error banner ── */}
      {error && receipts.length > 0 && (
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
              <svg className="w-7 h-7" fill="none" stroke="var(--color-dashboard-violet)" viewBox="0 0 24 24">{ICON.receipt}</svg>
            </div>
            <p className="font-display font-bold text-base mb-1" style={{ color: 'var(--color-dashboard-text-primary)' }}>No receipts found</p>
            <p className="text-sm max-w-xs mx-auto" style={{ color: 'var(--color-dashboard-text-muted)' }}>
              {activeFilterCount > 0 ? 'Try adjusting your filters to see more results.' : 'Receipts appear here automatically when payments are recorded, or you can create one manually.'}
            </p>
            {activeFilterCount > 0 ? (
              <button onClick={clearAllFilters} className="mt-5 text-sm font-bold px-4 py-2 rounded-full" style={{ color: 'var(--color-dashboard-accent-strong)', background: 'var(--color-dashboard-accent-light)' }}>
                Clear all filters
              </button>
            ) : (
              <button onClick={openCreate} className="ets-btn-primary mt-5 mx-auto" style={{ height: '38px', fontSize: '0.8125rem' }}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.plus}</svg>
                New Receipt
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile */}
            <div className="md:hidden">
              {filtered.map((r) => (
                <ReceiptCard key={r.id} r={r} isAdmin={isAdmin} {...handlers} />
              ))}
            </div>

            {/* Desktop */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr style={{ background: 'var(--color-dashboard-bg-sunken)' }}>
                    {['Receipt #', 'Billed To', 'Invoice Ref', 'Date', 'Amount', 'Status', ''].map((h) => (
                      <th key={h} className="text-left text-[11px] font-bold uppercase px-5 py-3.5 whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-faint)', letterSpacing: 'var(--letter-spacing-wider)', borderBottom: '1px solid var(--color-dashboard-border)' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r) => {
                    const av = avatarVarsFor(r.billedTo);
                    return (
                      <tr
                        key={r.id}
                        className="transition-colors duration-150"
                        style={{ borderBottom: '1px solid var(--color-dashboard-border)' }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                      >
                        <td className="px-5 py-4 font-mono text-xs whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-muted)' }}>{r.receiptNumber}</td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 font-bold text-[11px]" style={{ background: av.bg, color: av.fg, border: `1px solid ${av.border}` }}>
                              {initialsOf(r.billedTo)}
                            </div>
                            <p className="font-semibold whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{r.billedTo}</p>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-xs whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-muted)' }}>{r.invoiceReference || '—'}</td>
                        <td className="px-5 py-4 text-xs whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-muted)' }}>{formatDate(r.createdAt)}</td>
                        <td className="px-5 py-4 font-bold whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-primary)', fontVariantNumeric: 'tabular-nums' }}>{formatMoney(r.totalAmount, r.currency)}</td>
                        <td className="px-5 py-4"><StatusBadge status={r.status} /></td>
                        <td className="px-5 py-4"><ActionsMenu receipt={r} isAdmin={isAdmin} {...handlers} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Footer */}
            <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-2" style={{ borderTop: '1px solid var(--color-dashboard-border-soft)', background: 'var(--color-dashboard-bg-sunken)' }}>
              <p className="text-xs" style={{ color: 'var(--color-dashboard-text-faint)' }}>Showing <span className="font-bold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{filtered.length}</span> of {receipts.length} receipts</p>
              <p className="text-xs" style={{ color: 'var(--color-dashboard-text-faint)' }}>
                Total received: <span className="font-bold" style={{ color: 'var(--color-dashboard-accent-strong)' }}>{formatMoney(stats.totalReceived, stats.currency)}</span>
              </p>
            </div>
          </>
        )}
      </div>

      {/* ── View modal ── */}
      {viewReceipt && <ViewReceiptModal receipt={viewReceipt} onClose={() => setViewReceipt(null)} />}

      {/* ── Edit / create drawer ── */}
      <ReceiptFormDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        receipt={drawerReceipt}
        onSaved={(saved) => setToast({ type: 'success', message: `${saved.receiptNumber} saved.` })}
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