/**
 * Earthwide Translations Ltd — Professional Links
 * src/pages/TranslatorPortal/ProfessionalLinksPage.jsx
 */
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link2 } from 'lucide-react';
import { useTranslatorPortal } from '../../context/TranslatorPortalContext';
import { TRANSLATOR_PROFILE_SECTIONS, getSectionCompletion } from '../../config/translatorProfileSections';
import { FormHeader, ErrorBanner, FormFooter } from '../../components/translator_portal/ProfileFormUI';

const SECTION = TRANSLATOR_PROFILE_SECTIONS.find((s) => s.id === 'links');

const LinkedInIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);

const ProZIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
    <text x="4" y="20" fontSize="14" fontWeight="bold" fill="currentColor">ProZ</text>
  </svg>
);

const TranslatorCafeIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 2v2h8V2H8zm0 18v2h8v-2H8zM4 6v2h16V6H4zm0 4v2h16v-2H4zm0 4v2h16v-2H4zm0 4v2h16v-2H4z"/>
    <text x="2" y="14" fontSize="10" fontWeight="bold" fill="currentColor">☕</text>
  </svg>
);

export default function ProfessionalLinksPage() {
  const navigate = useNavigate();
  const { translatorProfile, updateTranslatorProfile } = useTranslatorPortal();

  const [form, setForm] = useState({
    linkedinUrl: '',
    prozUrl: '',
    translatorCafeUrl: '',
  });
  const [initial, setInitial] = useState({
    linkedinUrl: '',
    prozUrl: '',
    translatorCafeUrl: '',
  });
  const [saveState, setSaveState] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    const next = {
      linkedinUrl: translatorProfile?.linkedinUrl || '',
      prozUrl: translatorProfile?.prozUrl || '',
      translatorCafeUrl: translatorProfile?.translatorCafeUrl || '',
    };
    setForm(next);
    setInitial(next);
  }, [translatorProfile]);

  const isDirty =
    form.linkedinUrl !== initial.linkedinUrl ||
    form.prozUrl !== initial.prozUrl ||
    form.translatorCafeUrl !== initial.translatorCafeUrl;

  const completion = useMemo(() => getSectionCompletion(SECTION, { ...translatorProfile, ...form }), [translatorProfile, form]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (fieldErrors[field]) setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    if (saveState !== 'idle') setSaveState('idle');
  };

  const validate = () => {
    const errors = {};
    const urlPattern = /^https?:\/\/.+\..+/;
    
    if (form.linkedinUrl && !urlPattern.test(form.linkedinUrl)) {
      errors.linkedinUrl = 'Please enter a valid LinkedIn URL (e.g., https://linkedin.com/in/username)';
    }
    if (form.prozUrl && !urlPattern.test(form.prozUrl)) {
      errors.prozUrl = 'Please enter a valid ProZ URL (e.g., https://proz.com/profile/username)';
    }
    if (form.translatorCafeUrl && !urlPattern.test(form.translatorCafeUrl)) {
      errors.translatorCafeUrl = 'Please enter a valid TranslatorsCafé URL (e.g., https://translatorscafe.com/username)';
    }
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaveState('saving');
    setErrorMessage('');

    const payload = {
      linkedinUrl: form.linkedinUrl || null,
      prozUrl: form.prozUrl || null,
      translatorCafeUrl: form.translatorCafeUrl || null,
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
      <FormHeader section={SECTION} Icon={Link2} percentage={completion.percentage} />

      <div className="dashboard-card p-5 sm:p-7 mt-6">
        <div className="space-y-5">
          {/* LinkedIn */}
          <div>
            <label htmlFor="linkedinUrl" className="flex items-center gap-1.5 text-[12.5px] font-bold text-dashboard-text-secondary mb-1.5">
              <LinkedInIcon className="w-3.5 h-3.5 text-dashboard-text-faint" />
              LinkedIn URL
              <span className="text-[11px] font-normal text-dashboard-text-faint">(Optional)</span>
            </label>
            <input
              id="linkedinUrl"
              type="text"
              value={form.linkedinUrl}
              onChange={handleChange('linkedinUrl')}
              placeholder="https://linkedin.com/in/yourprofile"
              className={`w-full h-12 px-3.5 rounded-xl border-2 bg-dashboard-bg-sunken text-[14px] font-medium text-dashboard-text-primary outline-none transition-colors placeholder:text-dashboard-text-faint placeholder:font-normal focus:ring-4 focus:ring-dashboard-accent/15 focus:border-dashboard-accent ${
                fieldErrors.linkedinUrl ? 'border-dashboard-danger' : 'border-dashboard-border'
              }`}
            />
            {fieldErrors.linkedinUrl && (
              <p className="text-[11.5px] text-dashboard-danger mt-1.5">{fieldErrors.linkedinUrl}</p>
            )}
            <p className="text-[11.5px] font-medium text-dashboard-text-muted mt-2">
              Add your LinkedIn profile to showcase your professional background.
            </p>
          </div>

          {/* ProZ */}
          <div>
            <label htmlFor="prozUrl" className="flex items-center gap-1.5 text-[12.5px] font-bold text-dashboard-text-secondary mb-1.5">
              <ProZIcon className="w-3.5 h-3.5 text-dashboard-text-faint" />
              ProZ URL
              <span className="text-[11px] font-normal text-dashboard-text-faint">(Optional)</span>
            </label>
            <input
              id="prozUrl"
              type="text"
              value={form.prozUrl}
              onChange={handleChange('prozUrl')}
              placeholder="https://proz.com/profile/yourprofile"
              className={`w-full h-12 px-3.5 rounded-xl border-2 bg-dashboard-bg-sunken text-[14px] font-medium text-dashboard-text-primary outline-none transition-colors placeholder:text-dashboard-text-faint placeholder:font-normal focus:ring-4 focus:ring-dashboard-accent/15 focus:border-dashboard-accent ${
                fieldErrors.prozUrl ? 'border-dashboard-danger' : 'border-dashboard-border'
              }`}
            />
            {fieldErrors.prozUrl && (
              <p className="text-[11.5px] text-dashboard-danger mt-1.5">{fieldErrors.prozUrl}</p>
            )}
            <p className="text-[11.5px] font-medium text-dashboard-text-muted mt-2">
              Link your ProZ profile to connect with the global translation community.
            </p>
          </div>

          {/* TranslatorsCafé */}
          <div>
            <label htmlFor="translatorCafeUrl" className="flex items-center gap-1.5 text-[12.5px] font-bold text-dashboard-text-secondary mb-1.5">
              <TranslatorCafeIcon className="w-3.5 h-3.5 text-dashboard-text-faint" />
              TranslatorsCafé URL
              <span className="text-[11px] font-normal text-dashboard-text-faint">(Optional)</span>
            </label>
            <input
              id="translatorCafeUrl"
              type="text"
              value={form.translatorCafeUrl}
              onChange={handleChange('translatorCafeUrl')}
              placeholder="https://translatorscafe.com/yourprofile"
              className={`w-full h-12 px-3.5 rounded-xl border-2 bg-dashboard-bg-sunken text-[14px] font-medium text-dashboard-text-primary outline-none transition-colors placeholder:text-dashboard-text-faint placeholder:font-normal focus:ring-4 focus:ring-dashboard-accent/15 focus:border-dashboard-accent ${
                fieldErrors.translatorCafeUrl ? 'border-dashboard-danger' : 'border-dashboard-border'
              }`}
            />
            {fieldErrors.translatorCafeUrl && (
              <p className="text-[11.5px] text-dashboard-danger mt-1.5">{fieldErrors.translatorCafeUrl}</p>
            )}
            <p className="text-[11.5px] font-medium text-dashboard-text-muted mt-2">
              Add your TranslatorsCafé profile to expand your professional network.
            </p>
          </div>
        </div>

        <ErrorBanner message={saveState === 'error' ? errorMessage : ''} />

        <FormFooter
          saveState={saveState}
          isDirty={isDirty}
          onSave={handleSave}
          onBack={() => navigate('/translator/profile/documents')}
          onNext={() => navigate('/translator/profile/additional')}
          backLabel="CV & Documents"
          nextLabel="Additional Info"
        />
      </div>
    </div>
  );
}