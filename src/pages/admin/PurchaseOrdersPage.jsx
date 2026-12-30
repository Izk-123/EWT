import { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import axios from 'axios';

/* ─────────────────────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────────────────────── */
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const PO_STATUS = {
  DRAFT:     'draft',
  SENT:      'sent',
  APPROVED:  'approved',
  PARTIALLY_RECEIVED: 'partially_received',
  RECEIVED:  'received',
  CANCELLED: 'cancelled',
};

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
  [PO_STATUS.DRAFT]:              { label: 'Draft',           tone: 'neutral' },
  [PO_STATUS.SENT]:               { label: 'Sent',            tone: 'sky' },
  [PO_STATUS.APPROVED]:           { label: 'Approved',        tone: 'success' },
  [PO_STATUS.PARTIALLY_RECEIVED]: { label: 'Partial Receipt', tone: 'warning' },
  [PO_STATUS.RECEIVED]:           { label: 'Fully Received',  tone: 'success' },
  [PO_STATUS.CANCELLED]:          { label: 'Cancelled',       tone: 'neutral' },
};

const ALLOWED_TRANSITIONS = {
  [PO_STATUS.DRAFT]:              [PO_STATUS.SENT, PO_STATUS.CANCELLED],
  [PO_STATUS.SENT]:               [PO_STATUS.APPROVED, PO_STATUS.CANCELLED],
  [PO_STATUS.APPROVED]:           [PO_STATUS.PARTIALLY_RECEIVED, PO_STATUS.RECEIVED, PO_STATUS.CANCELLED],
  [PO_STATUS.PARTIALLY_RECEIVED]: [PO_STATUS.RECEIVED, PO_STATUS.CANCELLED],
  [PO_STATUS.RECEIVED]:           [],
  [PO_STATUS.CANCELLED]:          [],
};

const STATUS_VERB = {
  [PO_STATUS.SENT]:               'Mark as Sent',
  [PO_STATUS.APPROVED]:           'Approve Order',
  [PO_STATUS.PARTIALLY_RECEIVED]: 'Mark Partial Receipt',
  [PO_STATUS.RECEIVED]:           'Mark Fully Received',
  [PO_STATUS.CANCELLED]:          'Cancel Order',
};

const CURRENCY_OPTIONS = ['USD', 'GBP', 'EUR', 'MWK'];
const UNIT_OPTIONS     = ['hours', 'words', 'pages', 'day', 'month', 'item', 'kg'];
const SORT_OPTIONS = [
  { value: 'createdAt:DESC', label: 'Newest first' },
  { value: 'createdAt:ASC',  label: 'Oldest first' },
  { value: 'totalAmount:DESC', label: 'Highest value' },
  { value: 'totalAmount:ASC',  label: 'Lowest value' },
  { value: 'expectedDelivery:ASC', label: 'Delivery soonest' },
];

const ICON = {
  search: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />,
  plus: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />,
  dots: <path d="M12 6a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4z" />,
  box: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />,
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
};

const ITEM_ICON = {
  Edit: ICON.pencil,
  'View details': ICON.eye,
  'Download PDF': ICON.download,
  Delete: ICON.trash,
  'Mark as Sent': ICON.arrowRight,
  'Approve Order': ICON.check,
  'Mark Partial Receipt': ICON.box,
  'Mark Fully Received': ICON.check,
  'Cancel Order': ICON.x,
};

/* ─────────────────────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────────────────────── */
function fmt(amount, currency) {
  const n = Number(amount) || 0;
  return `${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency || ''}`.trim();
}

function fmtCompact(amount, currency) {
  const n = Number(amount) || 0;
  const compact = new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(n);
  return `${compact} ${currency || ''}`.trim();
}

function fmtDate(val) {
  if (!val) return '—';
  const d = new Date(val);
  return isNaN(d) ? '—' : d.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
}

function isOverdue(po) {
  if ([PO_STATUS.RECEIVED, PO_STATUS.CANCELLED].includes(po.status)) return false;
  if (!po.expectedDelivery) return false;
  return new Date(po.expectedDelivery) < new Date();
}

function extractError(err, fallback) {
  return err?.response?.data?.message || err?.message || fallback;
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

/* ─────────────────────────────────────────────────────────────
   TRANSFORMATION FUNCTIONS
───────────────────────────────────────────────────────────── */
function emptyItem() {
  return { description: '', quantity: 1, unit: 'hours', unitPrice: 0, vatPercent: 20 };
}

function blankForm() {
  return {
    poNumber: '',
    supplierName: '',
    supplierCompany: '',
    supplierEmail: '',
    supplierPhone: '',
    supplierAddress: '',
    deliveryAddress: '',
    expectedDelivery: '',
    currency: 'MWK',
    notes: '',
    withholdingTaxDeducted: false,
    items: [emptyItem()],
    _backend: {
      orderDate: new Date().toISOString().slice(0, 10),
      invoiceByDate: '',
      paymentScheduleNote: '',
      senderAddress: '',
      senderCityLine: '',
      senderPhone: '',
      senderEmail: '',
      deliveryCountry: 'Malawi',
      withholdingTaxNote: 'Paid by ETS',
      withholdingTaxDeducted: false,
    }
  };
}

function backendToFrontend(order) {
  if (!order) return blankForm();
  return {
    poNumber: order.poNumber || '',
    supplierName: order.vendorName || '',
    supplierCompany: order.senderName || '',
    supplierEmail: order.vendorEmail || '',
    supplierPhone: order.vendorPhone || '',
    supplierAddress: order.vendorAddress || '',
    deliveryAddress: order.deliveryAddressLine1 || '',
    expectedDelivery: order.deliveryDate ? order.deliveryDate.slice(0, 10) : '',
    currency: order.currency || 'MWK',
    notes: order.notes || '',
    withholdingTaxDeducted: order.withholdingTaxDeducted || false,
    items: [{
      description: order.description || '',
      quantity: order.quantity || 1,
      unit: (order.unit || 'HOURS').toLowerCase(),
      unitPrice: order.unitPrice || 0,
      vatPercent: order.withholdingTaxPercent || 20,
    }],
    _backend: {
      orderDate: order.orderDate || '',
      invoiceByDate: order.invoiceByDate || '',
      paymentScheduleNote: order.paymentScheduleNote || '',
      senderAddress: order.senderAddress || '',
      senderCityLine: order.senderCityLine || '',
      senderPhone: order.senderPhone || '',
      senderEmail: order.senderEmail || '',
      deliveryCountry: order.deliveryCountry || 'Malawi',
      withholdingTaxNote: order.withholdingTaxNote || 'Paid by ETS',
      withholdingTaxDeducted: order.withholdingTaxDeducted || false,
    }
  };
}

function frontendToBackend(form) {
  const firstItem = form.items && form.items.length > 0 ? form.items[0] : { quantity: 0, unitPrice: 0, vatPercent: 0 };
  const subtotal = (Number(firstItem.quantity) || 0) * (Number(firstItem.unitPrice) || 0);
  const taxPercent = Number(firstItem.vatPercent) || 0;
  const taxDeducted = form.withholdingTaxDeducted || false;
  
  return {
    vendorName: form.supplierName || '',
    vendorEmail: form.supplierEmail || undefined,
    vendorPhone: form.supplierPhone || undefined,
    vendorAddress: form.supplierAddress || undefined,
    senderName: form.supplierCompany || 'Earthwide Translation Services',
    senderAddress: form._backend?.senderAddress ||  'P.O. BOX 30001',
    senderCityLine: form._backend?.senderCityLine || 'CHICHIRI, BLANTYRE 3 MALAWI',
    senderPhone: form._backend?.senderPhone  || null,
    senderEmail: form._backend?.senderEmail || null,
    deliveryAddressLine1: form.deliveryAddress || 'C/O ETS, P.O.BOX 30001 CHICHIRI BLANTYRE 3',
    deliveryCountry: form._backend?.deliveryCountry || 'Malawi',
    orderDate: form._backend?.orderDate || new Date().toISOString().slice(0, 10),
    deliveryDate: form.expectedDelivery || new Date().toISOString().slice(0, 10),
    invoiceByDate: form._backend?.invoiceByDate || undefined,
    paymentScheduleNote: form._backend?.paymentScheduleNote || undefined,
    description: firstItem.description || '',
    quantity: Number(firstItem.quantity) || 1,
    unit: (firstItem.unit || 'hours').toUpperCase(),
    unitPrice: Number(firstItem.unitPrice) || 0,
    currency: form.currency || 'MWK',
    withholdingTaxPercent: Number(firstItem.vatPercent) || 20,
    withholdingTaxNote: form._backend?.withholdingTaxNote || 'Paid by ETS',
    withholdingTaxDeducted: form.withholdingTaxDeducted || false,
    notes: form.notes || undefined,
  };
}

/* ─────────────────────────────────────────────────────────────
   Status filter pills
───────────────────────────────────────────────────────────── */
function StatusPills({ orders, value, onChange }) {
  const counts = useMemo(() => {
    const c = { '': orders.length };
    Object.keys(STATUS_META).forEach((k) => { c[k] = orders.filter((o) => o.status === k).length; });
    return c;
  }, [orders]);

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

/* ─────────────────────────────────────────────────────────────
   usePurchaseOrders Hook
───────────────────────────────────────────────────────────── */
function usePurchaseOrders() {
  const [orders, setOrders]       = useState([]);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState(null);
  const [total, setTotal]         = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchOrders = useCallback(async (params = {}) => {
    setLoading(true); setError(null);
    try {
      const { data } = await axios.get(`${API_URL}/purchase-orders`, { params: {
        page: params.page || 1,
        limit: params.limit || 12,
        search: params.search || undefined,
        status: params.status || undefined,
        sortBy: params.sortBy || 'createdAt',
        sortOrder: params.sortOrder || 'DESC',
      }});
      if (Array.isArray(data)) {
        setOrders(data); setTotal(data.length); setTotalPages(1); setCurrentPage(1);
      } else {
        setOrders(data.items || data.data || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        setCurrentPage(data.page || 1);
      }
      return { success: true };
    } catch (err) {
      const msg = extractError(err, 'Failed to load purchase orders.');
      setError(msg); return { success: false, error: msg };
    } finally { setLoading(false); }
  }, []);

  const createOrder = useCallback(async (dto) => {
    try {
      const { data } = await axios.post(`${API_URL}/purchase-orders`, dto);
      setOrders(p => [data, ...p]); setTotal(p => p + 1);
      return { success: true, data };
    } catch (err) { return { success: false, error: extractError(err, 'Failed to create order.') }; }
  }, []);

  const updateOrder = useCallback(async (id, dto) => {
    try {
      const { data } = await axios.put(`${API_URL}/purchase-orders/${id}`, dto);
      setOrders(p => p.map(o => o.id === id ? data : o));
      return { success: true, data };
    } catch (err) { return { success: false, error: extractError(err, 'Failed to update order.') }; }
  }, []);

  const updateStatus = useCallback(async (id, status) => {
    try {
      const { data } = await axios.patch(`${API_URL}/purchase-orders/${id}/status`, { status });
      setOrders(p => p.map(o => o.id === id ? data : o));
      return { success: true, data };
    } catch (err) { return { success: false, error: extractError(err, 'Failed to update status.') }; }
  }, []);

  const deleteOrder = useCallback(async (id) => {
    try {
      await axios.delete(`${API_URL}/purchase-orders/${id}`);
      setOrders(p => p.filter(o => o.id !== id)); setTotal(p => p - 1);
      return { success: true };
    } catch (err) { return { success: false, error: extractError(err, 'Failed to delete order.') }; }
  }, []);

  const downloadPdf = useCallback(async (id, filename) => {
    try {
      const res = await axios.get(`${API_URL}/purchase-orders/${id}/pdf`, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a'); a.href = url; a.download = filename || 'po.pdf';
      document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
      return { success: true };
    } catch (err) { return { success: false, error: extractError(err, 'Failed to download PDF.') }; }
  }, []);

  return { orders, loading, error, total, totalPages, currentPage, setCurrentPage,
           fetchOrders, createOrder, updateOrder, updateStatus, deleteOrder, downloadPdf };
}

/* ─────────────────────────────────────────────────────────────
   UI ATOMS
───────────────────────────────────────────────────────────── */
function StatusBadge({ status }) {
  const meta = STATUS_META[status] ?? STATUS_META[PO_STATUS.DRAFT];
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

/* ─────────────────────────────────────────────────────────────
   ACTIONS MENU
───────────────────────────────────────────────────────────── */
function ActionsMenu({ order, onEdit, onView, onStatus, onDelete, onDownload }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open]);

  const next = ALLOWED_TRANSITIONS[order.status] ?? [];
  const isDraft = order.status === PO_STATUS.DRAFT;

  const items = [];
  if (isDraft) items.push({ label: 'Edit', onClick: () => onEdit(order) });
  else items.push({ label: 'View details', onClick: () => onView(order) });
  next.forEach(s => items.push({ label: STATUS_VERB[s] || s, danger: s === PO_STATUS.CANCELLED, onClick: () => onStatus(order, s) }));
  items.push({ label: 'Download PDF', onClick: () => onDownload(order) });
  if (isDraft) items.push({ label: 'Delete', danger: true, onClick: () => onDelete(order), divider: true });

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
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

/* ─────────────────────────────────────────────────────────────
   PROGRESS BAR
───────────────────────────────────────────────────────────── */
function ReceiptBar({ order }) {
  if ([PO_STATUS.DRAFT, PO_STATUS.SENT, PO_STATUS.CANCELLED].includes(order.status)) return null;
  const pct = order.status === PO_STATUS.RECEIVED ? 100
    : order.status === PO_STATUS.PARTIALLY_RECEIVED ? 50 : 0;
  return (
    <div className="w-20 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--color-dashboard-bg-sunken)' }}>
      <div className="h-full rounded-full"
        style={{ width: `${pct}%`, background: pct === 100 ? 'var(--color-dashboard-success)' : 'var(--color-dashboard-accent)', transition: 'width .3s' }} />
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   TABLE ROW (no avatar)
───────────────────────────────────────────────────────────── */
function TableRow({ order, handlers }) {
  const overdue = isOverdue(order);
  return (
    <tr
      className="transition-colors duration-150"
      style={{
        borderBottom: '1px solid var(--color-dashboard-border)',
        borderLeft: overdue ? '3px solid var(--color-dashboard-danger)' : '3px solid transparent',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
    >
      <td className="px-5 py-4 font-mono text-xs whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-muted)' }}>{order.poNumber}</td>
      <td className="px-5 py-4">
        <div className="min-w-0">
          <p className="font-semibold whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{order.supplierName}</p>
          {order.supplierCompany && <p className="text-xs whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-faint)' }}>{order.supplierCompany}</p>}
        </div>
      </td>
      <td className="px-5 py-4 text-xs whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-muted)' }}>{fmtDate(order.createdAt)}</td>
      <td className="px-5 py-4 text-xs whitespace-nowrap"
        style={{ color: overdue ? 'var(--color-dashboard-danger)' : 'var(--color-dashboard-text-muted)', fontWeight: overdue ? 700 : 400 }}>
        {overdue && '⚠ '}{fmtDate(order.expectedDelivery)}
      </td>
      <td className="px-5 py-4 whitespace-nowrap">
        <p className="font-bold" style={{ color: 'var(--color-dashboard-text-primary)', fontVariantNumeric: 'tabular-nums' }}>{fmt(order.totalAmount, order.currency)}</p>
        <div className="mt-1"><ReceiptBar order={order} /></div>
      </td>
      <td className="px-5 py-4"><StatusBadge status={order.status} /></td>
      <td className="px-5 py-4 text-xs whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-faint)' }}>
        {order.items?.length ?? 0} line{order.items?.length !== 1 ? 's' : ''}
      </td>
      <td className="px-5 py-4"><ActionsMenu order={order} {...handlers} /></td>
    </tr>
  );
}

/* ─────────────────────────────────────────────────────────────
   MOBILE CARD (no avatar)
───────────────────────────────────────────────────────────── */
function MobileCard({ order, handlers }) {
  const overdue = isOverdue(order);
  return (
    <div
      className="p-4 transition-colors duration-150"
      style={{ borderBottom: '1px solid var(--color-dashboard-border)', borderLeft: overdue ? '3px solid var(--color-dashboard-danger)' : '3px solid transparent' }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[11px]" style={{ color: 'var(--color-dashboard-text-faint)' }}>{order.poNumber}</p>
          <p className="font-semibold text-sm mt-0.5 truncate" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{order.supplierName}</p>
          {order.supplierCompany && <p className="text-xs truncate" style={{ color: 'var(--color-dashboard-text-faint)' }}>{order.supplierCompany}</p>}
        </div>
        <ActionsMenu order={order} {...handlers} />
      </div>
      <div className="flex flex-wrap items-center gap-2 mt-3.5">
        <StatusBadge status={order.status} />
        <span className="text-xs font-medium" style={{ color: overdue ? 'var(--color-dashboard-danger)' : 'var(--color-dashboard-text-faint)', fontWeight: overdue ? 700 : 500 }}>
          Due {fmtDate(order.expectedDelivery)}
        </span>
      </div>
      <div className="flex items-center justify-between mt-3">
        <p className="font-bold text-base" style={{ color: 'var(--color-dashboard-text-primary)', fontVariantNumeric: 'tabular-nums' }}>{fmt(order.totalAmount, order.currency)}</p>
        <ReceiptBar order={order} />
      </div>
    </div>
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
      <PagBtn disabled={currentPage === 1} onClick={() => onPage(currentPage - 1)}>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
        </svg>
      </PagBtn>
      {pages.map(p => (
        <button key={p} onClick={() => onPage(p)}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-sm font-semibold transition-colors"
          style={p === currentPage
            ? { background: 'var(--color-dashboard-accent)', color: 'var(--color-dashboard-text-inverse)' }
            : { color: 'var(--color-dashboard-text-muted)' }}>
          {p}
        </button>
      ))}
      <PagBtn disabled={currentPage === totalPages} onClick={() => onPage(currentPage + 1)}>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
        </svg>
      </PagBtn>
    </div>
  );
}

function PagBtn({ children, ...props }) {
  return (
    <button {...props}
      className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors disabled:opacity-30"
      style={{ color: 'var(--color-dashboard-text-faint)' }}>
      {children}
    </button>
  );
}

/* ─────────────────────────────────────────────────────────────
   PO FORM MODAL (Full Screen - like InvoiceFormDrawer)
───────────────────────────────────────────────────────────── */
function POFormModal({ open, onClose, order, readOnly, onSaved, createOrder, updateOrder }) {
  const [form, setForm] = useState(blankForm());
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const isEditing = Boolean(order);

  useEffect(() => {
    if (order) {
      setForm(backendToFrontend(order));
    } else {
      setForm(blankForm());
    }
    setFormError(null);
  }, [order, open]);

  if (!open) return null;

  const setField = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  const setItemField = (key) => (e) => setForm(f => {
    const items = [...f.items];
    items[0] = { ...items[0], [key]: e.target.value };
    return { ...f, items };
  });

  const estimatedTotal = (() => {
    const item = form.items[0] || { quantity: 0, unitPrice: 0, vatPercent: 0 };
    const subtotal = (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
    const tax = form.withholdingTaxDeducted ? subtotal * ((Number(item.vatPercent) || 0) / 100) : 0;
    return subtotal - tax;
  })();

  const handleSubmit = async e => {
    e.preventDefault();
    setFormError(null);
    
    const firstItem = form.items[0] || {};
    if (!form.supplierName.trim()) { 
      setFormError('Vendor name is required.'); 
      return; 
    }
    if (!firstItem.description?.trim()) { 
      setFormError('Line item description is required.'); 
      return; 
    }

    setSubmitting(true);
    const dto = frontendToBackend(form);
    const result = isEditing 
      ? await updateOrder(order.id, dto) 
      : await createOrder(dto);
    
    setSubmitting(false);
    if (result.success) { 
      onSaved?.(result.data); 
      onClose(); 
    } else {
      setFormError(result.error);
    }
  };

  const inputClass = 'w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150 bg-white text-slate-800 placeholder:text-slate-400';
  const inputStyle = { border: '1.5px solid var(--color-border)' };
  const focusHandlers = {
    onFocus: (e) => { e.target.style.border = '1.5px solid var(--color-teal-400)'; },
    onBlur: (e) => { e.target.style.border = '1.5px solid var(--color-border)'; },
  };

  function Field({ label, children, span }) {
    return (
      <label className={`flex flex-col gap-1.5 ${span ? 'sm:col-span-2' : ''}`}>
        <span className="text-xs font-semibold text-slate-600">{label}</span>
        {children}
      </label>
    );
  }

  function Section({ title, subtitle, children }) {
    return (
      <div className="py-6 border-b border-slate-100 last:border-0">
        <h4 className="font-display font-bold text-slate-900 text-sm">{title}</h4>
        {subtitle ? <p className="text-xs text-slate-400 mt-0.5 mb-4">{subtitle}</p> : <div className="mb-4" />}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>
      </div>
    );
  }

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="fixed top-0 right-0 z-50 h-full w-full sm:max-w-xl bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 sm:px-6 py-5 shrink-0"
          style={{ borderBottom: '1px solid var(--color-border)' }}
        >
          <div>
            <h3 className="font-display font-extrabold text-slate-900 text-lg">
              {readOnly ? 'View Purchase Order' : isEditing ? 'Edit Order' : 'New Purchase Order'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {isEditing ? form.poNumber : 'Raise an order with a supplier'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors shrink-0"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 sm:px-6">
          <fieldset disabled={readOnly} className="contents">

            <Section title="Supplier" subtitle="Who you're paying">
              <Field label="Vendor name *">
                <input className={inputClass} style={inputStyle} {...focusHandlers}
                  value={form.supplierName} onChange={setField('supplierName')} required />
              </Field>
              <Field label="Company">
                <input className={inputClass} style={inputStyle} {...focusHandlers}
                  value={form.supplierCompany} onChange={setField('supplierCompany')} />
              </Field>
              <Field label="Email">
                <input type="email" className={inputClass} style={inputStyle} {...focusHandlers}
                  value={form.supplierEmail} onChange={setField('supplierEmail')} />
              </Field>
              <Field label="Phone">
                <input className={inputClass} style={inputStyle} {...focusHandlers}
                  value={form.supplierPhone} onChange={setField('supplierPhone')} />
              </Field>
              <Field label="Vendor Address" span>
                <input className={inputClass} style={inputStyle} {...focusHandlers}
                  value={form.supplierAddress} onChange={setField('supplierAddress')} />
              </Field>
            </Section>

            <Section title="Order Details" subtitle="Dates, currency and delivery">
              <Field label="Order Date">
                <input type="date" className={inputClass} style={inputStyle} {...focusHandlers}
                  value={form._backend?.orderDate || ''} 
                  onChange={e => setForm(f => ({ 
                    ...f, 
                    _backend: { ...f._backend, orderDate: e.target.value } 
                  }))} />
              </Field>
              <Field label="Expected Delivery *">
                <input type="date" className={inputClass} style={inputStyle} {...focusHandlers}
                  value={form.expectedDelivery} onChange={setField('expectedDelivery')} required />
              </Field>
              <Field label="Invoice By Date">
                <input type="date" className={inputClass} style={inputStyle} {...focusHandlers}
                  value={form._backend?.invoiceByDate || ''}
                  onChange={e => setForm(f => ({ 
                    ...f, 
                    _backend: { ...f._backend, invoiceByDate: e.target.value } 
                  }))} />
              </Field>
              <Field label="Currency">
                <select className={inputClass} style={inputStyle} {...focusHandlers}
                  value={form.currency} onChange={setField('currency')}>
                  {CURRENCY_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Delivery Address" span>
                <input className={inputClass} style={inputStyle} {...focusHandlers}
                  value={form.deliveryAddress} onChange={setField('deliveryAddress')} />
              </Field>
              <Field label="Delivery Country">
                <input className={inputClass} style={inputStyle} {...focusHandlers}
                  value={form._backend?.deliveryCountry || 'Malawi'}
                  onChange={e => setForm(f => ({ 
                    ...f, 
                    _backend: { ...f._backend, deliveryCountry: e.target.value } 
                  }))} />
              </Field>
            </Section>

            {/* Line item - single item */}
            <div className="py-6 border-b border-slate-100">
              <div className="flex items-center justify-between mb-1">
                <h4 className="font-display font-bold text-slate-900 text-sm">Line Item</h4>
                <span className="text-xs text-slate-400">Single item per order</span>
              </div>
              <p className="text-xs text-slate-400 mb-4">Describe the work or service being ordered</p>

              <div className="rounded-xl p-4" style={{ border: '1px solid var(--color-border)', background: 'var(--color-slate-50)' }}>
                <Field label="Description *" span>
                  <input className={inputClass} style={inputStyle} {...focusHandlers}
                    placeholder="Describe the work or service"
                    value={form.items[0]?.description || ''} 
                    onChange={setItemField('description')} />
                </Field>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
                  <Field label="Quantity">
                    <input type="number" step="0.01" min="0" className={inputClass} style={inputStyle} {...focusHandlers}
                      value={form.items[0]?.quantity || 1}
                      onChange={setItemField('quantity')} />
                  </Field>
                  <Field label="Unit">
                    <select className={inputClass} style={inputStyle} {...focusHandlers}
                      value={form.items[0]?.unit || 'hours'}
                      onChange={setItemField('unit')}>
                      {UNIT_OPTIONS.map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </Field>
                  <Field label="Unit Price">
                    <input type="number" step="0.01" min="0" className={inputClass} style={inputStyle} {...focusHandlers}
                      value={form.items[0]?.unitPrice || 0}
                      onChange={setItemField('unitPrice')} />
                  </Field>
                  <Field label="Withholding Tax %">
                    <input type="number" step="0.01" min="0" max="100" className={inputClass} style={inputStyle} {...focusHandlers}
                      value={form.items[0]?.vatPercent || 20}
                      onChange={setItemField('vatPercent')} />
                  </Field>
                </div>
                <div className="mt-3">
                  <Field label="Deduct Withholding Tax">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setForm(f => ({ 
                          ...f, 
                          withholdingTaxDeducted: !f.withholdingTaxDeducted 
                        }))}
                        className={`w-12 h-7 rounded-full transition-all duration-200 ${form.withholdingTaxDeducted ? 'bg-teal-500' : 'bg-slate-300'}`}
                      >
                        <span className={`block w-5 h-5 bg-white rounded-full transition-all duration-200 ${form.withholdingTaxDeducted ? 'translate-x-6' : 'translate-x-1'}`} />
                      </button>
                      <span className="text-sm text-slate-600">
                        {form.withholdingTaxDeducted ? 'Deducted from total' : 'Informational only'}
                      </span>
                    </div>
                  </Field>
                </div>
              </div>

              {/* Estimated total */}
              <div className="flex items-center justify-between mt-4 px-4 py-3 rounded-xl" style={{ background: 'var(--color-teal-50)' }}>
                <span className="text-xs font-semibold text-slate-600">
                  Subtotal: {((form.items[0]?.quantity || 0) * (form.items[0]?.unitPrice || 0)).toFixed(2)} {form.currency}
                </span>
                <span className="text-xs font-semibold text-slate-600">
                  Tax: {form.withholdingTaxDeducted ? 'Deducted' : 'Informational'}
                </span>
                <span className="font-display font-extrabold text-sm text-slate-900">
                  Total: {estimatedTotal.toFixed(2)} {form.currency}
                </span>
              </div>
            </div>

            <Section title="Additional Info" subtitle="Notes and payment">
              <Field label="Payment Schedule Note" span>
                <textarea rows={2} className={inputClass} style={inputStyle} {...focusHandlers}
                  value={form.notes} onChange={setField('notes')} />
              </Field>
              <Field label="Notes" span>
                <textarea rows={2} className={inputClass} style={inputStyle} {...focusHandlers}
                  value={form._backend?.paymentScheduleNote || ''}
                  onChange={e => setForm(f => ({ 
                    ...f, 
                    _backend: { ...f._backend, paymentScheduleNote: e.target.value } 
                  }))} />
              </Field>
            </Section>

            {formError && (
              <div className="my-4 px-4 py-3 rounded-xl text-sm font-medium" style={{ background: '#fee2e2', color: '#b91c1c' }}>
                {formError}
              </div>
            )}

            <div className="h-4" />
          </fieldset>
        </form>

        {/* Footer */}
        <div
          className="flex items-center justify-end gap-3 px-5 sm:px-6 py-4 shrink-0"
          style={{ borderTop: '1px solid var(--color-border)' }}
        >
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-full text-sm font-semibold text-slate-500 hover:bg-slate-100 transition-colors"
          >
            {readOnly ? 'Close' : 'Cancel'}
          </button>
          {!readOnly && (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="ets-btn-primary disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ height: '42px' }}
            >
              {submitting ? 'Saving…' : isEditing ? 'Save Changes' : 'Create Order'}
            </button>
          )}
        </div>
      </div>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────
   DELETE MODAL
───────────────────────────────────────────────────────────── */
function DeleteModal({ order, onClose, onConfirm, deleting }) {
  if (!order) return null;
  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="rounded-2xl w-full max-w-sm p-6" style={{ background: 'var(--color-dashboard-bg)', boxShadow: 'var(--shadow-dashboard-card-hover)' }}>
          <div className="w-11 h-11 rounded-full flex items-center justify-center mb-4"
            style={{ background: 'var(--color-dashboard-danger-bg)' }}>
            <svg className="w-5 h-5" fill="none" stroke="var(--color-dashboard-danger)" viewBox="0 0 24 24">{ICON.trash}</svg>
          </div>
          <h3 className="font-display font-extrabold text-lg mb-1" style={{ color: 'var(--color-dashboard-text-primary)' }}>Delete purchase order?</h3>
          <p className="text-sm mb-6 leading-relaxed" style={{ color: 'var(--color-dashboard-text-muted)' }}>
            <span className="font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{order.poNumber || 'This order'}</span> will be permanently deleted. This cannot be undone.
          </p>
          <div className="flex justify-end gap-3">
            <button onClick={onClose}
              className="px-4 py-2.5 rounded-full text-sm font-semibold transition-colors"
              style={{ color: 'var(--color-dashboard-text-muted)' }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}>
              Keep it
            </button>
            <button onClick={onConfirm} disabled={deleting}
              className="px-5 py-2.5 rounded-full text-sm font-semibold transition-colors disabled:opacity-60"
              style={{ background: 'var(--color-dashboard-danger)', color: 'var(--color-dashboard-text-inverse)' }}>
              {deleting ? 'Deleting…' : 'Yes, delete'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────────────────────── */
export default function PurchaseOrdersPage() {
  const {
    orders, loading, error, total, totalPages, currentPage,
    setCurrentPage, fetchOrders, createOrder, updateOrder,
    updateStatus, deleteOrder, downloadPdf,
  } = usePurchaseOrders();

  const [search,         setSearch]         = useState('');
  const [statusFilter,   setStatusFilter]   = useState('');
  const [sortValue,      setSortValue]      = useState('createdAt:DESC');

  const [modalOpen,      setModalOpen]      = useState(false);
  const [modalOrder,     setModalOrder]     = useState(null);
  const [modalReadOnly,  setModalReadOnly]  = useState(false);
  const [deleteTarget,   setDeleteTarget]   = useState(null);
  const [deleting,       setDeleting]       = useState(false);
  const [toast,          setToast]          = useState(null);

  const [sortBy, sortOrder] = sortValue.split(':');

  useEffect(() => {
    fetchOrders({ page: currentPage, search: search || undefined, status: statusFilter || undefined, sortBy, sortOrder });
  }, [currentPage, search, statusFilter, sortBy, sortOrder]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const stats = useMemo(() => {
    const pending = orders.filter(o => [PO_STATUS.SENT, PO_STATUS.APPROVED, PO_STATUS.PARTIALLY_RECEIVED].includes(o.status));
    const pendingValue = pending.reduce((s, o) => s + (Number(o.totalAmount) || 0), 0);
    const overdueCount = orders.filter(isOverdue).length;
    const receivedCount = orders.filter(o => o.status === PO_STATUS.RECEIVED).length;
    const currency = orders[0]?.currency;
    return { total, pendingValue, overdueCount, receivedCount, currency };
  }, [orders, total]);

  const activeFilterCount = [statusFilter, search].filter(Boolean).length;
  const clearAllFilters = () => { setStatusFilter(''); setSearch(''); };

  const openCreate = () => { setModalOrder(null); setModalReadOnly(false); setModalOpen(true); };
  const openEdit   = o  => { setModalOrder(o);    setModalReadOnly(false); setModalOpen(true); };
  const openView   = o  => { setModalOrder(o);    setModalReadOnly(true);  setModalOpen(true); };

  const handleStatus = async (o, next) => {
    const r = await updateStatus(o.id, next);
    setToast(r.success
      ? { type: 'success', message: `${o.poNumber} updated to "${STATUS_META[next]?.label}".` }
      : { type: 'error', message: r.error });
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const r = await deleteOrder(deleteTarget.id);
    setDeleting(false);
    if (r.success) { setToast({ type: 'success', message: `${deleteTarget.poNumber} deleted.` }); setDeleteTarget(null); }
    else setToast({ type: 'error', message: r.error });
  };

  const handleDownload = async o => {
    const r = await downloadPdf(o.id, `${o.poNumber || 'PO'}.pdf`);
    if (!r.success) setToast({ type: 'error', message: r.error });
  };

  const handlers = { onEdit: openEdit, onView: openView, onStatus: handleStatus, onDelete: setDeleteTarget, onDownload: handleDownload };

  const handlePageChange = p => { setCurrentPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  if (error && !loading && orders.length === 0) {
    return (
      <div className="dashboard-container py-16 text-center">
        <p className="font-semibold text-sm" style={{ color: 'var(--color-dashboard-text-primary)' }}>Couldn't load purchase orders</p>
        <p className="text-sm mt-1" style={{ color: 'var(--color-dashboard-text-muted)' }}>{error}</p>
        <button onClick={() => fetchOrders()} className="ets-btn-primary mt-5 mx-auto">Try again</button>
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
            Procurement
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl leading-tight" style={{ color: 'var(--color-dashboard-text-primary)' }}>Purchase Orders</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-dashboard-text-muted)' }}>Raise, track, and manage orders with your suppliers</p>
        </div>
        <button onClick={openCreate} className="ets-btn-primary" style={{ height: '42px', fontSize: '0.8125rem' }}>
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.plus}</svg>
          New Order
        </button>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Orders" value={stats.total} icon={ICON.box} category="violet" loading={loading} />
        <StatCard
          label="Pending Value"
          value={fmtCompact(stats.pendingValue, stats.currency)}
          icon={ICON.coins}
          category="amber"
          loading={loading}
          sub="Sent + approved"
        />
        <StatCard
          label="Fully Received"
          value={stats.receivedCount}
          icon={ICON.check}
          category="teal"
          loading={loading}
          sub="Completed orders"
          subTone="success"
        />
        <StatCard
          label="Overdue"
          value={stats.overdueCount}
          icon={ICON.clock}
          category={stats.overdueCount > 0 ? 'danger' : 'teal'}
          loading={loading}
          sub={stats.overdueCount > 0 ? 'Past delivery date' : 'All on schedule'}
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
              onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
              placeholder="Search by supplier or PO number…"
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
          <StatusPills orders={orders} value={statusFilter} onChange={setStatusFilter} />
        </div>
      </div>

      {error && orders.length > 0 && (
        <div className="mb-5 px-4 py-3 rounded-xl text-sm font-medium" style={{ background: 'var(--color-dashboard-danger-bg)', color: 'var(--color-dashboard-danger)', border: '1px solid var(--color-dashboard-danger-border)' }}>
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
        ) : orders.length === 0 ? (
          <div className="py-20 text-center">
            <div className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center mb-4"
              style={{ background: 'var(--color-dashboard-accent-light)', border: '1px solid var(--color-dashboard-accent-border)' }}>
              <svg className="w-7 h-7" fill="none" stroke="var(--color-dashboard-accent-strong)" viewBox="0 0 24 24">{ICON.box}</svg>
            </div>
            <p className="font-display font-bold text-base mb-1" style={{ color: 'var(--color-dashboard-text-primary)' }}>No purchase orders found</p>
            <p className="text-sm max-w-xs mx-auto" style={{ color: 'var(--color-dashboard-text-muted)' }}>
              {activeFilterCount > 0 ? 'Try adjusting your filters to see more results.' : 'Create your first purchase order to get started.'}
            </p>
            {activeFilterCount > 0 ? (
              <button onClick={clearAllFilters} className="mt-5 text-sm font-bold px-4 py-2 rounded-full" style={{ color: 'var(--color-dashboard-accent-strong)', background: 'var(--color-dashboard-accent-light)' }}>
                Clear all filters
              </button>
            ) : (
              <button onClick={openCreate} className="ets-btn-primary mt-5 mx-auto" style={{ height: '38px', fontSize: '0.8125rem' }}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.plus}</svg>
                Raise an order
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile stacked */}
            <div className="sm:hidden">
              {orders.map(o => <MobileCard key={o.id} order={o} handlers={handlers} />)}
            </div>

            {/* Desktop table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr style={{ background: 'var(--color-dashboard-bg-sunken)' }}>
                    {['PO Number', 'Supplier', 'Ordered', 'Expected', 'Amount', 'Status', 'Items', ''].map(h => (
                      <th key={h} className="text-left text-[11px] font-bold uppercase px-5 py-3.5 whitespace-nowrap"
                        style={{ color: 'var(--color-dashboard-text-faint)', letterSpacing: 'var(--letter-spacing-wider)', borderBottom: '1px solid var(--color-dashboard-border)' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {orders.map(o => <TableRow key={o.id} order={o} handlers={handlers} />)}
                </tbody>
              </table>
            </div>

            {/* Footer */}
            <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-2"
              style={{ borderTop: '1px solid var(--color-dashboard-border-soft)', background: 'var(--color-dashboard-bg-sunken)' }}>
              <p className="text-xs" style={{ color: 'var(--color-dashboard-text-faint)' }}>
                Showing <span className="font-bold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{orders.length}</span> of {total} order{total !== 1 ? 's' : ''}
              </p>
              <Pagination currentPage={currentPage} totalPages={totalPages} onPage={handlePageChange} />
            </div>
          </>
        )}
      </div>

      {/* ── Modal ── */}
      <POFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        order={modalOrder}
        readOnly={modalReadOnly}
        createOrder={createOrder}
        updateOrder={updateOrder}
        onSaved={saved => setToast({ type: 'success', message: `${saved.poNumber || 'Order'} saved.` })}
      />

      {/* ── Delete modal ── */}
      <DeleteModal order={deleteTarget} onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete} deleting={deleting} />

      {/* ── Toast ── */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[60] max-w-sm px-4 py-3.5 rounded-xl text-sm font-semibold flex items-center gap-2.5"
          style={{
            color: 'var(--color-dashboard-text-inverse)',
            background: toast.type === 'error' ? 'var(--color-dashboard-danger)' : 'var(--color-dashboard-accent-strong)',
            boxShadow: 'var(--shadow-dashboard-card-hover)',
          }}>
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