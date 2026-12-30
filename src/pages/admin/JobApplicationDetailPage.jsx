import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Mail,
  Calendar,
  Briefcase,
  MapPin,
  Globe,
  FileText,
  Download,
  Link as LinkIcon,
  Check,
  CircleAlert,
  Loader2,
  Clock,
  Star,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ExternalLink,
  User,
  Hash,
} from 'lucide-react';
import { useJobs, JOB_APPLICATION_STATUS } from '../../context/JobsContext';

const STATUS_OPTIONS = [
  { value: JOB_APPLICATION_STATUS.PENDING, label: 'Pending', icon: Clock, tone: 'neutral' },
  { value: JOB_APPLICATION_STATUS.REVIEWING, label: 'Reviewing', icon: Loader2, tone: 'sky' },
  { value: JOB_APPLICATION_STATUS.SHORTLISTED, label: 'Shortlisted', icon: Star, tone: 'violet' },
  { value: JOB_APPLICATION_STATUS.ACCEPTED, label: 'Accepted', icon: CheckCircle2, tone: 'success' },
  { value: JOB_APPLICATION_STATUS.REJECTED, label: 'Rejected', icon: XCircle, tone: 'danger' },
  { value: JOB_APPLICATION_STATUS.WITHDRAWN, label: 'Withdrawn', icon: RotateCcw, tone: 'neutral' },
];

const TONE_ACTIVE = {
  neutral: 'bg-dashboard-bg-sunken text-dashboard-text-secondary border-dashboard-border',
  sky: 'bg-dashboard-sky-bg text-dashboard-sky border-dashboard-sky-border',
  violet: 'bg-dashboard-violet-bg text-dashboard-violet border-dashboard-violet-border',
  success: 'bg-dashboard-success-bg text-dashboard-success border-dashboard-success-border',
  danger: 'bg-dashboard-danger-bg text-dashboard-danger border-dashboard-danger-border',
};

const TONE_IDLE = {
  neutral: 'text-dashboard-text-muted border-dashboard-border-soft hover:border-dashboard-border',
  sky: 'text-dashboard-text-muted border-dashboard-border-soft hover:border-dashboard-sky-border',
  violet: 'text-dashboard-text-muted border-dashboard-border-soft hover:border-dashboard-violet-border',
  success: 'text-dashboard-text-muted border-dashboard-border-soft hover:border-dashboard-success-border',
  danger: 'text-dashboard-text-muted border-dashboard-border-soft hover:border-dashboard-danger-border',
};

const STATUS_BADGE_TONE = {
  [JOB_APPLICATION_STATUS.PENDING]: 'bg-dashboard-bg-sunken text-dashboard-text-muted border-dashboard-border-soft',
  [JOB_APPLICATION_STATUS.REVIEWING]: 'bg-dashboard-sky-bg text-dashboard-sky border-dashboard-sky-border',
  [JOB_APPLICATION_STATUS.SHORTLISTED]: 'bg-dashboard-violet-bg text-dashboard-violet border-dashboard-violet-border',
  [JOB_APPLICATION_STATUS.ACCEPTED]: 'bg-dashboard-success-bg text-dashboard-success border-dashboard-success-border',
  [JOB_APPLICATION_STATUS.REJECTED]: 'bg-dashboard-danger-bg text-dashboard-danger border-dashboard-danger-border',
  [JOB_APPLICATION_STATUS.WITHDRAWN]: 'bg-dashboard-bg-sunken text-dashboard-text-muted border-dashboard-border-soft',
};

function initialsOf(name) {
  if (!name) return '—';
  const parts = name.trim().split(/\s+/);
  const a = parts[0] ? parts[0][0] : '';
  const b = parts[1] ? parts[1][0] : '';
  return (a + b).toUpperCase();
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <span className="w-8 h-8 rounded-lg bg-dashboard-bg-sunken flex items-center justify-center shrink-0 mt-0.5">
        <Icon className="w-3.5 h-3.5 text-dashboard-text-muted" strokeWidth={2.2} />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-bold text-dashboard-text-faint uppercase tracking-wide">{label}</p>
        <p className="text-[13.5px] font-semibold text-dashboard-text-primary mt-0.5 break-words">{value}</p>
      </div>
    </div>
  );
}

export default function JobApplicationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    applications,
    fetchAllApplications,
    updateApplicationStatus,
    formatDate,
    loading,
  } = useJobs();

  const [application, setApplication] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const [savingStatus, setSavingStatus] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      let list = applications;
      if (list.length === 0) {
        const result = await fetchAllApplications();
        list = result.data || [];
      }
      const found = list.find(function (a) {
        return String(a.id) === String(id);
      });
      if (cancelled) return;
      if (found) {
        setApplication(found);
        setAdminNotes(found.adminNotes || '');
      } else {
        setNotFound(true);
      }
    }

    load();
    return function () {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (!feedback) return;
    const t = setTimeout(function () {
      setFeedback(null);
    }, 3500);
    return function () {
      clearTimeout(t);
    };
  }, [feedback]);

  async function handleStatusChange(status) {
    if (!application) return;
    if (status === application.status) return;
    setSavingStatus(status);
    const result = await updateApplicationStatus(application.id, status, adminNotes);
    setSavingStatus(null);
    if (result.success) {
      setApplication(result.data);
      setFeedback({ type: 'success', message: 'Application marked as ' + status + '.' });
    } else {
      setFeedback({ type: 'error', message: result.error || 'Failed to update status.' });
    }
  }

  async function handleSaveNotes() {
    if (!application) return;
    setSavingStatus('notes');
    const result = await updateApplicationStatus(application.id, application.status, adminNotes);
    setSavingStatus(null);
    if (result.success) {
      setApplication(result.data);
      setFeedback({ type: 'success', message: 'Admin notes saved.' });
    } else {
      setFeedback({ type: 'error', message: result.error || 'Failed to save notes.' });
    }
  }

  if (notFound) {
    return (
      <div className="max-w-[900px] mx-auto py-20 text-center">
        <CircleAlert className="w-8 h-8 text-dashboard-danger mx-auto" strokeWidth={2} />
        <p className="font-display font-bold text-[16px] text-dashboard-text-primary mt-4">
          Application not found
        </p>
        <p className="text-[13.5px] text-dashboard-text-muted mt-1">
          This application may have been removed or the link is incorrect.
        </p>
        <button
          onClick={function () { navigate('/dashboard/jobs/applications'); }}
          className="mt-6 inline-flex items-center gap-2 h-10 px-4 rounded-full bg-dashboard-accent text-white font-bold text-[13px] hover:bg-dashboard-accent-hover transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to applications
        </button>
      </div>
    );
  }

  if (!application || loading) {
    return (
      <div className="max-w-[900px] mx-auto py-20 flex flex-col items-center justify-center">
        <Loader2 className="w-7 h-7 text-dashboard-accent animate-spin" strokeWidth={2.2} />
        <p className="text-[13.5px] font-semibold text-dashboard-text-secondary mt-3">
          Loading application…
        </p>
      </div>
    );
  }

  const job = application.job || {};
  const resumeUrl = application.resumeUrl || null;
  const portfolioUrl = application.portfolioUrl || null;
  const mailtoHref = 'mailto:' + application.applicantEmail;
  const jobTypeLabel = job.jobType || null;
  const isRemote = job.isRemote === true;
  const showLocationRow = job.isRemote !== undefined || Boolean(job.location);
  const locationLabel = isRemote ? 'Remote' : (job.location || 'On-site');
  const statusBadgeClass = STATUS_BADGE_TONE[application.status] || STATUS_BADGE_TONE[JOB_APPLICATION_STATUS.PENDING];

  const feedbackWrapperClass = feedback && feedback.type === 'success'
    ? 'flex items-start gap-3 p-4 rounded-xl border bg-dashboard-success-bg border-dashboard-success-border'
    : 'flex items-start gap-3 p-4 rounded-xl border bg-dashboard-danger-bg border-dashboard-danger-border';

  const feedbackTextClass = feedback && feedback.type === 'success'
    ? 'text-[13px] font-semibold text-dashboard-success'
    : 'text-[13px] font-semibold text-dashboard-danger';

  return (
    <div className="max-w-[1000px] mx-auto space-y-6">

      {/* ═══════════════════════ HEADER ═══════════════════════ */}
      <div>
        <button
          onClick={function () { navigate('/dashboard/jobs/applications'); }}
          className="inline-flex items-center gap-2 text-[13px] font-semibold text-dashboard-text-muted hover:text-dashboard-accent-strong transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all applications
        </button>

        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 rounded-2xl bg-dashboard-accent-light flex items-center justify-center shrink-0">
              <span className="text-[20px] font-bold text-dashboard-accent-strong">
                {initialsOf(application.applicantName)}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-dashboard-accent-strong tracking-widest uppercase mb-1">
                Applicant
              </p>
              <h1 className="font-display font-extrabold text-[24px] lg:text-[28px] text-dashboard-text-primary tracking-tight leading-tight truncate">
                {application.applicantName}
              </h1>
              <p className="flex items-center gap-1.5 text-[13.5px] text-dashboard-text-muted mt-1.5">
                <Mail className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
                <a href={mailtoHref} className="hover:text-dashboard-accent-strong transition-colors truncate">
                  {application.applicantEmail}
                </a>
              </p>
            </div>
          </div>

          <span className={'inline-flex items-center px-3 py-1.5 rounded-full text-[12px] font-bold capitalize border shrink-0 ' + statusBadgeClass}>
            {application.status}
          </span>
        </div>
      </div>

      {/* ═══════════════════════ FEEDBACK TOAST ═══════════════════════ */}
      {feedback && (
        <div className={feedbackWrapperClass}>
          {feedback.type === 'success' ? (
            <Check className="w-4.5 h-4.5 text-dashboard-success shrink-0 mt-0.5" strokeWidth={2.5} />
          ) : (
            <CircleAlert className="w-4.5 h-4.5 text-dashboard-danger shrink-0 mt-0.5" strokeWidth={2.4} />
          )}
          <p className={feedbackTextClass}>
            {feedback.message}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* ═══════════════════════ MAIN COLUMN ═══════════════════════ */}
        <div className="lg:col-span-2 space-y-5">

          {/* Applicant contact details — everything they typed on the form */}
          <section className="dashboard-card p-5">
            <p className="text-[11px] font-bold text-dashboard-accent-strong tracking-widest uppercase mb-4">
              Applicant Information
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InfoRow icon={User} label="Full Name" value={application.applicantName} />
              <InfoRow icon={Mail} label="Email Address" value={application.applicantEmail} />
              <InfoRow
                icon={Hash}
                label="Applicant Type"
                value={application.applicantId ? 'Registered user' : 'Guest applicant (no account)'}
              />
              <InfoRow icon={Calendar} label="Date Applied" value={formatDate(application.appliedAt)} />
            </div>
          </section>

          {/* Job applied for */}
          <section className="dashboard-card p-5">
            <p className="text-[11px] font-bold text-dashboard-accent-strong tracking-widest uppercase mb-3">
              Applied For
            </p>
            <p className="font-display font-bold text-[17px] text-dashboard-text-primary">
              {application.jobTitle || job.title || 'N/A'}
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-2.5">
              {jobTypeLabel && (
                <span className="flex items-center gap-1.5 text-[12.5px] text-dashboard-text-muted">
                  <Briefcase className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
                  {jobTypeLabel}
                </span>
              )}
              {showLocationRow && (
                <span className="flex items-center gap-1.5 text-[12.5px] text-dashboard-text-muted">
                  {isRemote ? (
                    <Globe className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
                  ) : (
                    <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
                  )}
                  {locationLabel}
                </span>
              )}
            </div>
          </section>

          {/* Cover letter */}
          <section className="dashboard-card p-5">
            <p className="text-[11px] font-bold text-dashboard-accent-strong tracking-widest uppercase mb-3">
              Cover Letter
            </p>
            <p className="text-[14.5px] text-dashboard-text-secondary leading-relaxed whitespace-pre-wrap">
              {application.coverLetter || 'No cover letter provided.'}
            </p>
          </section>

          {/* Attachments - FIXED: added <a tags */}
          <section className="dashboard-card p-5">
            <p className="text-[11px] font-bold text-dashboard-accent-strong tracking-widest uppercase mb-3">
              Attachments
            </p>
            <div className="flex flex-col gap-2.5">

              {resumeUrl && (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 px-4 py-3 rounded-xl border border-dashboard-border hover:border-dashboard-accent hover:bg-dashboard-accent-light transition-colors group"
                >
                  <span className="w-9 h-9 rounded-lg bg-dashboard-accent-light flex items-center justify-center shrink-0 group-hover:bg-white transition-colors">
                    <FileText className="w-4 h-4 text-dashboard-accent-strong" strokeWidth={2.2} />
                  </span>
                  <span className="flex-1 text-[13.5px] font-semibold text-dashboard-text-primary">
                    Resume / CV
                  </span>
                  <Download className="w-4 h-4 text-dashboard-text-faint group-hover:text-dashboard-accent-strong transition-colors" strokeWidth={2.2} />
                </a>
              )}

              {!resumeUrl && (
                <p className="text-[13px] text-dashboard-text-faint">No resume uploaded.</p>
              )}

              {portfolioUrl && (
                <a
                  href={portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 px-4 py-3 rounded-xl border border-dashboard-border hover:border-dashboard-accent hover:bg-dashboard-accent-light transition-colors group"
                >
                  <span className="w-9 h-9 rounded-lg bg-dashboard-sky-bg flex items-center justify-center shrink-0 group-hover:bg-white transition-colors">
                    <LinkIcon className="w-4 h-4 text-dashboard-sky" strokeWidth={2.2} />
                  </span>
                  <span className="flex-1 text-[13.5px] font-semibold text-dashboard-text-primary truncate">
                    {portfolioUrl}
                  </span>
                  <ExternalLink className="w-4 h-4 text-dashboard-text-faint group-hover:text-dashboard-accent-strong transition-colors" strokeWidth={2.2} />
                </a>
              )}

              {!portfolioUrl && (
                <p className="text-[13px] text-dashboard-text-faint">No portfolio link provided.</p>
              )}
            </div>
          </section>

          {/* Admin notes */}
          <section className="dashboard-card p-5">
            <p className="text-[11px] font-bold text-dashboard-accent-strong tracking-widest uppercase mb-3">
              Admin Notes
            </p>
            <textarea
              value={adminNotes}
              onChange={function (e) { setAdminNotes(e.target.value); }}
              placeholder="Add internal notes about this candidate…"
              className="w-full min-h-[100px] px-3.5 py-2.5 rounded-xl border-2 border-dashboard-border bg-dashboard-bg-sunken text-[13.5px] font-medium text-dashboard-text-primary outline-none transition-colors focus:ring-4 focus:ring-dashboard-accent/15 focus:border-dashboard-accent resize-y"
            />
            <button
              onClick={handleSaveNotes}
              disabled={savingStatus === 'notes'}
              className="mt-3 inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-dashboard-accent-light text-dashboard-accent-strong text-[12.5px] font-bold hover:opacity-80 transition-opacity disabled:opacity-50"
            >
              {savingStatus === 'notes' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Save Notes
            </button>
          </section>
        </div>

        {/* ═══════════════════════ SIDEBAR — STATUS ═══════════════════════ */}
        <div className="space-y-5">
          <section className="dashboard-card p-5">
            <p className="text-[11px] font-bold text-dashboard-accent-strong tracking-widest uppercase mb-3">
              Application Status
            </p>
            <div className="flex flex-col gap-2">
              {STATUS_OPTIONS.map(function (opt) {
                const Icon = opt.icon;
                const isActive = application.status === opt.value;
                const isSaving = savingStatus === opt.value;
                const base = 'w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-[13px] font-bold transition-colors disabled:cursor-default ';
                const btnClass = isActive
                  ? base + TONE_ACTIVE[opt.tone]
                  : base + 'bg-white ' + TONE_IDLE[opt.tone];

                return (
                  <button
                    key={opt.value}
                    onClick={function () { handleStatusChange(opt.value); }}
                    disabled={isSaving || isActive}
                    className={btnClass}
                  >
                    {isSaving ? (
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" strokeWidth={2.2} />
                    ) : (
                      <Icon className="w-4 h-4 shrink-0" strokeWidth={2.2} />
                    )}
                    {opt.label}
                    {isActive && <Check className="w-3.5 h-3.5 ml-auto shrink-0" strokeWidth={2.75} />}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="dashboard-card p-5">
            <p className="text-[11px] font-bold text-dashboard-accent-strong tracking-widest uppercase mb-3">
              Reference
            </p>
            <dl className="space-y-3">
              <div>
                <dt className="text-[11px] font-bold text-dashboard-text-faint uppercase tracking-wide">Application ID</dt>
                <dd className="text-[13.5px] font-semibold text-dashboard-text-primary mt-0.5">#{application.id}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold text-dashboard-text-faint uppercase tracking-wide">Job ID</dt>
                <dd className="text-[13.5px] font-semibold text-dashboard-text-primary mt-0.5">#{application.jobId}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}