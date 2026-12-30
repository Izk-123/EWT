/**
 * Earthwide Translations Ltd — Translator Management
 * src/pages/admin/TranslatorsPage.jsx
 */
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  LayoutGrid,
  Rows3,
  Users,
  UserCheck,
  Clock,
  FolderCheck,
  TrendingUp,
  RefreshCw,
  MapPin,
  Mail,
  Calendar,
  Check,
  X,
  ArrowUpRight,
  ChevronDown,
  CircleAlert,
} from 'lucide-react';
import { useTranslatorPortal, TRANSLATOR_STATUS } from '../../context/TranslatorPortalContext';
import { useUsers } from '../../context/UserContext';
import { ProgressRing } from '../../components/translator_portal/ProfileFormUI';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'completed', label: 'Completed' },
  { key: 'incomplete', label: 'Incomplete' },
  { key: 'pending', label: 'Pending review' },
  { key: 'approved', label: 'Approved' },
];

const SORTS = [
  { key: 'recent', label: 'Newest first' },
  { key: 'completion_desc', label: 'Completion: high to low' },
  { key: 'completion_asc', label: 'Completion: low to high' },
  { key: 'name_asc', label: 'Name: A to Z' },
];

const STATUS_BADGE = {
  [TRANSLATOR_STATUS.APPROVED]: { className: 'dashboard-badge-success', label: 'Approved' },
  [TRANSLATOR_STATUS.PROFILE_PENDING]: { className: 'dashboard-badge-warning', label: 'Pending review' },
  [TRANSLATOR_STATUS.REJECTED]: { className: 'dashboard-badge-danger', label: 'Rejected' },
  [TRANSLATOR_STATUS.SUSPENDED]: { className: 'dashboard-badge-danger', label: 'Suspended' },
  [TRANSLATOR_STATUS.EMAIL_VERIFIED]: { className: '', label: 'Draft' },
  [TRANSLATOR_STATUS.PENDING_VERIFICATION]: { className: '', label: 'Unverified' },
};

function StatusBadge({ status }) {
  const meta = STATUS_BADGE[status] || { className: '', label: 'Draft' };
  const fallbackClass = 'bg-dashboard-bg-sunken text-dashboard-text-muted border border-dashboard-border-soft';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold ${meta.className || fallbackClass}`}
    >
      {meta.label}
    </span>
  );
}

function Avatar({ user, size = 44 }) {
  const initials = useMemo(() => {
    const first = user?.firstName?.charAt(0) || '';
    const last = user?.lastName?.charAt(0) || '';
    return (first + last).toUpperCase() || 'T';
  }, [user]);

  if (user?.profilePictureUrl) {
    return (
      <img
        src={user.profilePictureUrl}
        alt=""
        style={{ width: size, height: size }}
        className="rounded-full object-cover shrink-0"
      />
    );
  }
  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-full bg-dashboard-accent flex items-center justify-center text-white font-bold shrink-0"
    >
      <span style={{ fontSize: size * 0.36 }}>{initials}</span>
    </div>
  );
}

export default function TranslatorsPage() {
  const navigate = useNavigate();
  const { allTranslators, fetchAllTranslators, approveTranslator, rejectTranslator, loading } = useTranslatorPortal();
  const { formatDate } = useUsers();

  const [view, setView] = useState('grid');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('recent');
  const [search, setSearch] = useState('');
  const [sortOpen, setSortOpen] = useState(false);
  const [actioningId, setActioningId] = useState(null);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', message }

  useEffect(() => {
    fetchAllTranslators();
  }, [fetchAllTranslators]);

  useEffect(() => {
    if (!feedback) return;
    const t = setTimeout(() => setFeedback(null), 3500);
    return () => clearTimeout(t);
  }, [feedback]);

  // ═══════════════════════ STATS ═══════════════════════
  const stats = useMemo(() => {
    const total = allTranslators.length;
    const completed = allTranslators.filter((t) => t.profileCompleted).length;
    const approved = allTranslators.filter((t) => t.isApproved).length;
    const pendingReview = allTranslators.filter((t) => t.user?.status === TRANSLATOR_STATUS.PROFILE_PENDING).length;
    const avgCompletion = total
      ? Math.round(allTranslators.reduce((sum, t) => sum + (t.profileCompletionPercentage || 0), 0) / total)
      : 0;
    return { total, completed, incomplete: total - completed, approved, pendingReview, avgCompletion };
  }, [allTranslators]);

  // ═══════════════════════ FILTER + SEARCH + SORT ═══════════════════════
  const visibleTranslators = useMemo(() => {
    let list = [...allTranslators];

    if (filter === 'completed') list = list.filter((t) => t.profileCompleted);
    if (filter === 'incomplete') list = list.filter((t) => !t.profileCompleted);
    if (filter === 'pending') list = list.filter((t) => t.user?.status === TRANSLATOR_STATUS.PROFILE_PENDING);
    if (filter === 'approved') list = list.filter((t) => t.isApproved);

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((t) => {
        const name = `${t.user?.firstName || ''} ${t.user?.lastName || ''}`.toLowerCase();
        const email = (t.user?.email || '').toLowerCase();
        const country = (t.country || '').toLowerCase();
        return name.includes(q) || email.includes(q) || country.includes(q);
      });
    }

    switch (sort) {
      case 'completion_desc':
        list.sort((a, b) => (b.profileCompletionPercentage || 0) - (a.profileCompletionPercentage || 0));
        break;
      case 'completion_asc':
        list.sort((a, b) => (a.profileCompletionPercentage || 0) - (b.profileCompletionPercentage || 0));
        break;
      case 'name_asc':
        list.sort((a, b) => {
          const nameA = `${a.user?.firstName || ''} ${a.user?.lastName || ''}`.trim().toLowerCase();
          const nameB = `${b.user?.firstName || ''} ${b.user?.lastName || ''}`.trim().toLowerCase();
          return nameA.localeCompare(nameB);
        });
        break;
      default:
        list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return list;
  }, [allTranslators, filter, search, sort]);

  // ═══════════════════════ ACTIONS ═══════════════════════
  const handleApprove = async (translator) => {
    setActioningId(translator.id);
    const result = await approveTranslator(translator.id);
    setActioningId(null);
    if (result.success) {
      setFeedback({ type: 'success', message: `${translator.user?.firstName || 'Translator'} has been approved.` });
    } else {
      setFeedback({ type: 'error', message: result.error || 'Failed to approve translator.' });
    }
  };

  const handleReject = async (translator) => {
    const reason = window.prompt(`Reason for rejecting ${translator.user?.firstName || 'this translator'}'s profile:`);
    if (reason === null) return; // cancelled
    setActioningId(translator.id);
    const result = await rejectTranslator(translator.id, reason || 'Profile did not meet review criteria.');
    setActioningId(null);
    if (result.success) {
      setFeedback({ type: 'success', message: `${translator.user?.firstName || 'Translator'}'s profile was rejected.` });
    } else {
      setFeedback({ type: 'error', message: result.error || 'Failed to reject translator.' });
    }
  };

  const sortLabel = SORTS.find((s) => s.key === sort)?.label;

  return (
    <div className="max-w-[1280px] mx-auto space-y-6">

      {/* ═══════════════════════ HEADER ═══════════════════════ */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11.5px] font-bold text-dashboard-accent-strong tracking-widest uppercase">
            Admin · Translators
          </p>
          <h1 className="font-display font-extrabold text-[26px] lg:text-[30px] text-dashboard-text-primary tracking-tight mt-1">
            Translator Management
          </h1>
          <p className="text-[13.5px] text-dashboard-text-muted mt-1.5 max-w-lg leading-relaxed">
            Review profile completeness, approve applications, and keep track of your translator network.
          </p>
        </div>
        <button
          onClick={() => fetchAllTranslators()}
          disabled={loading}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-white border-2 border-dashboard-border text-dashboard-text-primary font-display font-bold text-[13px] hover:bg-dashboard-bg-sunken hover:border-dashboard-accent transition-all disabled:opacity-50 shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} strokeWidth={2.4} />
          Refresh
        </button>
      </div>

      {/* ═══════════════════════ FEEDBACK TOAST ═══════════════════════ */}
      {feedback && (
        <div
          className={`flex items-start gap-3 p-4 rounded-xl border ${
            feedback.type === 'success'
              ? 'bg-dashboard-success-bg border-dashboard-success-border'
              : 'bg-dashboard-danger-bg border-dashboard-danger-border'
          }`}
        >
          {feedback.type === 'success' ? (
            <Check className="w-4.5 h-4.5 text-dashboard-success shrink-0 mt-0.5" strokeWidth={2.5} />
          ) : (
            <CircleAlert className="w-4.5 h-4.5 text-dashboard-danger shrink-0 mt-0.5" strokeWidth={2.4} />
          )}
          <p className={`text-[13px] font-semibold ${feedback.type === 'success' ? 'text-dashboard-success' : 'text-dashboard-danger'}`}>
            {feedback.message}
          </p>
        </div>
      )}

      {/* ═══════════════════════ STATS ═══════════════════════ */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="dashboard-card p-4">
          <span className="w-9 h-9 rounded-lg bg-dashboard-sky-bg flex items-center justify-center">
            <Users className="w-4.5 h-4.5 text-dashboard-sky" strokeWidth={2.2} />
          </span>
          <p className="font-display font-extrabold text-[24px] text-dashboard-text-primary mt-3 tabular-nums leading-none">
            {stats.total}
          </p>
          <p className="text-[11.5px] text-dashboard-text-muted mt-1 font-semibold">Total translators</p>
        </div>

        <div className="dashboard-card p-4">
          <span className="w-9 h-9 rounded-lg bg-dashboard-violet-bg flex items-center justify-center">
            <FolderCheck className="w-4.5 h-4.5 text-dashboard-violet" strokeWidth={2.2} />
          </span>
          <p className="font-display font-extrabold text-[24px] text-dashboard-text-primary mt-3 tabular-nums leading-none">
            {stats.completed}
          </p>
          <p className="text-[11.5px] text-dashboard-text-muted mt-1 font-semibold">Complete profiles</p>
        </div>

        <div className="dashboard-card p-4">
          <span className="w-9 h-9 rounded-lg bg-dashboard-amber-bg flex items-center justify-center">
            <Clock className="w-4.5 h-4.5 text-dashboard-amber" strokeWidth={2.2} />
          </span>
          <p className="font-display font-extrabold text-[24px] text-dashboard-text-primary mt-3 tabular-nums leading-none">
            {stats.pendingReview}
          </p>
          <p className="text-[11.5px] text-dashboard-text-muted mt-1 font-semibold">Awaiting review</p>
        </div>

        <div className="dashboard-card p-4">
          <span className="w-9 h-9 rounded-lg bg-dashboard-coral-bg flex items-center justify-center">
            <UserCheck className="w-4.5 h-4.5 text-dashboard-coral" strokeWidth={2.2} />
          </span>
          <p className="font-display font-extrabold text-[24px] text-dashboard-text-primary mt-3 tabular-nums leading-none">
            {stats.approved}
          </p>
          <p className="text-[11.5px] text-dashboard-text-muted mt-1 font-semibold">Approved</p>
        </div>

        <div className="dashboard-card p-4 col-span-2 lg:col-span-1">
          <span className="w-9 h-9 rounded-lg bg-dashboard-accent-light flex items-center justify-center">
            <TrendingUp className="w-4.5 h-4.5 text-dashboard-accent-strong" strokeWidth={2.2} />
          </span>
          <p className="font-display font-extrabold text-[24px] text-dashboard-text-primary mt-3 tabular-nums leading-none">
            {stats.avgCompletion}%
          </p>
          <p className="text-[11.5px] text-dashboard-text-muted mt-1 font-semibold">Avg. completion</p>
        </div>
      </section>

      {/* ═══════════════════════ TOOLBAR ═══════════════════════ */}
      <section className="dashboard-card p-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3.5">
          {/* Search */}
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-dashboard-text-faint absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={2.2} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, or country…"
              className="w-full h-11 pl-10 pr-4 rounded-xl border-2 border-dashboard-border bg-dashboard-bg-sunken text-[13.5px] font-medium text-dashboard-text-primary outline-none transition-colors placeholder:text-dashboard-text-faint placeholder:font-normal focus:ring-4 focus:ring-dashboard-accent/15 focus:border-dashboard-accent"
            />
          </div>

          {/* Sort dropdown */}
          <div className="relative shrink-0">
            <button
              onClick={() => setSortOpen((o) => !o)}
              className="inline-flex items-center gap-2 h-11 px-4 rounded-xl border-2 border-dashboard-border bg-white text-dashboard-text-secondary font-semibold text-[13px] hover:border-dashboard-accent transition-colors w-full lg:w-auto justify-between"
            >
              <span className="truncate">{sortLabel}</span>
              <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${sortOpen ? 'rotate-180' : ''}`} strokeWidth={2.2} />
            </button>
            {sortOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setSortOpen(false)} />
                <div className="absolute right-0 mt-2 w-56 bg-white border border-dashboard-border rounded-xl shadow-dashboard-card-hover z-20 py-1.5">
                  {SORTS.map((s) => (
                    <button
                      key={s.key}
                      onClick={() => {
                        setSort(s.key);
                        setSortOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 text-[13px] font-semibold hover:bg-dashboard-bg-sunken transition-colors flex items-center justify-between ${
                        sort === s.key ? 'text-dashboard-accent-strong' : 'text-dashboard-text-secondary'
                      }`}
                    >
                      {s.label}
                      {sort === s.key && <Check className="w-3.5 h-3.5" strokeWidth={2.75} />}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* View toggle */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-dashboard-bg-sunken border border-dashboard-border-soft shrink-0">
            <button
              onClick={() => setView('grid')}
              aria-label="Grid view"
              className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
                view === 'grid' ? 'bg-white shadow-sm text-dashboard-accent-strong' : 'text-dashboard-text-faint hover:text-dashboard-text-secondary'
              }`}
            >
              <LayoutGrid className="w-4 h-4" strokeWidth={2.2} />
            </button>
            <button
              onClick={() => setView('table')}
              aria-label="Table view"
              className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
                view === 'table' ? 'bg-white shadow-sm text-dashboard-accent-strong' : 'text-dashboard-text-faint hover:text-dashboard-text-secondary'
              }`}
            >
              <Rows3 className="w-4 h-4" strokeWidth={2.2} />
            </button>
          </div>
        </div>

        {/* Filter pills */}
        <div className="flex flex-wrap gap-2 mt-3.5 pt-3.5 border-t border-dashboard-border-soft">
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`h-8 px-3.5 rounded-full text-[12.5px] font-bold transition-all ${
                  active
                    ? 'bg-dashboard-accent text-white shadow-teal'
                    : 'bg-dashboard-bg-sunken text-dashboard-text-secondary hover:bg-dashboard-border-soft'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* ═══════════════════════ CONTENT ═══════════════════════ */}
      {loading && allTranslators.length === 0 ? (
        <div className="dashboard-card p-16 flex flex-col items-center justify-center">
          <RefreshCw className="w-7 h-7 text-dashboard-accent animate-spin" strokeWidth={2.2} />
          <p className="text-[13.5px] font-semibold text-dashboard-text-secondary mt-3">Loading translators…</p>
        </div>
      ) : visibleTranslators.length === 0 ? (
        <div className="dashboard-card p-16 flex flex-col items-center justify-center text-center">
          <span className="w-14 h-14 rounded-2xl bg-dashboard-bg-sunken flex items-center justify-center">
            <Users className="w-6 h-6 text-dashboard-text-faint" strokeWidth={2} />
          </span>
          <p className="font-display font-bold text-[15px] text-dashboard-text-primary mt-4">No translators found</p>
          <p className="text-[13px] text-dashboard-text-muted mt-1 max-w-xs">
            {search ? 'Try a different search term or filter.' : 'No translators match this filter yet.'}
          </p>
        </div>
      ) : view === 'grid' ? (
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {visibleTranslators.map((t) => {
            const isPending = t.user?.status === TRANSLATOR_STATUS.PROFILE_PENDING;
            const done = t.profileCompleted;
            return (
              <div
                key={t.id}
                className="dashboard-card dashboard-card-hover p-5 flex flex-col items-center text-center cursor-pointer"
                onClick={() => navigate(`/dashboard/translators/${t.id}`)}
              >
                <div className="relative">
                  <Avatar user={t.user} size={64} />
                  {t.isApproved && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-dashboard-success flex items-center justify-center ring-2 ring-white">
                      <Check className="w-3 h-3 text-white" strokeWidth={3} />
                    </span>
                  )}
                </div>

                <p className="font-display font-bold text-[13.5px] text-dashboard-text-primary mt-3 truncate max-w-full">
                  {t.user?.firstName || 'Unnamed'} {t.user?.lastName || ''}
                </p>
                <p className="text-[11px] text-dashboard-text-faint truncate max-w-full mt-0.5">
                  {t.country || 'No country set'}
                </p>

                <div className="flex items-center gap-2 mt-3">
                  <ProgressRing percentage={t.profileCompletionPercentage || 0} size={34} />
                  <div className="text-left">
                    <p className={`text-[10.5px] font-bold ${done ? 'text-dashboard-success' : 'text-dashboard-text-secondary'}`}>
                      {done ? 'Complete' : `${t.profileCompletionPercentage || 0}%`}
                    </p>
                  </div>
                </div>

                <div className="mt-3">
                  <StatusBadge status={t.user?.status} />
                </div>

                {isPending && (
                  <div className="flex items-center gap-1.5 mt-3 w-full" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => handleApprove(t)}
                      disabled={actioningId === t.id}
                      className="flex-1 h-8 rounded-lg bg-dashboard-success-bg text-dashboard-success text-[11px] font-bold hover:opacity-80 transition-opacity disabled:opacity-50 flex items-center justify-center gap-1"
                    >
                      <Check className="w-3 h-3" strokeWidth={3} /> Approve
                    </button>
                    <button
                      onClick={() => handleReject(t)}
                      disabled={actioningId === t.id}
                      className="flex-1 h-8 rounded-lg bg-dashboard-danger-bg text-dashboard-danger text-[11px] font-bold hover:opacity-80 transition-opacity disabled:opacity-50 flex items-center justify-center gap-1"
                    >
                      <X className="w-3 h-3" strokeWidth={3} /> Reject
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </section>
      ) : (
        <section className="dashboard-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[880px]">
              <thead>
                <tr className="border-b border-dashboard-border-soft bg-dashboard-bg-sunken">
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase">Translator</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase">Country</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase">Completion</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase">Status</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase">Joined</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleTranslators.map((t) => {
                  const isPending = t.user?.status === TRANSLATOR_STATUS.PROFILE_PENDING;
                  const done = t.profileCompleted;
                  return (
                    <tr
                      key={t.id}
                      className="border-b border-dashboard-border-soft last:border-0 hover:bg-dashboard-bg-sunken transition-colors cursor-pointer"
                      onClick={() => navigate(`/dashboard/translators/${t.id}`)}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar user={t.user} size={38} />
                          <div className="min-w-0">
                            <p className="font-bold text-[13.5px] text-dashboard-text-primary truncate">
                              {t.user?.firstName || 'Unnamed'} {t.user?.lastName || ''}
                            </p>
                            <p className="flex items-center gap-1 text-[11.5px] text-dashboard-text-muted truncate mt-0.5">
                              <Mail className="w-3 h-3 shrink-0" strokeWidth={2.2} />
                              <span className="truncate">{t.user?.email || '—'}</span>
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="flex items-center gap-1.5 text-[13px] font-medium text-dashboard-text-secondary">
                          <MapPin className="w-3.5 h-3.5 text-dashboard-text-faint shrink-0" strokeWidth={2.2} />
                          {t.country || '—'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5 w-32">
                          <div className="flex-1 h-2 rounded-full bg-dashboard-border-soft overflow-hidden">
                            <div
                              className={`h-full rounded-full ${done ? 'bg-dashboard-success' : 'bg-dashboard-accent'}`}
                              style={{ width: `${t.profileCompletionPercentage || 0}%` }}
                            />
                          </div>
                          <span className={`text-[11.5px] font-bold tabular-nums shrink-0 ${done ? 'text-dashboard-success' : 'text-dashboard-text-secondary'}`}>
                            {t.profileCompletionPercentage || 0}%
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={t.user?.status} />
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="flex items-center gap-1.5 text-[12.5px] text-dashboard-text-muted">
                          <Calendar className="w-3.5 h-3.5 text-dashboard-text-faint shrink-0" strokeWidth={2.2} />
                          {formatDate(t.createdAt)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-2">
                          {isPending ? (
                            <>
                              <button
                                onClick={() => handleApprove(t)}
                                disabled={actioningId === t.id}
                                className="h-8 px-3 rounded-lg bg-dashboard-success-bg text-dashboard-success text-[11.5px] font-bold hover:opacity-80 transition-opacity disabled:opacity-50 inline-flex items-center gap-1.5"
                              >
                                <Check className="w-3.5 h-3.5" strokeWidth={2.75} /> Approve
                              </button>
                              <button
                                onClick={() => handleReject(t)}
                                disabled={actioningId === t.id}
                                className="h-8 px-3 rounded-lg bg-dashboard-danger-bg text-dashboard-danger text-[11.5px] font-bold hover:opacity-80 transition-opacity disabled:opacity-50 inline-flex items-center gap-1.5"
                              >
                                <X className="w-3.5 h-3.5" strokeWidth={2.75} /> Reject
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => navigate(`/dashboard/translators/${t.id}`)}
                              className="h-8 px-3 rounded-lg border border-dashboard-border text-dashboard-text-secondary text-[11.5px] font-bold hover:border-dashboard-accent hover:text-dashboard-accent-strong transition-colors inline-flex items-center gap-1.5"
                            >
                              View <ArrowUpRight className="w-3 h-3" strokeWidth={2.5} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Result count */}
      {visibleTranslators.length > 0 && (
        <p className="text-[12px] font-semibold text-dashboard-text-faint text-center">
          Showing {visibleTranslators.length} of {allTranslators.length} translators
        </p>
      )}
    </div>
  );
}