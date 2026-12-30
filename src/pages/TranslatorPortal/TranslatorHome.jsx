/**
 * Earthwide Translations Ltd — Translator Dashboard Home
 * src/pages/TranslatorPortal/TranslatorHome.jsx
 */
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  GraduationCap,
  Languages,
  Briefcase,
  FileText,
  Link2,
  MessageSquareText,
  ArrowRight,
  ArrowUpRight,
  Check,
  TrendingUp,
  CircleAlert,
  ListChecks,
  FolderCheck,
  BadgeCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTranslatorPortal, TRANSLATOR_STATUS } from '../../context/TranslatorPortalContext';
import {
  TRANSLATOR_PROFILE_SECTIONS,
  TOTAL_PROFILE_FIELDS,
  getAllSectionCompletions,
  getIncompleteSectionsSorted,
  getFilledFieldsCount,
  sectionHasRequiredFields,
} from '../../config/translatorProfileSections';

const ICONS = {
  User,
  GraduationCap,
  Languages,
  Briefcase,
  FileText,
  Link2,
  MessageSquareText,
};

const ACCENT_CLASSES = {
  sky: 'bg-dashboard-sky-bg text-dashboard-sky',
  violet: 'bg-dashboard-violet-bg text-dashboard-violet',
  amber: 'bg-dashboard-amber-bg text-dashboard-amber',
  coral: 'bg-dashboard-coral-bg text-dashboard-coral',
};

function HeroRing({ percentage, size = 116 }) {
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <defs>
          <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: 'white' }} />
            <stop offset="100%" style={{ stopColor: 'var(--color-teal-50)' }} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#ringGradient)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 800ms cubic-bezier(0.34,1.56,0.64,1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-[30px] font-extrabold text-white leading-none tabular-nums">{percentage}%</span>
        <span className="text-[9.5px] font-bold text-white/70 tracking-widest uppercase mt-1">complete</span>
      </div>
    </div>
  );
}

export default function TranslatorHome() {
  const navigate = useNavigate();
  const { user, getFullName } = useAuth();
  const { translatorProfile, profileCompletion } = useTranslatorPortal();

  const overallPct = profileCompletion?.percentage ?? 0;
  const isComplete = profileCompletion?.isComplete ?? false;
  const requiredFieldsFilled = profileCompletion?.requiredFieldsFilled ?? false;
  const missingRequiredFields = profileCompletion?.missingRequiredFields ?? [];

  const sectionCompletions = useMemo(() => {
    if (profileCompletion?.sections) {
      return profileCompletion.sections;
    }
    return getAllSectionCompletions(translatorProfile);
  }, [profileCompletion, translatorProfile]);

  const incompleteSorted = useMemo(
    () => getIncompleteSectionsSorted(translatorProfile),
    [translatorProfile],
  );
  const nextUp = incompleteSorted[0];

  const fieldsFilled = getFilledFieldsCount(translatorProfile);
  const sectionsDone = Object.values(sectionCompletions).filter((c) => c.percentage === 100).length;
  const firstName = user?.firstName || getFullName()?.split(' ')[0] || 'there';

  // ✅ Primary source: translatorProfile.user.status (updated after submission)
  // Fallback: user.status from AuthContext
  const status = translatorProfile?.user?.status ?? user?.status;
  const isApproved = status === TRANSLATOR_STATUS.APPROVED;
  const isRejected = status === TRANSLATOR_STATUS.REJECTED;
  const isSuspended = status === TRANSLATOR_STATUS.SUSPENDED;
  const rejectionReason = translatorProfile?.user?.rejectionReason ?? user?.rejectionReason;

  // ---- DYNAMIC STEPS ----
  const steps = useMemo(() => {
    const base = [
      { key: 'account', label: 'Account created' },
      { key: 'profile', label: 'Profile details' },
      { key: 'review', label: 'Under review' },
    ];
    if (isRejected) {
      base.push({ key: 'rejected', label: 'Rejected', isRejected: true });
    } else if (isApproved) {
      base.push({ key: 'approved', label: 'Approved' });
    } else {
      base.push({ key: 'pending', label: 'Pending approval' });
    }
    return base;
  }, [isApproved, isRejected]);

  const completedKeys = useMemo(() => {
    const keys = ['account'];
    if (
      status === TRANSLATOR_STATUS.PROFILE_PENDING ||
      status === TRANSLATOR_STATUS.APPROVED ||
      status === TRANSLATOR_STATUS.REJECTED
    ) {
      keys.push('profile');
    }
    if (
      status === TRANSLATOR_STATUS.PROFILE_PENDING ||
      status === TRANSLATOR_STATUS.APPROVED ||
      status === TRANSLATOR_STATUS.REJECTED
    ) {
      keys.push('review');
    }
    if (isApproved || isRejected) {
      keys.push(isRejected ? 'rejected' : 'approved');
    }
    return keys;
  }, [status, isApproved, isRejected]);

  const stepsWithCompletion = steps.map((step) => ({
    ...step,
    completed: completedKeys.includes(step.key),
  }));

  const completedCount = stepsWithCompletion.filter((s) => s.completed).length;
  const totalSteps = stepsWithCompletion.length;
  const progressPercent = totalSteps > 1 ? ((completedCount - 1) / (totalSteps - 1)) * 100 : 0;

  return (
    <div className="space-y-6 lg:space-y-7">
      {/* ═══════════════════════ HERO ═══════════════════════ */}
      <section className="dashboard-hero relative overflow-hidden rounded-3xl px-6 py-8 lg:px-10 lg:py-11">
        <div className="absolute -right-10 -top-16 w-64 h-64 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-16 w-56 h-56 rounded-full bg-white/10 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col lg:flex-row lg:items-center gap-8 lg:gap-10">
          <div className="flex-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-[11px] font-bold text-white tracking-wide">
              <Sparkles className="w-3.5 h-3.5" strokeWidth={2.4} />
              Welcome back
            </span>
            <h1 className="font-display font-extrabold text-[28px] lg:text-[38px] text-white mt-4 leading-[1.08] tracking-tight">
              Hi {firstName.charAt(0).toUpperCase() + firstName.slice(1)}, let's grow your profile
            </h1>
            <p className="text-white/80 text-[14.5px] lg:text-[15.5px] mt-3 max-w-lg leading-relaxed">
              {isComplete
                ? 'Every section is filled in and your application is with our review team — nice work.'
                : 'A handful of sections stand between you and a stronger, review-ready profile.'}
            </p>

            {!isComplete && nextUp && (
              <button
                onClick={() => navigate(nextUp.section.route)}
                className="inline-flex items-center gap-2 mt-6 h-11 px-5 rounded-full bg-white text-teal-700 font-display font-bold text-[13.5px] shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
              >
                Continue with {nextUp.section.title}
                <ArrowRight className="w-4 h-4" strokeWidth={2.4} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-6 shrink-0">
            <HeroRing percentage={overallPct} />
            <div className="hidden sm:flex flex-col gap-4">
              <div>
                <p className="font-display font-extrabold text-2xl text-white tabular-nums leading-none">
                  {fieldsFilled}
                  <span className="text-white/50 text-sm font-semibold"> /{TOTAL_PROFILE_FIELDS}</span>
                </p>
                <p className="text-white/60 text-[10.5px] font-bold tracking-widest uppercase mt-1">fields</p>
              </div>
              <div>
                <p className="font-display font-extrabold text-2xl text-white tabular-nums leading-none">
                  {sectionsDone}
                  <span className="text-white/50 text-sm font-semibold"> /{TRANSLATOR_PROFILE_SECTIONS.length}</span>
                </p>
                <p className="text-white/60 text-[10.5px] font-bold tracking-widest uppercase mt-1">sections</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ APPROVAL-ODDS INSIGHT ═══════════════ */}
      {!isComplete && !isRejected && !isSuspended && (
        <section className="rounded-2xl bg-dashboard-accent-light p-5 flex items-start gap-4">
          <span className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-dashboard-card">
            <TrendingUp className="w-[19px] h-[19px] text-dashboard-accent-strong" strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <p className="font-display font-bold text-[14.5px] text-dashboard-text-primary">
              The more you complete, the higher your chance of acceptance
            </p>
            <p className="text-[13px] text-dashboard-text-secondary mt-1 leading-relaxed">
              Our reviewers weigh completeness alongside experience — a full CV, detailed experience, and
              professional links all strengthen your application and help it move through review faster.
            </p>
          </div>
        </section>
      )}

      {(isRejected || isSuspended) && (
        <section className="rounded-2xl dashboard-badge-danger p-5 flex items-start gap-4">
          <CircleAlert className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={2.2} />
          <div className="min-w-0">
            <p className="font-display font-bold text-[14.5px]">
              {isRejected ? 'Your application needs attention' : 'Your account is suspended'}
            </p>
            <p className="text-[13px] mt-1 leading-relaxed opacity-90">
              {isRejected && rejectionReason
                ? rejectionReason
                : 'Please reach out to our support team for details and next steps.'}
            </p>
          </div>
        </section>
      )}

      {!requiredFieldsFilled && missingRequiredFields.length > 0 && !isRejected && !isSuspended && (
        <section className="rounded-2xl dashboard-badge-warning p-5 flex items-start gap-4">
          <CircleAlert className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={2.2} />
          <div className="min-w-0">
            <p className="font-display font-bold text-[13.5px]">
              {missingRequiredFields.length} required field{missingRequiredFields.length > 1 ? 's' : ''} left before review
            </p>
            <p className="text-[12.5px] mt-1 leading-relaxed opacity-90">
              These need to be filled in first: {missingRequiredFields.join(', ')}.
            </p>
          </div>
        </section>
      )}

      {/* ═══════════════════════ STAT CARDS ═══════════════════════ */}
      <section className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="dashboard-card p-5">
          <span className="w-9 h-9 rounded-xl bg-dashboard-sky-bg flex items-center justify-center">
            <ListChecks className="w-[18px] h-[18px] text-dashboard-sky" strokeWidth={2.1} />
          </span>
          <p className="font-display font-extrabold text-[26px] text-dashboard-text-primary mt-3 tabular-nums leading-none">
            {fieldsFilled}
            <span className="text-dashboard-text-faint text-sm font-semibold"> /{TOTAL_PROFILE_FIELDS}</span>
          </p>
          <p className="text-[12px] text-dashboard-text-muted mt-1.5 font-medium">Fields completed</p>
        </div>

        <div className="dashboard-card p-5">
          <span className="w-9 h-9 rounded-xl bg-dashboard-violet-bg flex items-center justify-center">
            <FolderCheck className="w-[18px] h-[18px] text-dashboard-violet" strokeWidth={2.1} />
          </span>
          <p className="font-display font-extrabold text-[26px] text-dashboard-text-primary mt-3 tabular-nums leading-none">
            {sectionsDone}
            <span className="text-dashboard-text-faint text-sm font-semibold"> /{TRANSLATOR_PROFILE_SECTIONS.length}</span>
          </p>
          <p className="text-[12px] text-dashboard-text-muted mt-1.5 font-medium">Sections finished</p>
        </div>

        <div className="dashboard-card p-5 col-span-2 lg:col-span-1">
          <span className="w-9 h-9 rounded-xl bg-dashboard-coral-bg flex items-center justify-center">
            <BadgeCheck className="w-[18px] h-[18px] text-dashboard-coral" strokeWidth={2.1} />
          </span>
          <p className="font-display font-extrabold text-[18px] text-dashboard-text-primary mt-3 leading-tight">
            {isApproved ? 'Approved' : isComplete ? 'With reviewers' : 'Not yet submitted'}
          </p>
          <p className="text-[12px] text-dashboard-text-muted mt-1.5 font-medium">
            {isApproved ? "You're a verified translator" : isComplete ? 'Typically 2–3 business days' : 'Finish your profile to submit'}
          </p>
        </div>
      </section>

      {/* ═══════════════════ APPLICATION JOURNEY ═══════════════════ */}
      <section className="dashboard-card p-5 lg:p-6">
        <h2 className="font-display font-bold text-[14px] text-dashboard-text-primary mb-6">Application journey</h2>
        <div className="relative flex items-start justify-between">
          <div className="absolute left-0 right-0 top-[18px] h-[3px] bg-dashboard-border rounded-full" />
          <div
            className="absolute left-0 top-[18px] h-[3px] rounded-full transition-all duration-500"
            style={{
              width: `${Math.min(progressPercent, 100)}%`,
              background: isRejected ? 'var(--color-dashboard-danger)' : 'var(--color-teal-500)',
            }}
          />
          {stepsWithCompletion.map((step, i) => {
            const isCompleted = step.completed;
            const isCurrent = !isCompleted && i === completedCount;
            const isRejectedStep = step.isRejected;
            const isApprovedStep = step.key === 'approved' && isApproved;

            let ringClass = 'bg-dashboard-bg-sunken text-dashboard-text-faint';
            if (isRejectedStep && isCompleted) {
              ringClass = 'bg-dashboard-danger text-white shadow-danger';
            } else if (isApprovedStep && isCompleted) {
              ringClass = 'bg-teal-500 text-white shadow-teal';
            } else if (isCompleted) {
              ringClass = 'bg-teal-500 text-white shadow-teal';
            } else if (isCurrent) {
              ringClass = 'bg-white text-teal-600 ring-2 ring-teal-500 shadow-teal';
            }

            return (
              <div key={step.key} className="relative z-10 flex flex-col items-center gap-2.5 flex-1">
                <span
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all ${ringClass}`}
                >
                  {isCompleted ? (
                    isRejectedStep ? (
                      <XCircle className="w-4 h-4" strokeWidth={2.75} />
                    ) : (
                      <Check className="w-4 h-4" strokeWidth={2.75} />
                    )
                  ) : (
                    <span className="text-[12px] font-bold">{i + 1}</span>
                  )}
                </span>
                <p
                  className={`text-[11.5px] font-semibold text-center leading-tight px-1 ${
                    isCompleted || isCurrent ? 'text-dashboard-text-primary' : 'text-dashboard-text-faint'
                  }`}
                >
                  {step.label}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ═══════════════════════ SECTION GRID ═══════════════════════ */}
      <section>
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="font-display font-extrabold text-[18px] text-dashboard-text-primary">Complete your profile</h2>
          <span className="text-[12.5px] font-semibold text-dashboard-text-muted">{overallPct}% overall</span>
        </div>

        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {TRANSLATOR_PROFILE_SECTIONS.map((section) => {
            const Icon = ICONS[section.icon];
            const completion = sectionCompletions[section.id] || { percentage: 0, completed: 0, total: section.fields.length };
            const done = completion.percentage === 100;
            const required = sectionHasRequiredFields(section);

            return (
              <button
                key={section.id}
                onClick={() => navigate(section.route)}
                className="dashboard-card dashboard-card-hover text-left p-5 flex flex-col group rounded-2xl"
              >
                <div className="flex items-start justify-between">
                  <span className={`w-11 h-11 rounded-xl flex items-center justify-center ${ACCENT_CLASSES[section.accent]}`}>
                    <Icon className="w-5 h-5" strokeWidth={2} />
                  </span>
                  {done ? (
                    <span className="w-6 h-6 rounded-full bg-dashboard-success flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                    </span>
                  ) : (
                    <ArrowUpRight className="w-4 h-4 text-dashboard-text-faint group-hover:text-dashboard-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  )}
                </div>

                <div className="flex items-center gap-2 mt-4">
                  <h3 className="font-display font-bold text-[15px] text-dashboard-text-primary">{section.title}</h3>
                  {required && !done && (
                    <span className="text-[9px] font-bold tracking-wide uppercase text-dashboard-warning bg-dashboard-warning-bg px-1.5 py-0.5 rounded-md shrink-0">
                      Required
                    </span>
                  )}
                </div>
                <p className="text-[12.5px] text-dashboard-text-muted mt-1 leading-snug flex-1">{section.description}</p>

                <div className="mt-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`text-[11px] font-bold ${done ? 'text-dashboard-success' : 'text-dashboard-text-secondary'}`}>
                      {done ? 'Complete' : `${completion.completed} of ${completion.total} fields`}
                    </span>
                    <span className="text-[11px] font-bold text-dashboard-text-faint tabular-nums">{completion.percentage}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-dashboard-bg-sunken overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${done ? 'bg-dashboard-success' : 'bg-teal-500'}`}
                      style={{ width: `${completion.percentage}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}