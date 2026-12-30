import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Briefcase,
  Clock,
  Calendar,
  DollarSign,
  Globe,
  Send,
  Upload,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { useJobs } from '../../context/JobsContext';

function splitToItems(text) {
  if (!text) return [];
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•\u2022*\s]+/, '').trim())
    .filter(Boolean);
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = '.pdf,.doc,.docx,.txt';

function ApplicationForm({ jobId }) {
  const { applyForJob } = useJobs();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const fileRef = useRef(null);

  const canSubmit = firstName.trim() && lastName.trim() && email.trim() && coverLetter.trim();

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (f.size > MAX_FILE_SIZE) {
      setFileError('File exceeds 5 MB limit.');
      setFile(null);
      e.target.value = '';
      return;
    }
    setFileError('');
    setFile(f);
  };

  const removeFile = () => {
    setFile(null);
    setFileError('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    setSubmitError('');
    const result = await applyForJob(jobId, { firstName, lastName, email, coverLetter, portfolioUrl }, file);
    setSubmitting(false);
    if (result.success) {
      setSubmitted(true);
    } else {
      setSubmitError(result.error || 'Something went wrong. Please try again.');
    }
  };

  if (submitted) {
    return (
      <div className="flex items-start gap-4 p-6 rounded-2xl bg-teal-50 border border-teal-200">
        <CheckCircle2 className="w-6 h-6 text-teal-600 shrink-0 mt-0.5" strokeWidth={2} />
        <div>
          <p className="font-bold text-teal-800 text-[15px]">Application received!</p>
          <p className="text-[13.5px] text-slate-600 mt-1">
            We'll follow up with <strong>{email}</strong> within 2–3 working days.
          </p>
        </div>
      </div>
    );
  }

  const inputClass =
    'w-full h-11 px-3.5 rounded-xl border-[1.5px] border-slate-200 bg-slate-50 text-[13.5px] font-medium text-slate-800 outline-none transition-colors focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10';
  const labelClass = 'block text-[11.5px] font-bold text-slate-700 uppercase tracking-wide mb-1.5';

  return (
    <div className="space-y-4">
      {submitError && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-[12.5px] font-semibold text-red-600">
          {submitError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>First Name *</label>
          <input className={inputClass} value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Amara" />
        </div>
        <div>
          <label className={labelClass}>Last Name *</label>
          <input className={inputClass} value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Phiri" />
        </div>
      </div>

      <div>
        <label className={labelClass}>Email Address *</label>
        <input type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
      </div>

      <div>
        <label className={labelClass}>Cover Letter *</label>
        <textarea
          className={`${inputClass} h-auto min-h-[130px] py-3 resize-y`}
          value={coverLetter}
          onChange={(e) => setCoverLetter(e.target.value)}
          placeholder="Tell us why you're a great fit for this role..."
        />
      </div>

      <div>
        <label className={labelClass}>
          Portfolio / Website URL <span className="normal-case font-normal text-slate-400">(optional)</span>
        </label>
        <input className={inputClass} value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} placeholder="https://" />
      </div>

      <div>
        <label className={labelClass}>
          CV / Resume <span className="normal-case font-normal text-slate-400">(PDF, DOC, DOCX — max 5 MB)</span>
        </label>
        {file ? (
          <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl border-[1.5px] border-teal-200 bg-teal-50 text-teal-700 text-[13px]">
            <span className="flex-1 font-semibold truncate">{file.name}</span>
            <span className="text-slate-400 text-[12px] shrink-0">({(file.size / 1024 / 1024).toFixed(1)} MB)</span>
            <button type="button" onClick={removeFile} className="text-slate-400 hover:text-red-500 text-lg leading-none shrink-0">×</button>
          </div>
        ) : (
          <div
            onClick={() => fileRef.current?.click()}
            className="flex flex-col items-center justify-center gap-1.5 py-6 px-4 rounded-xl border-[1.5px] border-dashed border-teal-300 bg-teal-50 text-teal-700 cursor-pointer hover:bg-teal-100 hover:border-teal-500 transition-colors text-center"
          >
            <Upload className="w-5 h-5" strokeWidth={1.8} />
            <span className="text-[13px] font-bold">Click to upload your CV</span>
            <span className="text-[11px] font-normal text-slate-400">PDF, DOC or DOCX up to 5 MB</span>
          </div>
        )}
        <input ref={fileRef} type="file" accept={ACCEPTED_TYPES} className="hidden" onChange={handleFile} />
        {fileError && <p className="text-[12px] text-red-600 mt-1">{fileError}</p>}
      </div>

      <button
        onClick={handleSubmit}
        disabled={submitting || !canSubmit}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-12 px-8 rounded-full bg-teal-600 text-white font-bold text-[14px] hover:bg-teal-700 transition-colors disabled:opacity-60"
      >
        {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" strokeWidth={2.2} />}
        {submitting ? 'Submitting…' : 'Submit Application'}
      </button>
      <p className="text-[12.5px] text-slate-400">We'll reply within 2–3 working days.</p>
    </div>
  );
}

export default function JobDetailPage() {
  const { id } = useParams();
  const { getJob, formatSalary, formatDate } = useJobs();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    getJob(id).then((result) => {
      if (!active) return;
      if (result.success) {
        setJob(result.data);
      } else {
        setError(result.error || 'Job not found.');
      }
      setLoading(false);
    });
    return () => { active = false; };
  }, [id, getJob]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-7 h-7 text-teal-600 animate-spin" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-center px-6">
        <p className="font-display font-bold text-[18px] text-slate-800">{error || 'Job not found'}</p>
        <p className="text-[13.5px] text-slate-500 mt-2 max-w-sm">
          This role may have been closed or the link is incorrect.
        </p>
        <Link to="/jobs" className="mt-6 inline-flex items-center gap-2 text-teal-600 font-bold text-[13.5px] hover:text-teal-700">
          <ArrowLeft className="w-4 h-4" /> Back to all jobs
        </Link>
      </div>
    );
  }

  const responsibilities = splitToItems(job.responsibilities);
  const requirements = splitToItems(job.requirements);
  const benefits = splitToItems(job.benefits);
  const hasSalary = job.salaryMin || job.salaryMax;

  const Section = ({ title, items }) => (
    <div className="mb-8">
      <h3 className="text-[11px] font-bold text-teal-700 tracking-widest uppercase mb-3">{title}</h3>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex gap-3 text-[14.5px] text-slate-600 leading-relaxed">
            <span className="text-teal-500 shrink-0">—</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* HERO */}
      <div
        className="px-6 md:px-12 py-16 md:py-20"
        style={{ background: 'linear-gradient(135deg, #0a4a50 0%, #0d6e6e 100%)' }}
      >
        <div className="max-w-4xl mx-auto">
          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 text-teal-200 hover:text-white text-[13px] font-semibold transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" /> Back to all jobs
          </Link>

          <div className="flex flex-wrap gap-2 mb-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white text-[11.5px] font-bold uppercase tracking-wide">
              <Briefcase className="w-3.5 h-3.5" strokeWidth={2.2} />
              {job.jobType || 'Full-Time'}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white text-[11.5px] font-bold uppercase tracking-wide">
              {job.isRemote ? <Globe className="w-3.5 h-3.5" strokeWidth={2.2} /> : <MapPin className="w-3.5 h-3.5" strokeWidth={2.2} />}
              {job.isRemote ? 'Remote' : job.location || 'On-site'}
            </span>
          </div>

          <h1 className="font-display font-extrabold text-white text-[28px] md:text-[38px] leading-tight">
            {job.title}
          </h1>
          {(job.category || job.company) && (
            <p className="text-teal-200 font-semibold text-[15px] mt-2">{job.category || job.company}</p>
          )}
        </div>
      </div>

      {/* BODY */}
      <div className="max-w-4xl mx-auto px-6 md:px-12 -mt-8 md:-mt-10 pb-20">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 md:p-10">

          {/* Meta row */}
          {(hasSalary || job.applicationDeadline || job.createdAt) && (
            <div className="flex flex-wrap gap-x-8 gap-y-3 pb-6 mb-8 border-b border-slate-100">
              {hasSalary && (
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center">
                    <DollarSign className="w-4 h-4 text-teal-600" strokeWidth={2.2} />
                  </span>
                  <div>
                    <p className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wide">Salary</p>
                    <p className="text-[13.5px] font-bold text-slate-800">{formatSalary(job.salaryMin, job.salaryMax, job.currency)}</p>
                  </div>
                </div>
              )}
              {job.applicationDeadline && (
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                    <Clock className="w-4 h-4 text-amber-600" strokeWidth={2.2} />
                  </span>
                  <div>
                    <p className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wide">Apply By</p>
                    <p className="text-[13.5px] font-bold text-slate-800">{formatDate(job.applicationDeadline)}</p>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-slate-500" strokeWidth={2.2} />
                </span>
                <div>
                  <p className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wide">Posted</p>
                  <p className="text-[13.5px] font-bold text-slate-800">{formatDate(job.createdAt)}</p>
                </div>
              </div>
            </div>
          )}

          {/* Description */}
          <p className="text-[15px] text-slate-600 leading-relaxed mb-8">{job.description}</p>

          {responsibilities.length > 0 && <Section title="Key Responsibilities" items={responsibilities} />}
          {requirements.length > 0 && <Section title="Requirements" items={requirements} />}
          {benefits.length > 0 && <Section title="What We Offer" items={benefits} />}

          {/* Apply */}
          <div className="mt-10 pt-8 border-t border-slate-100">
            <h2 className="font-display font-extrabold text-[20px] text-slate-900 mb-1">Apply for this role</h2>
            <p className="text-[13.5px] text-slate-500 mb-6">
              Fill in the form below. We'll follow up by email within 2–3 working days.
            </p>
            <ApplicationForm jobId={job.id} />
          </div>
        </div>
      </div>
    </div>
  );
}