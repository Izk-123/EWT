/**
 * Earthwide Translations Ltd — Additional Info
 * src/pages/TranslatorPortal/AdditionalInfoPage.jsx
 */
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquareText, Sparkles } from 'lucide-react';
import { useTranslatorPortal } from '../../context/TranslatorPortalContext';
import { TRANSLATOR_PROFILE_SECTIONS, getSectionCompletion } from '../../config/translatorProfileSections';
import { FormHeader, ErrorBanner, FormFooter } from '../../components/translator_portal/ProfileFormUI';

const SECTION = TRANSLATOR_PROFILE_SECTIONS.find((s) => s.id === 'additional');

export default function AdditionalInfoPage() {
  const navigate = useNavigate();
  const { translatorProfile, updateTranslatorProfile } = useTranslatorPortal();

  const [form, setForm] = useState({
    additionalDetails: '',
  });
  const [initial, setInitial] = useState({
    additionalDetails: '',
  });
  const [saveState, setSaveState] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    const next = {
      additionalDetails: translatorProfile?.additionalDetails || '',
    };
    setForm(next);
    setInitial(next);
  }, [translatorProfile]);

  const isDirty = form.additionalDetails !== initial.additionalDetails;
  const completion = useMemo(() => getSectionCompletion(SECTION, { ...translatorProfile, ...form }), [translatorProfile, form]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (fieldErrors[field]) setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    if (saveState !== 'idle') setSaveState('idle');
  };

  const validate = () => {
    const errors = {};
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaveState('saving');
    setErrorMessage('');

    const payload = {
      additionalDetails: form.additionalDetails || null,
    };

    if (!translatorProfile) {
      setSaveState('idle');
      navigate('/translator/complete-profile');
      return;
    }

    const result = await updateTranslatorProfile(translatorProfile.id, payload);

    if (result.success) {
      setInitial({ ...form });
      setSaveState('success');
      setTimeout(() => setSaveState('idle'), 2500);
    } else {
      setSaveState('error');
      setErrorMessage(result.error || 'Something went wrong while saving. Please try again.');
    }
  };

  return (
    <div className="max-w-2xl">
      <FormHeader section={SECTION} Icon={MessageSquareText} percentage={completion.percentage} />

      <div className="dashboard-card p-5 sm:p-7 mt-6">
        <div className="space-y-5">
          {/* Additional Details */}
          <div>
            <label htmlFor="additionalDetails" className="flex items-center gap-1.5 text-[12.5px] font-bold text-dashboard-text-secondary mb-1.5">
              <MessageSquareText className="w-3.5 h-3.5 text-dashboard-text-faint" strokeWidth={2} />
              Additional Details
              <span className="text-[11px] font-normal text-dashboard-text-faint">(Optional)</span>
            </label>
            <textarea
              id="additionalDetails"
              value={form.additionalDetails}
              onChange={handleChange('additionalDetails')}
              rows="6"
              placeholder="Any other relevant information, certifications, awards, special skills, or anything else you want clients to know about you..."
              className="w-full px-4 py-3.5 rounded-xl border-2 border-dashboard-border bg-dashboard-bg-sunken text-[14px] font-medium text-dashboard-text-primary outline-none transition-colors placeholder:text-dashboard-text-faint placeholder:font-normal focus:ring-4 focus:ring-dashboard-accent/15 focus:border-dashboard-accent resize-y"
            />
            <p className="text-[11.5px] font-medium text-dashboard-text-muted mt-2">
              Share anything that sets you apart as a translator. Certifications, awards, special skills, or relevant background information.
            </p>
          </div>

          {/* Completion Badge */}
          <div className="flex items-center gap-3 p-4 rounded-xl" style={{ background: 'var(--color-dashboard-accent-light)' }}>
            <Sparkles className="w-5 h-5 text-dashboard-accent-strong" strokeWidth={2.2} />
            <div>
              <p className="text-[13px] font-semibold" style={{ color: 'var(--color-dashboard-accent-strong)' }}>
                {completion.percentage === 100 ? '🎉 All sections complete!' : 'Almost there! This is the final section.'}
              </p>
              <p className="text-[12px] text-dashboard-text-muted mt-0.5">
                {completion.percentage === 100 
                  ? 'Your profile is ready for review.' 
                  : 'Complete this section to finish your profile.'}
              </p>
            </div>
          </div>
        </div>

        <ErrorBanner message={saveState === 'error' ? errorMessage : ''} />

        <FormFooter
          saveState={saveState}
          isDirty={isDirty}
          onSave={handleSave}
          onBack={() => navigate('/translator/profile/links')}
          onNext={() => navigate('/translator/submit-profile')}
          backLabel="Professional Links"
          nextLabel="Submit Profile"
        />
      </div>
    </div>
  );
}