import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  LayoutGrid,
  Rows3,
  Briefcase,
  FileCheck2,
  Clock,
  Ban,
  Users,
  Plus,
  RefreshCw,
  MapPin,
  Calendar,
  Edit2,
  Trash2,
  ChevronDown,
  Check,
  CircleAlert,
  ExternalLink,
  Globe,
} from 'lucide-react';
import { useJobs, JOB_STATUS } from '../../context/JobsContext';
import JobFormDrawer from '../../components/admin/JobFormDrawer';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: JOB_STATUS.PUBLISHED, label: 'Published' },
  { key: JOB_STATUS.DRAFT, label: 'Draft' },
  { key: JOB_STATUS.CLOSED, label: 'Closed' },
  { key: JOB_STATUS.CANCELLED, label: 'Cancelled' },
];

const SORTS = [
  { key: 'recent', label: 'Newest first' },
  { key: 'applications_desc', label: 'Most applications' },
  { key: 'title_asc', label: 'Title: A to Z' },
];

const STATUS_BADGE = {
  [JOB_STATUS.PUBLISHED]: 'dashboard-badge-success',
  [JOB_STATUS.DRAFT]: 'dashboard-badge-warning',
  [JOB_STATUS.CLOSED]: 'bg-dashboard-bg-sunken text-dashboard-text-muted border border-dashboard-border-soft',
  [JOB_STATUS.CANCELLED]: 'dashboard-badge-danger',
};

function StatusBadge({ status }) {
  const cls = STATUS_BADGE[status] || 'bg-dashboard-bg-sunken text-dashboard-text-muted border border-dashboard-border-soft';
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold capitalize ${cls}`}>
      {status}
    </span>
  );
}

export default function JobsManagementPage() {
  const navigate = useNavigate();
  const { jobs, loading, error, fetchJobs, deleteJob, updateJob, formatDate, formatSalary, closeJob, publishJob } = useJobs();

  const [view, setView] = useState('table');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('recent');
  const [search, setSearch] = useState('');
  const [sortOpen, setSortOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [actioningId, setActioningId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  useEffect(() => {
    if (!feedback) return;
    const t = setTimeout(() => setFeedback(null), 3500);
    return () => clearTimeout(t);
  }, [feedback]);

  const applicationsCount = (job) => job.applicationsCount ?? job.applications?.length ?? 0;

  // ═══════════════════════ STATS ═══════════════════════
  const stats = useMemo(() => {
    const total = jobs.length;
    const published = jobs.filter((j) => j.status === JOB_STATUS.PUBLISHED).length;
    const draft = jobs.filter((j) => j.status === JOB_STATUS.DRAFT).length;
    const closed = jobs.filter((j) => j.status === JOB_STATUS.CLOSED || j.status === JOB_STATUS.CANCELLED).length;
    const totalApplications = jobs.reduce((sum, j) => sum + applicationsCount(j), 0);
    return { total, published, draft, closed, totalApplications };
  }, [jobs]);

  // ═══════════════════════ FILTER + SEARCH + SORT ═══════════════════════
  const visibleJobs = useMemo(() => {
    let list = [...jobs];

    if (filter !== 'all') list = list.filter((j) => j.status === filter);

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((j) => {
        const title = (j.title || '').toLowerCase();
        const category = (j.category || '').toLowerCase();
        const location = (j.location || '').toLowerCase();
        return title.includes(q) || category.includes(q) || location.includes(q);
      });
    }

    switch (sort) {
      case 'applications_desc':
        list.sort((a, b) => applicationsCount(b) - applicationsCount(a));
        break;
      case 'title_asc':
        list.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
        break;
      default:
        list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return list;
  }, [jobs, filter, search, sort]);

  // ═══════════════════════ ACTIONS ═══════════════════════
  const openCreate = () => {
    setEditingJob(null);
    setDrawerOpen(true);
  };

  const openEdit = (job) => {
    setEditingJob(job);
    setDrawerOpen(true);
  };

  const handleSaved = (job) => {
    setFeedback({ type: 'success', message: `"${job.title}" was ${editingJob ? 'updated' : 'created'} successfully.` });
    fetchJobs();
  };


const handleToggleStatus = async (job) => {
  setActioningId(job.id);
  
  let result;
  if (job.status === JOB_STATUS.PUBLISHED) {
    // Close the job
    result = await closeJob(job.id);
  } else {
    // Publish the job
    result = await publishJob(job.id);
  }
  
  setActioningId(null);
  if (result.success) {
    const newStatus = job.status === JOB_STATUS.PUBLISHED ? 'closed' : 'published';
    setFeedback({ type: 'success', message: `"${job.title}" is now ${newStatus}.` });
    fetchJobs();
  } else {
    setFeedback({ type: 'error', message: result.error || 'Failed to update job status.' });
  }
};


  const handleDelete = async (job) => {
    if (!window.confirm(`Delete "${job.title}"? This cannot be undone.`)) return;
    setActioningId(job.id);
    const result = await deleteJob(job.id);
    setActioningId(null);
    if (result.success) {
      setFeedback({ type: 'success', message: `"${job.title}" was deleted.` });
    } else {
      setFeedback({ type: 'error', message: result.error || 'Failed to delete job.' });
    }
  };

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
            Jobs Management
          </h1>
          <p className="text-[13.5px] text-dashboard-text-muted mt-1.5 max-w-lg leading-relaxed">
            Create, publish, and manage open roles, and keep an eye on incoming applications.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => fetchJobs()}
            disabled={loading}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-white border-2 border-dashboard-border text-dashboard-text-primary font-display font-bold text-[13px] hover:bg-dashboard-bg-sunken hover:border-dashboard-accent transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} strokeWidth={2.4} />
            Refresh
          </button>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-dashboard-accent text-white font-display font-bold text-[13px] hover:bg-dashboard-accent-hover transition-all shadow-teal"
          >
            <Plus className="w-4 h-4" strokeWidth={2.6} />
            New Job
          </button>
        </div>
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
            <Briefcase className="w-4.5 h-4.5 text-dashboard-sky" strokeWidth={2.2} />
          </span>
          <p className="font-display font-extrabold text-[24px] text-dashboard-text-primary mt-3 tabular-nums leading-none">
            {stats.total}
          </p>
          <p className="text-[11.5px] text-dashboard-text-muted mt-1 font-semibold">Total jobs</p>
        </div>

        <div className="dashboard-card p-4">
          <span className="w-9 h-9 rounded-lg bg-dashboard-accent-light flex items-center justify-center">
            <FileCheck2 className="w-4.5 h-4.5 text-dashboard-accent-strong" strokeWidth={2.2} />
          </span>
          <p className="font-display font-extrabold text-[24px] text-dashboard-text-primary mt-3 tabular-nums leading-none">
            {stats.published}
          </p>
          <p className="text-[11.5px] text-dashboard-text-muted mt-1 font-semibold">Published</p>
        </div>

        <div className="dashboard-card p-4">
          <span className="w-9 h-9 rounded-lg bg-dashboard-amber-bg flex items-center justify-center">
            <Clock className="w-4.5 h-4.5 text-dashboard-amber" strokeWidth={2.2} />
          </span>
          <p className="font-display font-extrabold text-[24px] text-dashboard-text-primary mt-3 tabular-nums leading-none">
            {stats.draft}
          </p>
          <p className="text-[11.5px] text-dashboard-text-muted mt-1 font-semibold">Drafts</p>
        </div>

        <div className="dashboard-card p-4">
          <span className="w-9 h-9 rounded-lg bg-dashboard-coral-bg flex items-center justify-center">
            <Ban className="w-4.5 h-4.5 text-dashboard-coral" strokeWidth={2.2} />
          </span>
          <p className="font-display font-extrabold text-[24px] text-dashboard-text-primary mt-3 tabular-nums leading-none">
            {stats.closed}
          </p>
          <p className="text-[11.5px] text-dashboard-text-muted mt-1 font-semibold">Closed / Cancelled</p>
        </div>

        <div className="dashboard-card p-4 col-span-2 lg:col-span-1">
          <span className="w-9 h-9 rounded-lg bg-dashboard-violet-bg flex items-center justify-center">
            <Users className="w-4.5 h-4.5 text-dashboard-violet" strokeWidth={2.2} />
          </span>
          <p className="font-display font-extrabold text-[24px] text-dashboard-text-primary mt-3 tabular-nums leading-none">
            {stats.totalApplications}
          </p>
          <p className="text-[11.5px] text-dashboard-text-muted mt-1 font-semibold">Applications received</p>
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
              placeholder="Search by title, category, or location…"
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
      {loading && jobs.length === 0 ? (
        <div className="dashboard-card p-16 flex flex-col items-center justify-center">
          <RefreshCw className="w-7 h-7 text-dashboard-accent animate-spin" strokeWidth={2.2} />
          <p className="text-[13.5px] font-semibold text-dashboard-text-secondary mt-3">Loading jobs…</p>
        </div>
      ) : error ? (
        <div className="dashboard-card p-16 flex flex-col items-center justify-center text-center">
          <CircleAlert className="w-7 h-7 text-dashboard-danger" strokeWidth={2} />
          <p className="text-[13.5px] font-semibold text-dashboard-danger mt-3">{error}</p>
        </div>
      ) : visibleJobs.length === 0 ? (
        <div className="dashboard-card p-16 flex flex-col items-center justify-center text-center">
          <span className="w-14 h-14 rounded-2xl bg-dashboard-bg-sunken flex items-center justify-center">
            <Briefcase className="w-6 h-6 text-dashboard-text-faint" strokeWidth={2} />
          </span>
          <p className="font-display font-bold text-[15px] text-dashboard-text-primary mt-4">No jobs found</p>
          <p className="text-[13px] text-dashboard-text-muted mt-1 max-w-xs">
            {search ? 'Try a different search term or filter.' : 'Create your first job posting to get started.'}
          </p>
        </div>
      ) : view === 'grid' ? (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleJobs.map((job) => (
            <div key={job.id} className="dashboard-card dashboard-card-hover p-5 flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <StatusBadge status={job.status} />
                <span className="inline-flex items-center gap-1 text-[11.5px] font-bold text-dashboard-text-muted">
                  <Users className="w-3.5 h-3.5" strokeWidth={2.2} />
                  {applicationsCount(job)}
                </span>
              </div>

              <p className="font-display font-bold text-[15.5px] text-dashboard-text-primary mt-3 leading-snug">
                {job.title}
              </p>
              <p className="flex items-center gap-1.5 text-[12px] text-dashboard-text-muted mt-1.5">
                <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
                {job.isRemote ? 'Remote' : job.location || '—'}
                <span className="text-dashboard-text-faint">·</span>
                {job.jobType || '—'}
              </p>

              <p className="flex items-center gap-1.5 text-[12px] text-dashboard-text-muted mt-1">
                <Calendar className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
                Posted {formatDate(job.createdAt)}
              </p>

              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-dashboard-border-soft">
                <button
                  onClick={() => openEdit(job)}
                  className="flex-1 h-9 rounded-lg border border-dashboard-border text-dashboard-text-secondary text-[12px] font-bold hover:border-dashboard-accent hover:text-dashboard-accent-strong transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  <Edit2 className="w-3.5 h-3.5" strokeWidth={2.4} /> Edit
                </button>
                <button
                  onClick={() => handleToggleStatus(job)}
                  disabled={actioningId === job.id}
                  className="flex-1 h-9 rounded-lg bg-dashboard-accent-light text-dashboard-accent-strong text-[12px] font-bold hover:opacity-80 transition-opacity disabled:opacity-50"
                >
                  {job.status === JOB_STATUS.PUBLISHED ? 'Close' : 'Publish'}
                </button>
                <button
                  onClick={() => handleDelete(job)}
                  disabled={actioningId === job.id}
                  className="w-9 h-9 rounded-lg bg-dashboard-danger-bg text-dashboard-danger flex items-center justify-center hover:opacity-80 transition-opacity disabled:opacity-50 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={2.4} />
                </button>
              </div>

            {job.status === JOB_STATUS.PUBLISHED && (
  <a
    href={`/jobs/${job.id}`}
    target="_blank"
    rel="noreferrer"
    className="mt-2 text-center text-[11.5px] font-bold text-dashboard-accent inline-flex items-center justify-center gap-1 hover:text-dashboard-accent-hover"
  >
    View public page
    <ExternalLink className="w-3 h-3" strokeWidth={2.4} />
  </a>
)}
            </div>
          ))}
        </section>
      ) : (
        <section className="dashboard-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[920px]">
              <thead>
                <tr className="border-b border-dashboard-border-soft bg-dashboard-bg-sunken">
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase">Job</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase">Type / Location</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase">Applications</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase">Status</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase">Posted</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleJobs.map((job) => (
                  <tr key={job.id} className="border-b border-dashboard-border-soft last:border-0 hover:bg-dashboard-bg-sunken transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-[13.5px] text-dashboard-text-primary truncate max-w-[240px]">{job.title}</p>
                      <p className="text-[11.5px] text-dashboard-text-muted mt-0.5 truncate max-w-[240px]">{job.category || job.company || '—'}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-[13px] font-medium text-dashboard-text-secondary">{job.jobType || '—'}</p>
                      <span className="flex items-center gap-1.5 text-[11.5px] text-dashboard-text-muted mt-0.5">
                        {job.isRemote ? <Globe className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} /> : <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />}
                        {job.isRemote ? 'Remote' : job.location || '—'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-dashboard-text-primary">
                        <Users className="w-3.5 h-3.5 text-dashboard-text-faint" strokeWidth={2.2} />
                        {applicationsCount(job)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={job.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="flex items-center gap-1.5 text-[12.5px] text-dashboard-text-muted">
                        <Calendar className="w-3.5 h-3.5 text-dashboard-text-faint shrink-0" strokeWidth={2.2} />
                        {formatDate(job.createdAt)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleToggleStatus(job)}
                          disabled={actioningId === job.id}
                          className="h-8 px-3 rounded-lg bg-dashboard-accent-light text-dashboard-accent-strong text-[11.5px] font-bold hover:opacity-80 transition-opacity disabled:opacity-50"
                        >
                          {job.status === JOB_STATUS.PUBLISHED ? 'Close' : 'Publish'}
                        </button>
                        <button
                          onClick={() => openEdit(job)}
                          className="h-8 w-8 rounded-lg border border-dashboard-border text-dashboard-text-secondary flex items-center justify-center hover:border-dashboard-accent hover:text-dashboard-accent-strong transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" strokeWidth={2.4} />
                        </button>
                        <button
                          onClick={() => handleDelete(job)}
                          disabled={actioningId === job.id}
                          className="h-8 w-8 rounded-lg bg-dashboard-danger-bg text-dashboard-danger flex items-center justify-center hover:opacity-80 transition-opacity disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={2.4} />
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

      {visibleJobs.length > 0 && (
        <p className="text-[12px] font-semibold text-dashboard-text-faint text-center">
          Showing {visibleJobs.length} of {jobs.length} jobs
        </p>
      )}

      <JobFormDrawer
        open={drawerOpen}
        job={editingJob}
        onClose={() => setDrawerOpen(false)}
        onSaved={handleSaved}
      />
    </div>
  );
}