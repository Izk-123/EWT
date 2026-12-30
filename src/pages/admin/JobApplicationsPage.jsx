import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Users,
  Clock,
  Eye,
  Star,
  CheckCircle2,
  XCircle,
  RefreshCw,
  ChevronDown,
  Check,
  CircleAlert,
  Mail,
  Calendar,
  Briefcase,
  ArrowUpRight,
} from 'lucide-react';
import { useJobs, JOB_APPLICATION_STATUS } from '../../context/JobsContext';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: JOB_APPLICATION_STATUS.PENDING, label: 'Pending' },
  { key: JOB_APPLICATION_STATUS.REVIEWING, label: 'Reviewing' },
  { key: JOB_APPLICATION_STATUS.SHORTLISTED, label: 'Shortlisted' },
  { key: JOB_APPLICATION_STATUS.ACCEPTED, label: 'Accepted' },
  { key: JOB_APPLICATION_STATUS.REJECTED, label: 'Rejected' },
  { key: JOB_APPLICATION_STATUS.WITHDRAWN, label: 'Withdrawn' },
];

const SORTS = [
  { key: 'recent', label: 'Newest first' },
  { key: 'oldest', label: 'Oldest first' },
  { key: 'name_asc', label: 'Name: A to Z' },
];

const STATUS_BADGE = {
  [JOB_APPLICATION_STATUS.PENDING]: 'bg-dashboard-bg-sunken text-dashboard-text-muted border border-dashboard-border-soft',
  [JOB_APPLICATION_STATUS.REVIEWING]: 'bg-dashboard-sky-bg text-dashboard-sky border border-dashboard-sky-border',
  [JOB_APPLICATION_STATUS.SHORTLISTED]: 'bg-dashboard-violet-bg text-dashboard-violet border border-dashboard-violet-border',
  [JOB_APPLICATION_STATUS.ACCEPTED]: 'dashboard-badge-success',
  [JOB_APPLICATION_STATUS.REJECTED]: 'dashboard-badge-danger',
  [JOB_APPLICATION_STATUS.WITHDRAWN]: 'bg-dashboard-bg-sunken text-dashboard-text-muted border border-dashboard-border-soft',
};

function StatusBadge({ status }) {
  const cls = STATUS_BADGE[status] || 'bg-dashboard-bg-sunken text-dashboard-text-muted border border-dashboard-border-soft';
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold capitalize ${cls}`}>
      {status}
    </span>
  );
}

function initialsOf(name) {
  if (!name) return '—';
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase();
}

export default function JobApplicationsPage() {
  const navigate = useNavigate();
  const { applications, loading, error, fetchAllApplications, formatDate } = useJobs();

  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('recent');
  const [search, setSearch] = useState('');
  const [sortOpen, setSortOpen] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    fetchAllApplications();
  }, [fetchAllApplications]);

  useEffect(() => {
    if (!feedback) return;
    const t = setTimeout(() => setFeedback(null), 3500);
    return () => clearTimeout(t);
  }, [feedback]);

  // ═══════════════════════ STATS ═══════════════════════
  const stats = useMemo(() => {
    const total = applications.length;
    const pending = applications.filter((a) => a.status === JOB_APPLICATION_STATUS.PENDING).length;
    const shortlisted = applications.filter((a) => a.status === JOB_APPLICATION_STATUS.SHORTLISTED).length;
    const accepted = applications.filter((a) => a.status === JOB_APPLICATION_STATUS.ACCEPTED).length;
    const rejected = applications.filter((a) => a.status === JOB_APPLICATION_STATUS.REJECTED).length;
    return { total, pending, shortlisted, accepted, rejected };
  }, [applications]);

  // ═══════════════════════ FILTER + SEARCH + SORT ═══════════════════════
  const visibleApplications = useMemo(() => {
    let list = [...applications];

    if (filter !== 'all') list = list.filter((a) => a.status === filter);

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((a) => {
        const name = (a.applicantName || '').toLowerCase();
        const email = (a.applicantEmail || '').toLowerCase();
        const jobTitle = (a.jobTitle || a.job?.title || '').toLowerCase();
        return name.includes(q) || email.includes(q) || jobTitle.includes(q);
      });
    }

    switch (sort) {
      case 'oldest':
        list.sort((a, b) => new Date(a.appliedAt) - new Date(b.appliedAt));
        break;
      case 'name_asc':
        list.sort((a, b) => (a.applicantName || '').localeCompare(b.applicantName || ''));
        break;
      default:
        list.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
    }

    return list;
  }, [applications, filter, search, sort]);

  const sortLabel = SORTS.find((s) => s.key === sort)?.label;

  return (
    <div className="max-w-[1280px] mx-auto space-y-6">

      {/* ═══════════════════════ HEADER ═══════════════════════ */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11.5px] font-bold text-dashboard-accent-strong tracking-widest uppercase">
            Admin · Careers
          </p>
          <h1 className="font-display font-extrabold text-[26px] lg:text-[30px] text-dashboard-text-primary tracking-tight mt-1">
            Job Applications
          </h1>
          <p className="text-[13.5px] text-dashboard-text-muted mt-1.5 max-w-lg leading-relaxed">
            Review every application across all job listings and move candidates through your pipeline.
          </p>
        </div>
        <button
          onClick={() => fetchAllApplications()}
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
          <p className="text-[11.5px] text-dashboard-text-muted mt-1 font-semibold">Total applications</p>
        </div>

        <div className="dashboard-card p-4">
          <span className="w-9 h-9 rounded-lg bg-dashboard-amber-bg flex items-center justify-center">
            <Clock className="w-4.5 h-4.5 text-dashboard-amber" strokeWidth={2.2} />
          </span>
          <p className="font-display font-extrabold text-[24px] text-dashboard-text-primary mt-3 tabular-nums leading-none">
            {stats.pending}
          </p>
          <p className="text-[11.5px] text-dashboard-text-muted mt-1 font-semibold">Pending</p>
        </div>

        <div className="dashboard-card p-4">
          <span className="w-9 h-9 rounded-lg bg-dashboard-violet-bg flex items-center justify-center">
            <Star className="w-4.5 h-4.5 text-dashboard-violet" strokeWidth={2.2} />
          </span>
          <p className="font-display font-extrabold text-[24px] text-dashboard-text-primary mt-3 tabular-nums leading-none">
            {stats.shortlisted}
          </p>
          <p className="text-[11.5px] text-dashboard-text-muted mt-1 font-semibold">Shortlisted</p>
        </div>

        <div className="dashboard-card p-4">
          <span className="w-9 h-9 rounded-lg bg-dashboard-accent-light flex items-center justify-center">
            <CheckCircle2 className="w-4.5 h-4.5 text-dashboard-accent-strong" strokeWidth={2.2} />
          </span>
          <p className="font-display font-extrabold text-[24px] text-dashboard-text-primary mt-3 tabular-nums leading-none">
            {stats.accepted}
          </p>
          <p className="text-[11.5px] text-dashboard-text-muted mt-1 font-semibold">Accepted</p>
        </div>

        <div className="dashboard-card p-4 col-span-2 lg:col-span-1">
          <span className="w-9 h-9 rounded-lg bg-dashboard-coral-bg flex items-center justify-center">
            <XCircle className="w-4.5 h-4.5 text-dashboard-coral" strokeWidth={2.2} />
          </span>
          <p className="font-display font-extrabold text-[24px] text-dashboard-text-primary mt-3 tabular-nums leading-none">
            {stats.rejected}
          </p>
          <p className="text-[11.5px] text-dashboard-text-muted mt-1 font-semibold">Rejected</p>
        </div>
      </section>

      {/* ═══════════════════════ TOOLBAR ═══════════════════════ */}
      <section className="dashboard-card p-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3.5">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-dashboard-text-faint absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={2.2} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by applicant name, email, or job title…"
              className="w-full h-11 pl-10 pr-4 rounded-xl border-2 border-dashboard-border bg-dashboard-bg-sunken text-[13.5px] font-medium text-dashboard-text-primary outline-none transition-colors placeholder:text-dashboard-text-faint placeholder:font-normal focus:ring-4 focus:ring-dashboard-accent/15 focus:border-dashboard-accent"
            />
          </div>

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
        </div>

        <div className="flex flex-wrap gap-2 mt-3.5 pt-3.5 border-t border-dashboard-border-soft">
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`h-8 px-3.5 rounded-full text-[12.5px] font-bold transition-all capitalize ${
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
      {loading && applications.length === 0 ? (
        <div className="dashboard-card p-16 flex flex-col items-center justify-center">
          <RefreshCw className="w-7 h-7 text-dashboard-accent animate-spin" strokeWidth={2.2} />
          <p className="text-[13.5px] font-semibold text-dashboard-text-secondary mt-3">Loading applications…</p>
        </div>
      ) : error ? (
        <div className="dashboard-card p-16 flex flex-col items-center justify-center text-center">
          <CircleAlert className="w-7 h-7 text-dashboard-danger" strokeWidth={2} />
          <p className="text-[13.5px] font-semibold text-dashboard-danger mt-3">{error}</p>
        </div>
      ) : visibleApplications.length === 0 ? (
        <div className="dashboard-card p-16 flex flex-col items-center justify-center text-center">
          <span className="w-14 h-14 rounded-2xl bg-dashboard-bg-sunken flex items-center justify-center">
            <Users className="w-6 h-6 text-dashboard-text-faint" strokeWidth={2} />
          </span>
          <p className="font-display font-bold text-[15px] text-dashboard-text-primary mt-4">No applications found</p>
          <p className="text-[13px] text-dashboard-text-muted mt-1 max-w-xs">
            {search ? 'Try a different search term or filter.' : 'Applications will appear here once candidates apply.'}
          </p>
        </div>
      ) : (
        <section className="dashboard-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[920px]">
              <thead>
                <tr className="border-b border-dashboard-border-soft bg-dashboard-bg-sunken">
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase">Applicant</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase">Applied For</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase">Status</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase">Applied</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {visibleApplications.map((app) => (
                  <tr
                    key={app.id}
                    onClick={() => navigate(`/dashboard/jobs/applications/${app.id}`)}
                    className="border-b border-dashboard-border-soft last:border-0 hover:bg-dashboard-bg-sunken transition-colors cursor-pointer"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-dashboard-accent-light flex items-center justify-center shrink-0">
                          <span className="text-[11px] font-bold text-dashboard-accent-strong">
                            {initialsOf(app.applicantName)}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-[13.5px] text-dashboard-text-primary truncate">
                            {app.applicantName}
                          </p>
                          <p className="flex items-center gap-1 text-[11.5px] text-dashboard-text-muted truncate mt-0.5">
                            <Mail className="w-3 h-3 shrink-0" strokeWidth={2.2} />
                            <span className="truncate">{app.applicantEmail}</span>
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="flex items-center gap-1.5 text-[13px] font-medium text-dashboard-text-secondary">
                        <Briefcase className="w-3.5 h-3.5 text-dashboard-text-faint shrink-0" strokeWidth={2.2} />
                        {app.jobTitle || app.job?.title || 'N/A'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="flex items-center gap-1.5 text-[12.5px] text-dashboard-text-muted">
                        <Calendar className="w-3.5 h-3.5 text-dashboard-text-faint shrink-0" strokeWidth={2.2} />
                        {formatDate(app.appliedAt)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end">
                        <button
                          onClick={() => navigate(`/dashboard/jobs/applications/${app.id}`)}
                          className="h-8 px-3 rounded-lg border border-dashboard-border text-dashboard-text-secondary text-[11.5px] font-bold hover:border-dashboard-accent hover:text-dashboard-accent-strong transition-colors inline-flex items-center gap-1.5"
                        >
                          View <ArrowUpRight className="w-3 h-3" strokeWidth={2.5} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {visibleApplications.length > 0 && (
        <p className="text-[12px] font-semibold text-dashboard-text-faint text-center">
          Showing {visibleApplications.length} of {applications.length} applications
        </p>
      )}
    </div>
  );
}