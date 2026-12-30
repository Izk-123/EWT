/**
 * Earthwide Translations Ltd — Translator Details
 * src/pages/admin/TranslatorDetailsPage.jsx
 */
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  BookOpen,
  Briefcase,
  Clock,
  DollarSign,
  Globe,
  Link2,
  FileText,
  CheckCircle2,
  XCircle,
  CircleAlert,
  Download,
  Eye,
  Calendar,
  Pencil,
  Languages,
  Award,
  MessageSquare,
  ExternalLink,
  Building,
  FileCheck,
  Shield,
  RefreshCw,
  X,
  ZoomIn,
  Star,
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const TABS = [
  { key: 'profile', label: 'Profile' },
  { key: 'documents', label: 'Documents' },
  { key: 'activity', label: 'Activity' },
];

const EDUCATION_LABELS = {
  high_school: 'High School',
  diploma: 'Diploma',
  advanced_diploma: 'Advanced Diploma',
  bachelors: 'Bachelors',
  masters: 'Masters',
  phd: 'PHD',
  other: 'Other',
};

const WEEKEND_LABELS = {
  yes: 'Yes',
  no: 'No',
  sometimes: 'Sometimes',
};

function getAuthHeaders() {
  const token = localStorage.getItem('accessToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/* ═══════════════════════ SMALL PRESENTATIONAL PIECES ═══════════════════════ */

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div>
      <p className="text-[10.5px] font-bold text-dashboard-text-faint tracking-widest uppercase">{label}</p>
      <p className="flex items-center gap-2 text-[13.5px] font-semibold text-dashboard-text-primary mt-1.5">
        <Icon className="w-3.5 h-3.5 text-dashboard-text-faint shrink-0" strokeWidth={2.2} />
        <span className="truncate">{value}</span>
      </p>
    </div>
  );
}

function LinkChip({ icon: Icon, label, url }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2.5 p-3 rounded-xl bg-dashboard-bg-sunken border border-dashboard-border-soft hover:border-dashboard-accent transition-colors text-[13px] font-semibold text-dashboard-text-secondary group"
    >
      <Icon className="w-4 h-4 text-dashboard-text-faint shrink-0" strokeWidth={2.2} />
      <span className="flex-1 truncate">{label}</span>
      <ExternalLink className="w-3.5 h-3.5 text-dashboard-text-faint group-hover:text-dashboard-accent-strong transition-colors shrink-0" strokeWidth={2.2} />
    </a>
  );
}

function StatRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-dashboard-border-soft last:border-0">
      <span className="text-[12.5px] font-medium text-dashboard-text-muted">{label}</span>
      <span className="text-[13px] font-bold text-dashboard-text-primary">{value}</span>
    </div>
  );
}

function ActivityItem({ icon: Icon, label, date, description, tone = 'default' }) {
  const toneClasses = {
    default: 'bg-dashboard-bg-sunken text-dashboard-text-faint',
    success: 'bg-dashboard-success-bg text-dashboard-success',
    warning: 'bg-dashboard-warning-bg text-dashboard-warning',
  };
  return (
    <div className="flex items-start gap-3.5 p-4 rounded-xl bg-dashboard-bg-sunken border border-dashboard-border-soft">
      <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${toneClasses[tone]}`}>
        <Icon className="w-4 h-4" strokeWidth={2.2} />
      </span>
      <div className="min-w-0">
        <p className="text-[13px] font-bold text-dashboard-text-primary">{label}</p>
        <p className="text-[12.5px] text-dashboard-text-secondary mt-0.5 leading-relaxed">{description}</p>
        <p className="text-[11px] font-medium text-dashboard-text-faint mt-1">{date ? new Date(date).toLocaleString() : '—'}</p>
      </div>
    </div>
  );
}

// Language Pair Display Component
function LanguagePairCard({ pair, isPrimary }) {
  return (
    <div className={`flex items-center gap-3 p-3 rounded-xl border ${
      isPrimary 
        ? 'bg-teal-50 border-teal-200' 
        : 'bg-dashboard-bg-sunken border-dashboard-border-soft'
    }`}>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-bold text-dashboard-text-primary">
            {pair.sourceLanguage}
          </span>
          <span className="text-dashboard-text-faint">→</span>
          <span className="text-[13px] font-bold text-dashboard-text-primary">
            {pair.targetLanguage}
          </span>
          {isPrimary && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teal-500 text-white text-[10px] font-bold">
              <Star className="w-3 h-3" strokeWidth={2.5} />
              Primary
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 mt-1 text-[12px] text-dashboard-text-muted">
          <span className="flex items-center gap-1">
            <DollarSign className="w-3 h-3" strokeWidth={2} />
            {pair.currency || 'USD'} {pair.hourlyRate || '0'}/hr
          </span>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════ MAIN PAGE ═══════════════════════ */

export default function TranslatorDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [translator, setTranslator] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('profile');
  const [actioning, setActioning] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);

  useEffect(() => {
    if (id) fetchTranslatorDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (!photoOpen) return;
    const onKey = (e) => e.key === 'Escape' && setPhotoOpen(false);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [photoOpen]);

  const fetchTranslatorDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      const headers = getAuthHeaders();

      const response = await axios.get(`${API_URL}/translators/${id}`, { headers });
      setTranslator(response.data);

      const userId = response.data.userId;
      if (userId) {
        try {
          const userResponse = await axios.get(`${API_URL}/users/${userId}`, { headers });
          setUserData(userResponse.data);
        } catch {
          if (response.data.user) setUserData(response.data.user);
        }
      } else if (response.data.user) {
        setUserData(response.data.user);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load translator details');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!window.confirm('Are you sure you want to approve this translator?')) return;
    try {
      setActioning(true);
      await axios.put(`${API_URL}/translators/${id}/approve`, {}, { headers: getAuthHeaders() });
      await fetchTranslatorDetails();
    } catch (err) {
      alert('Failed to approve translator: ' + (err.response?.data?.message || err.message));
    } finally {
      setActioning(false);
    }
  };

  const handleReject = async () => {
    const reason = window.prompt('Please provide a reason for rejection:');
    if (reason === null) return;
    try {
      setActioning(true);
      await axios.put(`${API_URL}/translators/${id}/reject`, { rejectionReason: reason }, { headers: getAuthHeaders() });
      await fetchTranslatorDetails();
    } catch (err) {
      alert('Failed to reject translator: ' + (err.response?.data?.message || err.message));
    } finally {
      setActioning(false);
    }
  };

  /* ─────────────────── LOADING / ERROR STATES ─────────────────── */

  if (loading) {
    return (
      <div className="max-w-[1160px] mx-auto">
        <div className="dashboard-card p-20 flex flex-col items-center justify-center">
          <RefreshCw className="w-8 h-8 text-dashboard-accent animate-spin" strokeWidth={2.2} />
          <p className="text-[13.5px] font-semibold text-dashboard-text-secondary mt-4">Loading translator details…</p>
        </div>
      </div>
    );
  }

  if (error || !translator) {
    return (
      <div className="max-w-[1160px] mx-auto">
        <div className="dashboard-card p-16 flex flex-col items-center justify-center text-center">
          <span className="w-14 h-14 rounded-2xl bg-dashboard-danger-bg flex items-center justify-center">
            <CircleAlert className="w-6 h-6 text-dashboard-danger" strokeWidth={2.2} />
          </span>
          <h2 className="font-display font-extrabold text-[18px] text-dashboard-text-primary mt-4">Translator not found</h2>
          <p className="text-[13.5px] text-dashboard-text-muted mt-1.5 max-w-sm leading-relaxed">
            {error || 'The translator you are looking for does not exist or has been removed.'}
          </p>
          <div className="flex items-center gap-3 mt-6">
            <button
              onClick={() => navigate('/dashboard/translators')}
              className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-dashboard-accent text-white font-display font-bold text-[13px] hover:bg-dashboard-accent-hover transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2.4} />
              Back to translators
            </button>
            <button
              onClick={fetchTranslatorDetails}
              className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-white border-2 border-dashboard-border text-dashboard-text-primary font-display font-bold text-[13px] hover:bg-dashboard-bg-sunken transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" strokeWidth={2.4} />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const user = userData || translator.user || {};
  const fullName = user.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Unknown Translator';
  const profilePicture = user.profilePictureUrl || user.profilePicture || null;
  const initial = fullName.charAt(0).toUpperCase();

  const statusMeta = translator.isApproved
    ? { label: 'Approved', icon: CheckCircle2, badgeClass: 'dashboard-badge-success' }
    : translator.profileCompleted
      ? { label: 'Pending review', icon: Clock, badgeClass: 'dashboard-badge-warning' }
      : { label: 'Incomplete', icon: CircleAlert, badgeClass: 'bg-dashboard-bg-sunken text-dashboard-text-muted border border-dashboard-border-soft' };
  const StatusIcon = statusMeta.icon;

  // Get language pairs - support both old and new format
  const languagePairs = translator.languagePairs || [];
  const hasMultiplePairs = languagePairs.length > 0;

  return (
    <div className="max-w-[1160px] mx-auto space-y-6">

      {/* ═══════════════════════ HERO ═══════════════════════ */}
      <section className="dashboard-hero relative overflow-hidden px-6 py-8 lg:px-10 lg:py-9">
        <div
          className="absolute inset-0 opacity-40 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 60% 100% at 100% 0%, rgba(255,255,255,0.18), transparent 60%)' }}
        />

        <div className="relative flex flex-col md:flex-row md:items-center gap-6">
          <button
            onClick={() => navigate('/dashboard/translators')}
            aria-label="Back to translators"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-dashboard-text-inverse-muted hover:text-white transition-colors absolute -top-1 left-0 md:static md:mr-2 md:shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2.4} />
          </button>

          {/* Clickable avatar → full-screen preview */}
          <button
            onClick={() => profilePicture && setPhotoOpen(true)}
            className="relative shrink-0 group mt-6 md:mt-0"
            aria-label="View profile photo"
          >
            {profilePicture ? (
              <img
                src={profilePicture}
                alt={fullName}
                className="w-20 h-20 rounded-2xl object-cover ring-4 ring-white/25 shadow-lg cursor-zoom-in"
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-white/15 flex items-center justify-center text-white text-[28px] font-extrabold ring-4 ring-white/25 shadow-lg">
                {initial}
              </div>
            )}
            {profilePicture && (
              <span className="absolute inset-0 rounded-2xl bg-slate-950/0 group-hover:bg-slate-950/40 flex items-center justify-center transition-colors">
                <ZoomIn className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" strokeWidth={2.2} />
              </span>
            )}
          </button>

          <div className="flex-1 min-w-0 mt-4 md:mt-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display font-extrabold text-[22px] lg:text-[26px] text-white tracking-tight truncate">
                {fullName}
              </h1>
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${statusMeta.badgeClass}`}>
                <StatusIcon className="w-3 h-3" strokeWidth={2.6} />
                {statusMeta.label}
              </span>
            </div>
            <p className="flex items-center gap-1.5 text-[13px] font-medium text-dashboard-text-inverse-muted mt-1.5 truncate">
              <Mail className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
              {user.email || 'No email on file'}
            </p>
            {translator.country && (
              <p className="flex items-center gap-1.5 text-[13px] font-medium text-dashboard-text-inverse-muted mt-1 truncate">
                <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
                {translator.country}
              </p>
            )}
          </div>

          {/* Action buttons */}
          {!translator.isApproved && translator.profileCompleted && (
            <div className="flex items-center gap-2.5 shrink-0 mt-4 md:mt-0">
              <button
                onClick={handleApprove}
                disabled={actioning}
                className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-white text-dashboard-accent-strong font-display font-bold text-[13px] shadow-md hover:bg-teal-50 transition-all disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" strokeWidth={2.4} />
                {actioning ? 'Processing…' : 'Approve'}
              </button>
              <button
                onClick={handleReject}
                disabled={actioning}
                className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-dashboard-danger text-white font-display font-bold text-[13px] shadow-md hover:opacity-90 transition-all disabled:opacity-50"
              >
                <XCircle className="w-4 h-4" strokeWidth={2.4} />
                {actioning ? 'Processing…' : 'Reject'}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════ FULL-SCREEN PHOTO PREVIEW ═══════════════════════ */}
      {photoOpen && profilePicture && (
        <div
          className="fixed inset-0 z-[999] bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-6"
          onClick={() => setPhotoOpen(false)}
        >
          <button
            onClick={() => setPhotoOpen(false)}
            aria-label="Close preview"
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-5 h-5" strokeWidth={2.4} />
          </button>
          <img
            src={profilePicture}
            alt={fullName}
            className="max-w-[92vw] max-h-[88vh] rounded-2xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          <p className="absolute bottom-6 text-[13px] font-semibold text-white/70">{fullName}</p>
        </div>
      )}

      {/* ═══════════════════════ COMPLETION STRIP ═══════════════════════ */}
      <section className="dashboard-card px-5 py-4 flex flex-wrap items-center gap-x-6 gap-y-2">
        <div className="flex items-center gap-2.5">
          <span className="text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase">Completion</span>
          <span className="text-[14px] font-extrabold text-dashboard-text-primary tabular-nums">
            {translator.profileCompletionPercentage || 0}%
          </span>
        </div>
        <div className="flex-1 min-w-[120px] h-2 rounded-full bg-dashboard-border-soft overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${translator.profileCompleted ? 'bg-dashboard-success' : 'bg-dashboard-accent'}`}
            style={{ width: `${translator.profileCompletionPercentage || 0}%` }}
          />
        </div>
        {translator.isApproved && translator.approvedAt && (
          <span className="text-[12px] font-medium text-dashboard-text-muted">
            Approved {new Date(translator.approvedAt).toLocaleDateString()}
          </span>
        )}
      </section>

      {/* ═══════════════════════ TABS ═══════════════════════ */}
      <div className="flex items-center gap-1 border-b border-dashboard-border-soft">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-3 text-[13.5px] font-bold transition-colors relative ${
              activeTab === tab.key ? 'text-dashboard-accent-strong' : 'text-dashboard-text-muted hover:text-dashboard-text-secondary'
            }`}
          >
            {tab.label}
            {activeTab === tab.key && (
              <span className="absolute left-0 right-0 -bottom-px h-[2.5px] bg-dashboard-accent rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* ═══════════════════════ TAB: PROFILE ═══════════════════════ */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-5">

            {/* Personal info */}
            <div className="dashboard-card p-6">
              <h3 className="flex items-center gap-2 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase mb-5">
                <User className="w-3.5 h-3.5" strokeWidth={2.2} />
                Personal information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <InfoRow icon={User} label="Full name" value={fullName} />
                <InfoRow icon={Mail} label="Email" value={user.email || 'Not provided'} />
                <InfoRow icon={Phone} label="Phone" value={translator.phoneNumber || 'Not provided'} />
                <InfoRow icon={MapPin} label="Country" value={translator.country || 'Not provided'} />
                {user.createdAt && (
                  <InfoRow icon={Calendar} label="Member since" value={new Date(user.createdAt).toLocaleDateString()} />
                )}
                <InfoRow icon={Shield} label="Role" value={(user.role || 'translator').replace('_', ' ').toUpperCase()} />
              </div>
            </div>

            {/* Professional info */}
            <div className="dashboard-card p-6">
              <h3 className="flex items-center gap-2 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase mb-5">
                <Briefcase className="w-3.5 h-3.5" strokeWidth={2.2} />
                Professional information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <InfoRow icon={GraduationCap} label="Highest education" value={EDUCATION_LABELS[translator.highestEducation] || translator.highestEducation || 'Not provided'} />
                <InfoRow icon={BookOpen} label="Area of study" value={translator.areaOfStudy || 'Not provided'} />
                <InfoRow icon={Clock} label="Weekend availability" value={WEEKEND_LABELS[translator.workingDuringWeekends] || 'Not specified'} />
                <InfoRow
                  icon={Award}
                  label="Expertise"
                  value={translator.subjectOfExpertise?.length ? translator.subjectOfExpertise.join(', ') : 'Not specified'}
                />
              </div>
            </div>

            {/* Language Pairs - NEW SECTION */}
            <div className="dashboard-card p-6">
              <h3 className="flex items-center gap-2 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase mb-5">
                <Languages className="w-3.5 h-3.5" strokeWidth={2.2} />
                Language Pairs {hasMultiplePairs && `(${languagePairs.length})`}
              </h3>
              
              {hasMultiplePairs ? (
                <div className="space-y-2.5">
                  {languagePairs.map((pair, index) => (
                    <LanguagePairCard 
                      key={index} 
                      pair={pair} 
                      isPrimary={pair.isPrimary || false}
                    />
                  ))}
                </div>
              ) : translator.languageTranslationPair ? (
                // Fallback for old single pair format
                <div className="flex items-center gap-3 p-3 rounded-xl bg-dashboard-bg-sunken border border-dashboard-border-soft">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-bold text-dashboard-text-primary">
                        {translator.languageTranslationPair.split(' to ')[0] || 'N/A'}
                      </span>
                      <span className="text-dashboard-text-faint">→</span>
                      <span className="text-[13px] font-bold text-dashboard-text-primary">
                        {translator.languageTranslationPair.split(' to ')[1] || 'N/A'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-[12px] text-dashboard-text-muted">
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-3 h-3" strokeWidth={2} />
                        {translator.currency || 'USD'} {translator.hourlyRate || '0'}/hr
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-[13px] font-medium text-dashboard-text-muted">No language pairs specified</p>
              )}
            </div>

            {/* Personal Experience */}
            {translator.personalExperience && (
              <div className="dashboard-card p-6">
                <h3 className="flex items-center gap-2 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase mb-5">
                  <MessageSquare className="w-3.5 h-3.5" strokeWidth={2.2} />
                  Personal experience
                </h3>
                <p className="text-[13.5px] text-dashboard-text-secondary bg-dashboard-bg-sunken border border-dashboard-border-soft rounded-xl p-4 leading-relaxed whitespace-pre-wrap">
                  {translator.personalExperience}
                </p>
              </div>
            )}

            {/* Links */}
            {(translator.linkedinUrl || translator.prozUrl || translator.translatorCafeUrl) && (
              <div className="dashboard-card p-6">
                <h3 className="flex items-center gap-2 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase mb-5">
                  <Link2 className="w-3.5 h-3.5" strokeWidth={2.2} />
                  Professional links
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {translator.linkedinUrl && <LinkChip icon={Link2} label="LinkedIn" url={translator.linkedinUrl} />}
                  {translator.prozUrl && <LinkChip icon={Globe} label="ProZ" url={translator.prozUrl} />}
                  {translator.translatorCafeUrl && <LinkChip icon={Building} label="TranslatorsCafé" url={translator.translatorCafeUrl} />}
                </div>
              </div>
            )}

            {/* Additional details */}
            {translator.additionalDetails && (
              <div className="dashboard-card p-6">
                <h3 className="flex items-center gap-2 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase mb-5">
                  <FileText className="w-3.5 h-3.5" strokeWidth={2.2} />
                  Additional details
                </h3>
                <p className="text-[13.5px] text-dashboard-text-secondary bg-dashboard-bg-sunken border border-dashboard-border-soft rounded-xl p-4 leading-relaxed whitespace-pre-wrap">
                  {translator.additionalDetails}
                </p>
              </div>
            )}
          </div>

          {/* ═══════════════════════ SIDEBAR ═══════════════════════ */}
          <div className="space-y-5">
            <div className="dashboard-card p-6 flex flex-col items-center text-center">
              <p className="font-display font-bold text-[15px] text-dashboard-text-primary mt-0 truncate max-w-full">{fullName}</p>
              <p className="text-[12px] text-dashboard-text-muted truncate max-w-full mt-0.5">{user.email}</p>
              <span className="inline-flex items-center gap-1.5 mt-3.5 px-3 py-1 rounded-full bg-dashboard-accent-light text-dashboard-accent-strong text-[11px] font-bold">
                <CheckCircle2 className="w-3 h-3" strokeWidth={2.6} />
                {user.isActive === false ? 'Inactive' : 'Active account'}
              </span>
            </div>

            <div className="dashboard-card p-5">
              <h4 className="text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase mb-3">Overview</h4>
              <StatRow label="Profile completion" value={`${translator.profileCompletionPercentage || 0}%`} />
              <StatRow label="Status" value={statusMeta.label} />
              <StatRow label="Approved" value={translator.isApproved ? 'Yes' : 'No'} />
              <StatRow label="Profile completed" value={translator.profileCompleted ? 'Yes' : 'No'} />
              <StatRow label="Language pairs" value={hasMultiplePairs ? languagePairs.length : (translator.languageTranslationPair ? 1 : 0)} />
              {translator.createdAt && (
                <StatRow label="Joined" value={new Date(translator.createdAt).toLocaleDateString()} />
              )}
            </div>

            <div className="dashboard-card p-5">
              <h4 className="text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase mb-3">Quick actions</h4>
              <div className="space-y-2">
                {user.email && (
                  <a
                    href={`mailto:${user.email}`}
                    className="w-full inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-dashboard-bg-sunken border border-dashboard-border-soft hover:border-dashboard-accent transition-colors text-[13px] font-semibold text-dashboard-text-secondary"
                  >
                    <Mail className="w-4 h-4 text-dashboard-text-faint" strokeWidth={2.2} />
                    Send email
                  </a>
                )}
                <button
                  onClick={fetchTranslatorDetails}
                  className="w-full inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-dashboard-bg-sunken border border-dashboard-border-soft hover:border-dashboard-accent transition-colors text-[13px] font-semibold text-dashboard-text-secondary"
                >
                  <RefreshCw className="w-4 h-4 text-dashboard-text-faint" strokeWidth={2.2} />
                  Refresh data
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════ TAB: DOCUMENTS ═══════════════════════ */}
      {activeTab === 'documents' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="dashboard-card p-6">
            <h3 className="flex items-center gap-2 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase mb-5">
              <FileText className="w-3.5 h-3.5" strokeWidth={2.2} />
              CV / résumé
            </h3>
            {translator.cvResumeUrl ? (
              <div className="space-y-3.5">
                <div className="flex items-center gap-3 p-3.5 rounded-xl bg-dashboard-success-bg border border-dashboard-success-border">
                  <FileCheck className="w-4.5 h-4.5 text-dashboard-success shrink-0" strokeWidth={2.2} />
                  <span className="text-[13px] font-semibold text-dashboard-success">CV uploaded</span>
                </div>
                <div className="flex gap-2.5">
                  <a
                    href={translator.cvResumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 h-10 rounded-full bg-dashboard-accent text-white font-display font-bold text-[12.5px] hover:bg-dashboard-accent-hover transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" strokeWidth={2.4} />
                    View
                  </a>
                  <a
                    href={translator.cvResumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 h-10 rounded-full bg-white border-2 border-dashboard-border text-dashboard-text-primary font-display font-bold text-[12.5px] hover:bg-dashboard-bg-sunken transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" strokeWidth={2.4} />
                    Download
                  </a>
                </div>
              </div>
            ) : (
              <p className="text-[13px] font-medium text-dashboard-text-muted">No CV uploaded</p>
            )}
          </div>

          <div className="dashboard-card p-6">
            <h3 className="flex items-center gap-2 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase mb-5">
              <Shield className="w-3.5 h-3.5" strokeWidth={2.2} />
              ID proof
            </h3>
            {translator.idProofUrl ? (
              <div className="space-y-3.5">
                <div className="flex items-center gap-3 p-3.5 rounded-xl bg-dashboard-success-bg border border-dashboard-success-border">
                  <FileCheck className="w-4.5 h-4.5 text-dashboard-success shrink-0" strokeWidth={2.2} />
                  <span className="text-[13px] font-semibold text-dashboard-success">ID proof uploaded</span>
                </div>
                <div className="flex gap-2.5">
                  <a
                    href={translator.idProofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 h-10 rounded-full bg-dashboard-accent text-white font-display font-bold text-[12.5px] hover:bg-dashboard-accent-hover transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" strokeWidth={2.4} />
                    View
                  </a>
                  <a
                    href={translator.idProofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 h-10 rounded-full bg-white border-2 border-dashboard-border text-dashboard-text-primary font-display font-bold text-[12.5px] hover:bg-dashboard-bg-sunken transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" strokeWidth={2.4} />
                    Download
                  </a>
                </div>
              </div>
            ) : (
              <p className="text-[13px] font-medium text-dashboard-text-muted">No ID proof uploaded</p>
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════════ TAB: ACTIVITY ═══════════════════════ */}
      {activeTab === 'activity' && (
        <div className="dashboard-card p-6">
          <h3 className="text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase mb-5">Activity history</h3>
          <div className="space-y-3">
            {translator.createdAt && (
              <ActivityItem icon={Calendar} label="Joined" date={translator.createdAt} description={`${fullName} joined as a translator`} />
            )}
            {translator.approvedAt && (
              <ActivityItem icon={CheckCircle2} label="Approved" date={translator.approvedAt} description="Translator profile was approved" tone="success" />
            )}
            {translator.updatedAt && (
              <ActivityItem icon={Pencil} label="Last updated" date={translator.updatedAt} description="Profile was last updated" />
            )}
            {!translator.isApproved && translator.profileCompleted && (
              <ActivityItem
                icon={Clock}
                label="Pending review"
                date={translator.updatedAt || translator.createdAt}
                description="Profile submitted for review"
                tone="warning"
              />
            )}
            {!translator.profileCompleted && (
              <ActivityItem icon={CircleAlert} label="Incomplete" date={translator.createdAt} description="Profile is incomplete" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}