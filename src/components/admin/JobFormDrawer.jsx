import { useEffect, useState } from 'react';
import { X, Briefcase, Loader2 } from 'lucide-react';
import { useJobs, JOB_STATUS } from '../../context/JobsContext';

const STATUS_OPTIONS = [
  { value: JOB_STATUS.DRAFT, label: 'Draft' },
  { value: JOB_STATUS.PUBLISHED, label: 'Published' },
  { value: JOB_STATUS.CLOSED, label: 'Closed' },
  { value: JOB_STATUS.CANCELLED, label: 'Cancelled' },
];

const JOB_TYPES = ['Full-Time', 'Part-Time', 'Freelance', 'Contract', 'Internship'];

const emptyForm = {
  title: '',
  company: 'Earthwide Translations Ltd',
  location: '',
  jobType: 'Full-Time',
  category: '',
  description: '',
  requirements: '',
  responsibilities: '',
  benefits: '',
  salaryMin: '',
  salaryMax: '',
  currency: 'USD',
  isRemote: true,
  status: JOB_STATUS.DRAFT,
  applicationDeadline: '',
  //  publishDate removed - system managed
};

function toDateInput(value) {
  if (!value) return '';
  const d = new Date(value);
  if (isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

export default function JobFormDrawer({ open, onClose, job, onSaved }) {
  const { createJob, updateJob } = useJobs();
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (job) {
      setForm({
        title: job.title || '',
        company: job.company || 'Earthwide Translations Ltd',
        location: job.location || '',
        jobType: job.jobType || 'Full-Time',
        category: job.category || '',
        description: job.description || '',
        requirements: job.requirements || '',
        responsibilities: job.responsibilities || '',
        benefits: job.benefits || '',
        salaryMin: job.salaryMin ?? '',
        salaryMax: job.salaryMax ?? '',
        currency: job.currency || 'USD',
        isRemote: job.isRemote ?? true,
        status: job.status || JOB_STATUS.DRAFT,
        applicationDeadline: toDateInput(job.applicationDeadline),
        //  publishDate removed
      });
    } else {
      setForm(emptyForm);
    }
    setError('');
  }, [job, open]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.description.trim()) {
      setError('Title and description are required.');
      return;
    }
    setSaving(true);
    setError('');

    const dto = {
      ...form,
      salaryMin: form.salaryMin === '' ? null : Number(form.salaryMin),
      salaryMax: form.salaryMax === '' ? null : Number(form.salaryMax),
      applicationDeadline: form.applicationDeadline || null,
      //  publishDate NOT sent - backend manages it
    };

    const result = job ? await updateJob(job.id, dto) : await createJob(dto);
    setSaving(false);

    if (result.success) {
      onSaved?.(result.data);
      onClose();
    } else {
      setError(result.error || 'Failed to save job.');
    }
  };

  if (!open) return null;

  const inputClass =
    'w-full h-11 px-3.5 rounded-xl border-2 border-dashboard-border bg-dashboard-bg-sunken text-[13.5px] font-medium text-dashboard-text-primary outline-none transition-colors focus:ring-4 focus:ring-dashboard-accent/15 focus:border-dashboard-accent';
  const textareaClass =
    'w-full min-h-[100px] px-3.5 py-2.5 rounded-xl border-2 border-dashboard-border bg-dashboard-bg-sunken text-[13.5px] font-medium text-dashboard-text-primary outline-none transition-colors focus:ring-4 focus:ring-dashboard-accent/15 focus:border-dashboard-accent resize-y';
  const labelClass = 'block text-[11.5px] font-bold text-dashboard-text-secondary uppercase tracking-wide mb-1.5';

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed top-0 right-0 z-50 h-full w-full sm:w-[560px] bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-dashboard-border-soft shrink-0">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-lg bg-dashboard-accent-light flex items-center justify-center">
              <Briefcase className="w-4.5 h-4.5 text-dashboard-accent-strong" strokeWidth={2.2} />
            </span>
            <div>
              <h2 className="font-display font-extrabold text-[16px] text-dashboard-text-primary leading-none">
                {job ? 'Edit Job' : 'Create Job'}
              </h2>
              <p className="text-[11.5px] text-dashboard-text-muted mt-1">
                {job ? 'Update role details and status' : 'Publish a new open role'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-dashboard-text-faint hover:bg-dashboard-bg-sunken hover:text-dashboard-text-primary transition-colors"
          >
            <X className="w-4.5 h-4.5" strokeWidth={2.2} />
          </button>
        </div>

        {/* Form body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-dashboard-danger-bg border border-dashboard-danger-border text-[12.5px] font-semibold text-dashboard-danger">
              {error}
            </div>
          )}

          <div>
            <label className={labelClass}>Job Title *</label>
            <input className={inputClass} value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Freelance Translator" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Company</label>
              <input className={inputClass} value={form.company} onChange={(e) => set('company', e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Category</label>
              <input className={inputClass} value={form.category} onChange={(e) => set('category', e.target.value)} placeholder="e.g. Translation" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Job Type</label>
              <select className={inputClass} value={form.jobType} onChange={(e) => set('jobType', e.target.value)}>
                {JOB_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Location</label>
              <input className={inputClass} value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="e.g. Lilongwe, Malawi" />
            </div>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isRemote}
              onChange={(e) => set('isRemote', e.target.checked)}
              className="w-4 h-4 accent-dashboard-accent"
            />
            <span className="text-[13px] font-semibold text-dashboard-text-secondary">This role is remote</span>
          </label>

          <div>
            <label className={labelClass}>Description *</label>
            <textarea className={textareaClass} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Short overview of the role..." />
          </div>

          <div>
            <label className={labelClass}>
              Responsibilities <span className="normal-case font-normal text-dashboard-text-faint">(one per line)</span>
            </label>
            <textarea className={textareaClass} value={form.responsibilities} onChange={(e) => set('responsibilities', e.target.value)} placeholder={'Identify new business opportunities\nBuild client relationships\n...'} />
          </div>

          <div>
            <label className={labelClass}>
              Requirements <span className="normal-case font-normal text-dashboard-text-faint">(one per line)</span>
            </label>
            <textarea className={textareaClass} value={form.requirements} onChange={(e) => set('requirements', e.target.value)} />
          </div>

          <div>
            <label className={labelClass}>
              Benefits <span className="normal-case font-normal text-dashboard-text-faint">(one per line)</span>
            </label>
            <textarea className={textareaClass} value={form.benefits} onChange={(e) => set('benefits', e.target.value)} />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Salary Min</label>
              <input type="number" className={inputClass} value={form.salaryMin} onChange={(e) => set('salaryMin', e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Salary Max</label>
              <input type="number" className={inputClass} value={form.salaryMax} onChange={(e) => set('salaryMax', e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Currency</label>
              <input className={inputClass} value={form.currency} onChange={(e) => set('currency', e.target.value)} placeholder="USD" />
            </div>
          </div>

          {/* Publish Date field removed - system managed */}

          <div>
            <label className={labelClass}>Application Deadline</label>
            <input type="date" className={inputClass} value={form.applicationDeadline} onChange={(e) => set('applicationDeadline', e.target.value)} />
          </div>

          <div>
            <label className={labelClass}>Status</label>
            <select className={inputClass} value={form.status} onChange={(e) => set('status', e.target.value)}>
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            <p className="text-[11px] text-dashboard-text-muted mt-1.5">
              {form.status === JOB_STATUS.PUBLISHED && 'Publish date will be set automatically when published.'}
              {form.status === JOB_STATUS.DRAFT && 'Draft jobs are not visible to the public.'}
              {form.status === JOB_STATUS.CLOSED && 'Closed jobs are no longer accepting applications.'}
              {form.status === JOB_STATUS.CANCELLED && 'Cancelled jobs are removed from public view.'}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center gap-3 px-6 py-4 border-t border-dashboard-border-soft shrink-0">
          <button
            onClick={onClose}
            className="flex-1 h-11 rounded-xl border-2 border-dashboard-border text-dashboard-text-secondary font-bold text-[13px] hover:bg-dashboard-bg-sunken transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="flex-1 h-11 rounded-xl bg-dashboard-accent text-white font-bold text-[13px] hover:bg-dashboard-accent-hover transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {job ? 'Save Changes' : 'Create Job'}
          </button>
        </div>
      </div>
    </>
  );
}