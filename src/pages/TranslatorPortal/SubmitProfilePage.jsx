/**
 * Earthwide Translations Ltd — Submit Profile
 * src/pages/TranslatorPortal/SubmitProfilePage.jsx
 */
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  AlertTriangle,
  Loader2,
  FileCheck,
  ChevronRight,
  Check,
} from 'lucide-react';
import { useTranslatorPortal } from '../../context/TranslatorPortalContext';
import { TRANSLATOR_PROFILE_SECTIONS, getAllSectionCompletions } from '../../config/translatorProfileSections';
import { ACCENT_CLASSES, ErrorBanner, FormHeader } from '../../components/translator_portal/ProfileFormUI';
import {
  User, GraduationCap, Languages, Briefcase, FileText, Link2, MessageSquareText,
} from 'lucide-react';

const ICONS = { User, GraduationCap, Languages, Briefcase, FileText, Link2, MessageSquareText };

const SUBMIT_SECTION = {
  id: 'submit',
  title: 'Submit Profile',
  description: 'Review your profile below, then send it to our team for approval.',
  accent: 'sky',
};

export default function SubmitProfilePage() {
  const navigate = useNavigate();
  const { translatorProfile, submitProfileForReview } = useTranslatorPortal();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const completions = useMemo(
    () => (translatorProfile ? getAllSectionCompletions(translatorProfile) : {}),
    [translatorProfile],
  );

  const incompleteSections = TRANSLATOR_PROFILE_SECTIONS.filter(
    (s) => (completions[s.id]?.percentage ?? 0) < 100,
  );
  const allComplete = incompleteSections.length === 0;
  const overallPercentage = translatorProfile?.profileCompletionPercentage ?? 0;

  const handleSubmit = async () => {
    if (!allComplete) {
      setError('Please complete all sections before submitting.');
      return;
    }
    setSubmitting(true);
    setError('');

    const result = await submitProfileForReview();

    if (result.success) {
      navigate('/translator');
    } else {
      setError(result.error || 'Failed to submit profile. Please try again.');
    }
    setSubmitting(false);
  };

  return (
    <div className="max-w-2xl">
      <FormHeader section={SUBMIT_SECTION} Icon={FileCheck} percentage={overallPercentage} />

      <div className="dashboard-card p-5 sm:p-7 mt-6">
        {/* Overall progress bar */}
        <div className="h-2 rounded-full bg-dashboard-border-soft overflow-hidden mb-5">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${overallPercentage}%`,
              background: allComplete ? 'var(--color-dashboard-success)' : 'var(--color-dashboard-accent)',
            }}
          />
        </div>

        {/* Status banner */}
        {allComplete ? (
          <div className="flex items-start gap-3.5 p-4 rounded-xl bg-dashboard-success-bg border border-dashboard-success-border">
            <CheckCircle2 className="w-5 h-5 text-dashboard-success shrink-0 mt-0.5" strokeWidth={2.2} />
            <div>
              <h3 className="font-bold text-dashboard-success text-[14.5px]">All sections complete</h3>
              <p className="text-[12.5px] text-dashboard-text-secondary mt-0.5 leading-relaxed">
                Your profile is ready. Submitting will send it to our admin team and put your account into review.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3.5 p-4 rounded-xl bg-dashboard-warning-bg border border-dashboard-warning-border">
            <AlertTriangle className="w-5 h-5 text-dashboard-warning shrink-0 mt-0.5" strokeWidth={2.2} />
            <div>
              <h3 className="font-bold text-dashboard-warning text-[14.5px]">
                {incompleteSections.length} section{incompleteSections.length > 1 ? 's' : ''} left to finish
              </h3>
              <p className="text-[12.5px] text-dashboard-text-secondary mt-0.5 leading-relaxed">
                Complete the sections below before you can submit.
              </p>
            </div>
          </div>
        )}

        {/* Section checklist */}
        <div className="mt-5 space-y-1.5">
          {TRANSLATOR_PROFILE_SECTIONS.map((section) => {
            const Icon = ICONS[section.icon];
            const completion = completions[section.id] || { percentage: 0 };
            const done = completion.percentage === 100;
            const accent = ACCENT_CLASSES[section.accent] || ACCENT_CLASSES.sky;

            return (
              <button
                key={section.id}
                onClick={() => navigate(section.route)}
                className="w-full flex items-center gap-3 p-3 rounded-xl border border-dashboard-border-soft hover:border-dashboard-accent hover:bg-dashboard-bg-hover transition-all text-left group"
              >
                <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${accent.chip}`}>
                  <Icon className="w-4 h-4" strokeWidth={2} />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[13.5px] font-bold text-dashboard-text-primary truncate">{section.title}</p>
                  {!done && (
                    <p className="text-[11.5px] text-dashboard-text-faint truncate">
                      {completion.missing?.slice(0, 2).join(', ')}
                      {completion.missing?.length > 2 ? ` +${completion.missing.length - 2} more` : ''}
                    </p>
                  )}
                </div>
                {done ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-dashboard-success shrink-0">
                    <Check className="w-3.5 h-3.5" strokeWidth={3} />
                    Done
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-dashboard-text-faint shrink-0">
                    {completion.percentage}%
                    <ChevronRight className="w-3.5 h-3.5 text-dashboard-text-faint group-hover:text-dashboard-accent transition-colors" strokeWidth={2.4} />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <ErrorBanner message={error} />

        <div className="flex items-center justify-between gap-4 mt-7 pt-5 border-t border-dashboard-border-soft">
          <button
            onClick={() => navigate('/translator/profile/additional')}
            className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-white border-2 border-dashboard-border text-dashboard-text-primary font-display font-bold text-[13.5px] hover:bg-dashboard-bg-sunken hover:border-dashboard-accent transition-all"
          >
            Back
          </button>

          <button
            onClick={handleSubmit}
            disabled={submitting || !allComplete}
            className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-dashboard-accent text-white font-display font-bold text-[13.5px] shadow-teal hover:bg-dashboard-accent-hover hover:shadow-teal-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2.5} />
                Submitting…
              </>
            ) : (
              <>
                <FileCheck className="w-4 h-4" strokeWidth={2.4} />
                Submit for Review
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}