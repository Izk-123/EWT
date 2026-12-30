// src/pages/admin/DashboardHome.jsx
import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDashboard, PERIOD } from '../../context/DashboardContext';
import { useAuth } from '../../context/AuthContext';
import { useInvoices } from '../../context/InvoiceContext';
import { useQuotations } from '../../context/QuotationContext';
import { usePurchaseOrders } from '../../context/PurchaseOrderContext';
import { useAnnouncements } from '../../context/AnnouncementContext';
import { useTranslatorPortal } from '../../context/TranslatorPortalContext';

/* ─────────────────────────────────────────────────────────────────────────
   Premium SaaS direction, now backed by the real fields the dashboard
   endpoint already computes server-side but the page wasn't using:
   financials.outstandingRevenue / conversionRate / averageInvoiceValue,
   the full quotation status breakdown, projectTypes, and pinned
   announcements. Every new section below maps to an actual response
   field — nothing here is invented or mocked.
───────────────────────────────────────────────────────────────────────── */

const money = (n) =>
  new Intl.NumberFormat('en-MW', { style: 'currency', currency: 'MWK', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n || 0);

const STATUS_LABEL = (s) => s?.replace(/_/g, ' ')?.replace(/\b\w/g, (l) => l.toUpperCase()) || 'Unknown';

const ICON = {
  invoice: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 12h6m-6 4h6M9 8h1m5 13H6a2 2 0 01-2-2V5a2 2 0 012-2h6.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />,
  users: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />,
  quote: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a4 4 0 115.657 0 5.5 5.5 0 00-1.414 2.06A1 1 0 0113 19h-2a1 1 0 01-.93-1.302 5.5 5.5 0 00-1.414-2.06z" />,
  order: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />,
  arrow: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" d="M5 12h14m-6-6l6 6-6 6" />,
  up: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19V5m0 0l-6 6m6-6l6 6" />,
  down: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v14m0 0l-6-6m6 6l6-6" />,
  pin: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />,
  calendar: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />,
};

const STATUS_TONE = {
  paid: 'success', approved: 'success', completed: 'success', accepted: 'success', fulfilled: 'success',
  overdue: 'danger', rejected: 'danger', cancelled: 'danger',
  pending: 'warning', draft: 'warning', sent: 'warning', awaiting_payment: 'warning', expired: 'warning',
};

const TONE_VARS = {
  success: { fg: 'var(--color-dashboard-success)', bg: 'var(--color-dashboard-success-bg)', border: 'var(--color-dashboard-success-border)' },
  danger: { fg: 'var(--color-dashboard-danger)', bg: 'var(--color-dashboard-danger-bg)', border: 'var(--color-dashboard-danger-border)' },
  warning: { fg: 'var(--color-dashboard-warning)', bg: 'var(--color-dashboard-warning-bg)', border: 'var(--color-dashboard-warning-border)' },
  neutral: { fg: 'var(--color-dashboard-text-muted)', bg: 'var(--color-dashboard-bg-sunken)', border: 'var(--color-dashboard-border)' },
};

const CATEGORY_VARS = {
  teal: { fg: 'var(--color-dashboard-accent-strong)', bg: 'var(--color-dashboard-accent-light)', border: 'var(--color-dashboard-accent-border)' },
  violet: { fg: 'var(--color-dashboard-violet)', bg: 'var(--color-dashboard-violet-bg)', border: 'var(--color-dashboard-violet-border)' },
  sky: { fg: 'var(--color-dashboard-sky)', bg: 'var(--color-dashboard-sky-bg)', border: 'var(--color-dashboard-sky-border)' },
  amber: { fg: 'var(--color-dashboard-amber)', bg: 'var(--color-dashboard-amber-bg)', border: 'var(--color-dashboard-amber-border)' },
  coral: { fg: 'var(--color-dashboard-coral)', bg: 'var(--color-dashboard-coral-bg)', border: 'var(--color-dashboard-coral-border)' },
};

// Default fallback for when a category is not found
const DEFAULT_CATEGORY = CATEGORY_VARS.teal;

// Helper function to safely get category vars with fallback
const getCategoryVars = (category) => CATEGORY_VARS[category] || DEFAULT_CATEGORY;

const PIPELINE_STAGES = [
  { key: 'draft', label: 'Draft', category: 'neutral' },
  { key: 'sent', label: 'Sent', category: 'amber' },
  { key: 'accepted', label: 'Accepted', category: 'teal' },
  { key: 'converted', label: 'Converted', category: 'violet' },
  { key: 'rejected', label: 'Rejected', category: 'danger' },
  { key: 'expired', label: 'Expired', category: 'danger' },
];

const PROJECT_TYPE_LABEL = { general: 'General', translation: 'Translation', interpretation: 'Interpretation' };
const PROJECT_TYPE_CATEGORY = { general: 'sky', translation: 'teal', interpretation: 'violet' };

const toneOf = (status) => TONE_VARS[STATUS_TONE[(status || '').toLowerCase()] || 'neutral'];

function timeGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function initialsOf(name) {
  if (!name) return '—';
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase();
}

/* ─────────────────────────────────────────────────────────────────────────
   Delta pill
───────────────────────────────────────────────────────────────────────── */
function Delta({ current, previous, invert = false }) {
  if (previous === undefined || previous === null || previous === 0) return null;
  const pct = ((current - previous) / Math.abs(previous)) * 100;
  if (!isFinite(pct)) return null;
  const up = pct >= 0;
  const good = invert ? !up : up;
  const tone = good ? 'var(--color-dashboard-success)' : 'var(--color-dashboard-danger)';
  return (
    <span className="inline-flex items-center gap-0.5 text-xs font-bold" style={{ color: tone }}>
      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">{up ? ICON.up : ICON.down}</svg>
      {Math.abs(pct).toFixed(1)}%
    </span>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Metric card - Clickable with navigation
───────────────────────────────────────────────────────────────────────── */
function MetricCard({ label, value, icon, category, loading, current, previous, invert, onClick }) {
  const c = getCategoryVars(category);
  return (
    <div 
      className="dashboard-card dashboard-card-hover p-5 cursor-pointer transition-all duration-200"
      onClick={onClick}
      style={{ cursor: 'pointer' }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0" style={{ background: c.bg, border: `1px solid ${c.border}` }}>
          <svg className="w-5 h-5" fill="none" stroke={c.fg} viewBox="0 0 24 24">{icon}</svg>
        </div>
        {!loading && current !== undefined && <Delta current={current} previous={previous} invert={invert} />}
      </div>
      <p className="text-[11px] font-bold uppercase mb-1" style={{ color: 'var(--color-dashboard-text-muted)', letterSpacing: 'var(--letter-spacing-wider)' }}>{label}</p>
      {loading ? (
        <div className="h-8 w-20 rounded animate-pulse" style={{ background: 'var(--color-dashboard-bg-sunken)' }} />
      ) : (
        <p className="font-display font-extrabold text-3xl leading-none" style={{ color: 'var(--color-dashboard-text-primary)', fontVariantNumeric: 'tabular-nums' }}>{value}</p>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   New Translators Section - Shows 4 latest translators
───────────────────────────────────────────────────────────────────────── */
function NewTranslatorsSection({ translators, loading, onViewAll }) {
  const latestTranslators = useMemo(() => {
    if (!translators || translators.length === 0) return [];
    // Sort by created date descending and take first 4
    return [...translators]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 4);
  }, [translators]);

  return (
    <div className="dashboard-card p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-display font-bold text-lg" style={{ color: 'var(--color-dashboard-text-primary)' }}>New Translators</h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--color-dashboard-text-muted)' }}>Latest translators to join the platform</p>
        </div>
        <button
          onClick={onViewAll}
          className="text-sm font-semibold flex items-center gap-1 transition-colors"
          style={{ color: 'var(--color-dashboard-accent)' }}
        >
          View all
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.arrow}</svg>
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full animate-pulse" style={{ background: 'var(--color-dashboard-bg-sunken)' }} />
              <div className="h-4 w-20 rounded animate-pulse mt-2" style={{ background: 'var(--color-dashboard-bg-sunken)' }} />
              <div className="h-3 w-16 rounded animate-pulse mt-1" style={{ background: 'var(--color-dashboard-bg-sunken)' }} />
            </div>
          ))}
        </div>
      ) : latestTranslators.length === 0 ? (
        <p className="text-sm py-6 text-center" style={{ color: 'var(--color-dashboard-text-muted)' }}>No translators have joined yet.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {latestTranslators.map((translator) => {
            const user = translator.user || {};
            const fullName = user.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Unknown';
            const avatar = user.profilePictureUrl || null;
            const joinedDate = translator.createdAt || user.createdAt;
            const formattedDate = joinedDate ? new Date(joinedDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Recently';

            return (
              <div key={translator.id} className="flex flex-col items-center text-center group cursor-pointer" onClick={() => window.location.href = `/dashboard/translators/${translator.id}`}>
                <div className="relative">
                  {avatar ? (
                    <img
                      src={avatar}
                      alt={fullName}
                      className="w-16 h-16 rounded-full object-cover ring-2 transition-shadow group-hover:ring-4"
                      style={{ ringColor: 'var(--color-dashboard-accent-light)', borderColor: 'var(--color-dashboard-border-soft)' }}
                    />
                  ) : (
                    <div
                      className="w-16 h-16 rounded-full flex items-center justify-center text-lg font-bold transition-shadow group-hover:ring-4"
                      style={{
                        background: 'var(--color-dashboard-accent-light)',
                        color: 'var(--color-dashboard-accent-strong)',
                        ringColor: 'var(--color-dashboard-accent-light)',
                      }}
                    >
                      {initialsOf(fullName)}
                    </div>
                  )}
                  {translator.isApproved && (
                    <div
                      className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center"
                      style={{ background: 'var(--color-dashboard-success)', borderColor: 'white' }}
                    >
                      <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                </div>
                <p className="text-sm font-semibold mt-2 truncate max-w-full" style={{ color: 'var(--color-dashboard-text-primary)' }}>{fullName}</p>
                <p className="text-[10px] font-medium flex items-center gap-1 mt-0.5" style={{ color: 'var(--color-dashboard-text-muted)' }}>
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.calendar}</svg>
                  {formattedDate}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Financial health strip — outstanding revenue, conversion rate, avg
   invoice value. All three come straight off dashboardData.financials.
───────────────────────────────────────────────────────────────────────── */
function FinancialHealthStrip({ financials, loading }) {
  const items = [
    {
      label: 'Outstanding revenue',
      value: loading ? null : money(financials.outstandingRevenue || 0),
      hint: 'Invoiced but not yet collected',
      category: 'amber',
    },
    {
      label: 'Quote → invoice rate',
      value: loading ? null : `${(financials.conversionRate || 0).toFixed(0)}%`,
      hint: 'Quotations accepted this period',
      category: 'teal',
    },
    {
      label: 'Avg. invoice value',
      value: loading ? null : money(financials.averageInvoiceValue || 0),
      hint: 'Across all invoices this period',
      category: 'sky',
    },
  ];
  return (
    <div className="dashboard-card p-5 grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-0 mb-5">
      {items.map((it, i) => {
        const c = getCategoryVars(it.category);
        return (
          <div key={it.label} className="flex items-center gap-3 sm:px-5" style={{ borderLeft: i > 0 ? '1px solid var(--color-dashboard-border-soft)' : 'none' }}>
            <span className="w-1.5 h-8 rounded-full shrink-0" style={{ background: c.fg, opacity: 0.85 }} />
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase mb-0.5" style={{ color: 'var(--color-dashboard-text-muted)', letterSpacing: 'var(--letter-spacing-wider)' }}>{it.label}</p>
              {loading ? (
                <div className="h-6 w-24 rounded animate-pulse" style={{ background: 'var(--color-dashboard-bg-sunken)' }} />
              ) : (
                <p className="font-display font-bold text-xl leading-none" style={{ color: 'var(--color-dashboard-text-primary)', fontVariantNumeric: 'tabular-nums' }}>{it.value}</p>
              )}
              <p className="text-[11px] mt-1 truncate" style={{ color: 'var(--color-dashboard-text-faint)' }}>{it.hint}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Quotation pipeline — stacked bar + legend across every status the
   backend already counts (draft/sent/accepted/converted/rejected/expired).
───────────────────────────────────────────────────────────────────────── */
function QuotationPipeline({ counts, loading }) {
  const total = PIPELINE_STAGES.reduce((sum, s) => sum + (counts?.[s.key] || 0), 0);

  return (
    <div className="dashboard-card p-6">
      <h2 className="font-display font-bold text-lg mb-1" style={{ color: 'var(--color-dashboard-text-primary)' }}>Quotation pipeline</h2>
      <p className="text-xs mb-5" style={{ color: 'var(--color-dashboard-text-muted)' }}>Where deals stand this period</p>

      {loading ? (
        <div className="h-4 w-full rounded-full animate-pulse" style={{ background: 'var(--color-dashboard-bg-sunken)' }} />
      ) : total === 0 ? (
        <p className="text-sm py-4" style={{ color: 'var(--color-dashboard-text-muted)' }}>No quotations created in this period yet.</p>
      ) : (
        <>
          <div className="flex w-full h-3 rounded-full overflow-hidden mb-5" style={{ background: 'var(--color-dashboard-bg-sunken)' }}>
            {PIPELINE_STAGES.map((s) => {
              const count = counts?.[s.key] || 0;
              if (count === 0) return null;
              const c = getCategoryVars(s.category);
              return <div key={s.key} style={{ width: `${(count / total) * 100}%`, background: c.fg }} title={`${s.label}: ${count}`} />;
            })}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {PIPELINE_STAGES.map((s) => {
              const count = counts?.[s.key] || 0;
              const c = getCategoryVars(s.category);
              return (
                <div key={s.key} className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ background: c.fg }} />
                  <span className="text-xs" style={{ color: 'var(--color-dashboard-text-muted)' }}>{s.label}</span>
                  <span className="text-xs font-bold ml-auto" style={{ color: 'var(--color-dashboard-text-primary)', fontVariantNumeric: 'tabular-nums' }}>{count}</span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Project type mix — translation / interpretation / general, from
   dashboardData.projectTypes (count + revenue per type).
───────────────────────────────────────────────────────────────────────── */
function ProjectTypeMix({ projectTypes, loading, formatCurrency }) {
  const total = (projectTypes || []).reduce((sum, t) => sum + (t.count || 0), 0);

  return (
    <div className="dashboard-card p-6">
      <h2 className="font-display font-bold text-lg mb-1" style={{ color: 'var(--color-dashboard-text-primary)' }}>Project type mix</h2>
      <p className="text-xs mb-4" style={{ color: 'var(--color-dashboard-text-muted)' }}>Quotation volume by service type</p>
      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-8 rounded animate-pulse" style={{ background: 'var(--color-dashboard-bg-sunken)' }} />)}</div>
      ) : !projectTypes || projectTypes.length === 0 || total === 0 ? (
        <p className="text-sm py-4" style={{ color: 'var(--color-dashboard-text-muted)' }}>No quotations in this period yet.</p>
      ) : (
        projectTypes.map((t, i) => {
          const category = PROJECT_TYPE_CATEGORY[t.type] || 'sky';
          const c = getCategoryVars(category);
          const pct = total > 0 ? Math.round(((t.count || 0) / total) * 100) : 0;
          return (
            <div key={t.type || i} className="mb-3 last:mb-0">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{PROJECT_TYPE_LABEL[t.type] || STATUS_LABEL(t.type)}</span>
                <span className="text-xs font-bold" style={{ color: 'var(--color-dashboard-text-muted)', fontVariantNumeric: 'tabular-nums' }}>
                  {t.count} · {formatCurrency(t.revenue)}
                </span>
              </div>
              <div className="h-2 rounded-full w-full overflow-hidden" style={{ background: 'var(--color-dashboard-bg-sunken)' }}>
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: c.fg }} />
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Pinned announcements — team-wide notices, pulled separately since
   they're not part of the dateFilter-scoped dashboard response.
───────────────────────────────────────────────────────────────────────── */
function PinnedAnnouncements({ announcements, loading }) {
  if (loading) {
    return (
      <div className="dashboard-card p-6">
        <div className="h-5 w-40 rounded animate-pulse mb-4" style={{ background: 'var(--color-dashboard-bg-sunken)' }} />
        <div className="space-y-2">{[1, 2].map((i) => <div key={i} className="h-12 rounded animate-pulse" style={{ background: 'var(--color-dashboard-bg-sunken)' }} />)}</div>
      </div>
    );
  }
  if (!announcements || announcements.length === 0) return null;

  return (
    <div className="dashboard-card p-6" style={{ borderColor: 'var(--color-dashboard-amber-border)' }}>
      <div className="flex items-center gap-2 mb-4">
        <svg className="w-4 h-4" fill="var(--color-dashboard-amber)" stroke="var(--color-dashboard-amber)" viewBox="0 0 24 24">{ICON.pin}</svg>
        <h2 className="font-display font-bold text-lg" style={{ color: 'var(--color-dashboard-text-primary)' }}>Pinned announcements</h2>
      </div>
      <div className="space-y-3">
        {announcements.slice(0, 3).map((a) => (
          <div key={a.id} className="p-3 rounded-lg" style={{ background: 'var(--color-dashboard-amber-bg)', border: '1px solid var(--color-dashboard-amber-border)' }}>
            <p className="text-sm font-semibold mb-0.5" style={{ color: 'var(--color-dashboard-text-primary)' }}>{a.title}</p>
            {a.excerpt && <p className="text-xs line-clamp-2" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{a.excerpt}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Revenue trend chart
───────────────────────────────────────────────────────────────────────── */
function RevenueChart({ data, loading }) {
  const W = 880;
  const H = 200;
  const PAD = 6;

  const points = useMemo(() => {
    if (!data || data.length === 0) return [];
    const max = Math.max(...data.map((d) => d.revenue), 1);
    const min = Math.min(...data.map((d) => d.revenue), 0);
    const range = max - min || 1;
    const step = data.length > 1 ? (W - PAD * 2) / (data.length - 1) : 0;
    return data.map((d, i) => ({ x: PAD + step * i, y: PAD + (H - PAD * 2) * (1 - (d.revenue - min) / range), ...d }));
  }, [data]);

  const [hover, setHover] = useState(null);

  if (loading) {
    return <div className="h-[200px] w-full animate-pulse rounded-lg" style={{ background: 'var(--color-dashboard-bg-sunken)' }} />;
  }
  if (points.length === 0) {
    return <div className="h-[200px] flex items-center justify-center"><p className="text-sm" style={{ color: 'var(--color-dashboard-text-muted)' }}>No revenue recorded for this period yet.</p></div>;
  }

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const fillPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${H} L ${points[0].x.toFixed(1)} ${H} Z`;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: '200px' }} preserveAspectRatio="none">
        <defs>
          <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-dashboard-accent)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--color-dashboard-accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} stroke="var(--color-dashboard-border-soft)" strokeWidth="1" />)}
        <path d={fillPath} fill="url(#revenueFill)" stroke="none" />
        <path d={linePath} fill="none" stroke="var(--color-dashboard-accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => (
          <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <rect x={p.x - (W / points.length) / 2} y={0} width={W / points.length} height={H} fill="transparent" />
            <circle cx={p.x} cy={p.y} r={hover === i ? 5 : 3} fill="var(--color-dashboard-bg)" stroke="var(--color-dashboard-accent)" strokeWidth="2.5" style={{ transition: 'r var(--transition-dashboard-fast)' }} />
          </g>
        ))}
      </svg>
      <div className="flex justify-between mt-2 px-1.5">
        {points.map((p, i) => (
          <span key={i} className="text-[11px] font-semibold transition-colors duration-150" style={{ color: hover === i ? 'var(--color-dashboard-accent-strong)' : 'var(--color-dashboard-text-faint)', fontVariantNumeric: 'tabular-nums' }}>
            {new Date(p.month).toLocaleDateString('en-GB', { month: 'short' })}
          </span>
        ))}
      </div>
      {hover !== null && points[hover] && (
        <div className="absolute pointer-events-none text-center" style={{ left: `${(points[hover].x / W) * 100}%`, top: '-12px', transform: 'translate(-50%, -100%)' }}>
          <p className="text-xs font-bold whitespace-nowrap px-2.5 py-1 rounded-md" style={{ color: 'var(--color-dashboard-text-inverse)', background: 'var(--color-dashboard-text-primary)' }}>{money(points[hover].revenue)}</p>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const t = toneOf(status);
  return (
    <span className="inline-flex items-center text-[10px] font-bold uppercase px-1.5 py-0.5 rounded shrink-0" style={{ color: t.fg, background: t.bg, border: `1px solid ${t.border}`, letterSpacing: 'var(--letter-spacing-wide)' }}>
      {STATUS_LABEL(status)}
    </span>
  );
}

function ActivityRow({ name, reference, date, status, value, last }) {
  const [hover, setHover] = useState(false);
  return (
    <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      className="flex items-center justify-between gap-3 py-3 px-2 -mx-2 rounded-lg"
      style={{ borderBottom: last ? 'none' : '1px solid var(--color-dashboard-border-soft)', background: hover ? 'var(--color-dashboard-bg-hover)' : 'transparent', transition: 'background var(--transition-dashboard-fast)' }}>
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 font-bold text-xs" style={{ background: 'var(--color-dashboard-accent-light)', color: 'var(--color-dashboard-accent-strong)' }}>{initialsOf(name)}</div>
        <div className="min-w-0">
          <p className="text-sm font-semibold truncate" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{name}</p>
          <p className="text-xs truncate mt-0.5 flex items-center gap-1.5" style={{ color: 'var(--color-dashboard-text-muted)' }}>
            <StatusBadge status={status} />
            <span className="truncate">{reference} · {date}</span>
          </p>
        </div>
      </div>
      <span className="text-sm font-bold shrink-0" style={{ color: 'var(--color-dashboard-text-primary)', fontVariantNumeric: 'tabular-nums' }}>{value}</span>
    </div>
  );
}

function LanguagePairRow({ source, target, value, index, last }) {
  const c = index % 2 === 0 ? getCategoryVars('sky') : getCategoryVars('violet');
  return (
    <div className="flex items-center justify-between gap-3 py-3" style={{ borderBottom: last ? 'none' : '1px solid var(--color-dashboard-border-soft)' }}>
      <div className="flex items-center gap-3 min-w-0">
        <span className="text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center shrink-0" style={{ color: c.fg, background: c.bg, border: `1px solid ${c.border}` }}>{index + 1}</span>
        <p className="text-sm font-semibold flex items-center gap-1.5 truncate" style={{ color: 'var(--color-dashboard-text-secondary)' }}>
          {source}
          <svg className="w-3 h-3 shrink-0" fill="none" stroke="var(--color-dashboard-text-faint)" viewBox="0 0 24 24">{ICON.arrow}</svg>
          {target}
        </p>
      </div>
      <span className="text-sm font-bold shrink-0" style={{ color: 'var(--color-dashboard-text-primary)', fontVariantNumeric: 'tabular-nums' }}>{value}</span>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Main page
───────────────────────────────────────────────────────────────────────── */
export default function DashboardHome() {
  const navigate = useNavigate();
  const [feedTab, setFeedTab] = useState('invoices');
  const FEED_TABS = [
    { key: 'invoices', label: 'Invoices' },
    { key: 'quotations', label: 'Quotations' },
    { key: 'orders', label: 'Orders' },
  ];

  const { dashboardData, loading, error, fetchDashboard, updateFilters, formatCurrency, currentFilters } = useDashboard();
  const { user } = useAuth();
  const { invoices, fetchInvoices } = useInvoices();
  const { quotations, fetchQuotations } = useQuotations();
  const { purchaseOrders, fetchPurchaseOrders } = usePurchaseOrders();
  const { getPinned } = useAnnouncements();
  const { allTranslators, fetchAllTranslators, loading: translatorsLoading } = useTranslatorPortal();

  const [pinnedAnnouncements, setPinnedAnnouncements] = useState([]);
  const [pinnedLoading, setPinnedLoading] = useState(true);

  useEffect(() => {
    fetchDashboard({ period: PERIOD.MONTH });
    fetchInvoices();
    fetchQuotations();
    fetchPurchaseOrders();
    fetchAllTranslators();
    (async () => {
      setPinnedLoading(true);
      const result = await getPinned();
      if (result.success) setPinnedAnnouncements(result.data);
      setPinnedLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const counts = dashboardData?.counts || {};
  const financials = dashboardData?.financials || {};
  const previous = dashboardData?.previousPeriod || {};
  const languagePairs = dashboardData?.languagePairs || [];
  const projectTypes = dashboardData?.projectTypes || [];
  const revenueByMonth = dashboardData?.revenueByMonth || [];
  const firstName = user?.firstName || user?.fullName?.split(' ')?.[0] || 'there';

  // Get total translator count
  const totalTranslators = allTranslators?.length || 0;
  const previousTranslators = previous?.translators?.total || 0;

  const feedItems = feedTab === 'invoices' ? invoices : feedTab === 'quotations' ? quotations : purchaseOrders;
  const feedType = feedTab === 'invoices' ? 'invoice' : feedTab === 'quotations' ? 'quotation' : 'order';

  const referenceOf = (item) => (feedType === 'invoice' ? item.invoiceNumber : feedType === 'quotation' ? item.quotationNumber : item.poNumber);
  const clientOf = (item) => item.clientName || item.vendorName || 'Unknown';
  const amountOf = (item) => item.totalDue || item.totalAmount || 0;
  const dateOf = (item) => {
    const d = item.dueDate || item.issueDate || item.orderDate || item.createdAt;
    return d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '—';
  };

  if (error) {
    return (
      <div className="dashboard-container py-16 text-center">
        <p className="font-semibold text-sm" style={{ color: 'var(--color-dashboard-text-primary)' }}>Couldn't load the dashboard</p>
        <p className="text-sm mt-1" style={{ color: 'var(--color-dashboard-text-muted)' }}>{error}</p>
        <button onClick={() => fetchDashboard({ period: PERIOD.MONTH })} className="ets-btn-primary mt-5 mx-auto">Try again</button>
      </div>
    );
  }

  return (
    <div className="dashboard-container" style={{ background: 'var(--color-dashboard-bg-canvas)' }}>

      {/* ── Hero banner ── */}
      <div className="dashboard-hero p-7 sm:p-9 mb-7 relative overflow-hidden">
        <svg className="absolute -right-10 -top-10 w-56 h-56 opacity-[0.12]" viewBox="0 0 200 200" fill="none"><circle cx="100" cy="100" r="100" fill="white" /></svg>
        <svg className="absolute right-16 -bottom-16 w-40 h-40 opacity-[0.10]" viewBox="0 0 200 200" fill="none"><circle cx="100" cy="100" r="100" fill="white" /></svg>
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[11px] font-bold uppercase mb-2 inline-flex items-center gap-2" style={{ color: 'var(--color-dashboard-text-inverse-muted)', letterSpacing: 'var(--letter-spacing-widest)' }}>
              <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ background: '#ffffff', boxShadow: '0 0 0 3px rgba(255,255,255,0.25)' }} />
              Earthwide Translations
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight mb-3" style={{ color: 'var(--color-dashboard-text-inverse)' }}>{timeGreeting()}, {firstName}</h1>
            <div className="flex items-end gap-3 flex-wrap">
              {loading ? (
                <div className="h-10 w-56 rounded animate-pulse" style={{ background: 'rgba(255,255,255,0.18)' }} />
              ) : (
                <p className="font-display font-extrabold text-4xl leading-none" style={{ color: 'var(--color-dashboard-text-inverse)', fontVariantNumeric: 'tabular-nums' }}>{money(financials.paidRevenue || 0)}</p>
              )}
              {!loading && <Delta current={financials.paidRevenue || 0} previous={previous.paidRevenue} />}
            </div>
            <p className="text-sm mt-1.5" style={{ color: 'var(--color-dashboard-text-inverse-muted)' }}>
              {loading ? '\u00A0' : `revenue collected from ${counts.invoices?.paid || 0} settled invoices`}
            </p>
          </div>
          <select
            value={currentFilters?.period || PERIOD.MONTH}
            onChange={(e) => updateFilters({ period: e.target.value })}
            className="text-sm font-semibold outline-none rounded-full px-4 py-2 cursor-pointer"
            style={{ color: '#ffffff', background: 'rgba(255,255,255,0.16)', border: '1px solid rgba(255,255,255,0.30)' }}
          >
            <option style={{ color: '#0f3438' }} value={PERIOD.TODAY}>Today</option>
            <option style={{ color: '#0f3438' }} value={PERIOD.WEEK}>This week</option>
            <option style={{ color: '#0f3438' }} value={PERIOD.MONTH}>This month</option>
            <option style={{ color: '#0f3438' }} value={PERIOD.QUARTER}>This quarter</option>
            <option style={{ color: '#0f3438' }} value={PERIOD.YEAR}>This year</option>
            <option style={{ color: '#0f3438' }} value={PERIOD.ALL}>All time</option>
          </select>
        </div>
      </div>

      {/* ── Pinned announcements ── */}
      {(pinnedLoading || pinnedAnnouncements.length > 0) && (
        <div className="mb-5">
          <PinnedAnnouncements announcements={pinnedAnnouncements} loading={pinnedLoading} />
        </div>
      )}

      {/* ── Financial health strip ── */}
      <FinancialHealthStrip financials={financials} loading={loading} />

      {/* ── Metric cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        <MetricCard 
          label="Invoices" 
          value={loading ? '—' : counts.invoices?.total ?? 0} 
          icon={ICON.invoice} 
          category="teal" 
          loading={loading} 
          current={counts.invoices?.total} 
          previous={previous.invoices?.total}
          onClick={() => navigate('/dashboard/invoices')}
        />
        <MetricCard 
          label="Translators" 
          value={loading ? '—' : totalTranslators} 
          icon={ICON.users} 
          category="coral" 
          loading={loading || translatorsLoading} 
          current={totalTranslators} 
          previous={previousTranslators}
          onClick={() => navigate('/dashboard/translators')}
        />
        <MetricCard 
          label="Quotations" 
          value={loading ? '—' : counts.quotations?.total ?? 0} 
          icon={ICON.quote} 
          category="violet" 
          loading={loading} 
          current={counts.quotations?.total} 
          previous={previous.quotations?.total}
          onClick={() => navigate('/dashboard/quotations')}
        />
        <MetricCard 
          label="Orders" 
          value={loading ? '—' : counts.purchaseOrders?.total ?? 0} 
          icon={ICON.order} 
          category="sky" 
          loading={loading} 
          current={counts.purchaseOrders?.total} 
          previous={previous.purchaseOrders?.total}
          onClick={() => navigate('/dashboard/orders')}
        />
      </div>

      {/* ── New Translators Section ── */}
      <div className="mb-7">
        <NewTranslatorsSection
          translators={allTranslators}
          loading={translatorsLoading}
          onViewAll={() => navigate('/dashboard/translators')}
        />
      </div>

      {/* ── Chart + activity grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        <div className="lg:col-span-2 dashboard-card p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display font-bold text-lg" style={{ color: 'var(--color-dashboard-text-primary)' }}>Revenue by month</h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--color-dashboard-text-muted)' }}>Settled invoice income over time</p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ color: 'var(--color-dashboard-accent-strong)', background: 'var(--color-dashboard-accent-light)' }}>
              {currentFilters?.period === PERIOD.MONTH ? 'Monthly' : 'Trend'}
            </span>
          </div>
          <RevenueChart data={revenueByMonth} loading={loading} />
        </div>

        <div className="dashboard-card p-6">
          <h2 className="font-display font-bold text-lg mb-1" style={{ color: 'var(--color-dashboard-text-primary)' }}>Top language pairs</h2>
          <p className="text-xs mb-3" style={{ color: 'var(--color-dashboard-text-muted)' }}>By revenue this period</p>
          {loading ? (
            <div className="space-y-3 py-2">{[1, 2, 3, 4].map((i) => <div key={i} className="h-8 rounded animate-pulse" style={{ background: 'var(--color-dashboard-bg-sunken)' }} />)}</div>
          ) : languagePairs.length === 0 ? (
            <p className="text-sm py-6" style={{ color: 'var(--color-dashboard-text-muted)' }}>No language-pair data for this period yet.</p>
          ) : (
            languagePairs.slice(0, 5).map((pair, i) => (
              <LanguagePairRow key={i} index={i} source={pair.source} target={pair.target} value={formatCurrency(pair.revenue)} last={i === Math.min(languagePairs.length, 5) - 1} />
            ))
          )}
        </div>
      </div>

      {/* ── Pipeline + project mix ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <QuotationPipeline counts={counts.quotations} loading={loading} />
        <ProjectTypeMix projectTypes={projectTypes} loading={loading} formatCurrency={formatCurrency} />
      </div>

      {/* ── Activity feed ── */}
      <div className="dashboard-card p-6">
        <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
          <div>
            <h2 className="font-display font-bold text-lg" style={{ color: 'var(--color-dashboard-text-primary)' }}>Recent activity</h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--color-dashboard-text-muted)' }}>Latest documents across your workspace</p>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-full" style={{ background: 'var(--color-dashboard-bg-sunken)' }}>
            {FEED_TABS.map((t) => (
              <button key={t.key} onClick={() => setFeedTab(t.key)}
                className="text-xs font-bold uppercase px-3.5 py-1.5 rounded-full transition-colors duration-150"
                style={{ color: feedTab === t.key ? '#ffffff' : 'var(--color-dashboard-text-muted)', background: feedTab === t.key ? 'var(--color-dashboard-accent)' : 'transparent', letterSpacing: 'var(--letter-spacing-wide)' }}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
        {loading ? (
          <div className="space-y-3 py-2">{[1, 2, 3, 4].map((i) => <div key={i} className="h-9 rounded animate-pulse" style={{ background: 'var(--color-dashboard-bg-sunken)' }} />)}</div>
        ) : !feedItems || feedItems.length === 0 ? (
          <p className="text-sm py-6" style={{ color: 'var(--color-dashboard-text-muted)' }}>No {feedTab} yet — once you create one, it shows up here.</p>
        ) : (
          feedItems.slice(0, 5).map((item, i) => (
            <ActivityRow key={item.id} name={clientOf(item)} reference={referenceOf(item)} date={dateOf(item)} status={item.status} value={money(amountOf(item))} last={i === Math.min(feedItems.length, 5) - 1} />
          ))
        )}
      </div>
    </div>
  );
}