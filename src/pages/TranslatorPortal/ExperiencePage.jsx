/**
 * Earthwide Translations Ltd — Experience
 * src/pages/TranslatorPortal/ExperiencePage.jsx
 */
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Building2 } from 'lucide-react';
import { useTranslatorPortal } from '../../context/TranslatorPortalContext';
import { TRANSLATOR_PROFILE_SECTIONS, getSectionCompletion } from '../../config/translatorProfileSections';
import { FormHeader, ErrorBanner, FormFooter } from '../../components/translator_portal/ProfileFormUI';

const SECTION = TRANSLATOR_PROFILE_SECTIONS.find((s) => s.id === 'experience');

export default function ExperiencePage() {
  const navigate = useNavigate();
  const { translatorProfile, updateTranslatorProfile } = useTranslatorPortal();

  const [form, setForm] = useState({
    personalExperience: '',
    translationAgencies: '',
  });
  const [initial, setInitial] = useState({
    personalExperience: '',
    translationAgencies: '',
  });
  const [saveState, setSaveState] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    const next = {
      personalExperience: translatorProfile?.personalExperience || '',
      translationAgencies: translatorProfile?.translationAgencies?.join(', ') || '',
    };
    setForm(next);
    setInitial(next);
  }, [translatorProfile]);

  const isDirty =
    form.personalExperience !== initial.personalExperience ||
    form.translationAgencies !== initial.translationAgencies;

  const completion = useMemo(() => getSectionCompletion(SECTION, { ...translatorProfile, ...form }), [translatorProfile, form]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (fieldErrors[field]) setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    if (saveState !== 'idle') setSaveState('idle');
  };

  const validate = () => {
    const errors = {};
    if (!form.personalExperience || !form.personalExperience.trim()) {
      errors.personalExperience = 'Please describe your personal experience.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaveState('saving');
    setErrorMessage('');

    const agenciesArray = form.translationAgencies
      ? form.translationAgencies.split(',').map(s => s.trim()).filter(Boolean)
      : [];

    const payload = {
      personalExperience: form.personalExperience,
      translationAgencies: agenciesArray,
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
      <FormHeader section={SECTION} Icon={Briefcase} percentage={completion.percentage} />

      <div className="dashboard-card p-5 sm:p-7 mt-6">
        <div className="space-y-5">
          {/* Personal Experience */}
          <div>
            <label htmlFor="personalExperience" className="flex items-center gap-1.5 text-[12.5px] font-bold text-dashboard-text-secondary mb-1.5">
              <Briefcase className="w-3.5 h-3.5 text-dashboard-text-faint" strokeWidth={2} />
              Personal Experience
              <span className="text-dashboard-danger">*</span>
            </label>
            <textarea
              id="personalExperience"
              value={form.personalExperience}
              onChange={handleChange('personalExperience')}
              rows="4"
              placeholder="Describe your translation experience, years of work, specializations, notable projects, and any relevant background..."
              className={`w-full px-4 py-3.5 rounded-xl border-2 bg-dashboard-bg-sunken text-[14px] font-medium text-dashboard-text-primary outline-none transition-colors placeholder:text-dashboard-text-faint placeholder:font-normal focus:ring-4 focus:ring-dashboard-accent/15 focus:border-dashboard-accent resize-y ${
                fieldErrors.personalExperience ? 'border-dashboard-danger' : 'border-dashboard-border'
              }`}
            />
            {fieldErrors.personalExperience && (
              <p className="text-[11.5px] text-dashboard-danger mt-1.5">{fieldErrors.personalExperience}</p>
            )}
            <p className="text-[11.5px] font-medium text-dashboard-text-muted mt-2">
              Share your journey as a translator — the more detail you provide, the stronger your application.
            </p>
          </div>

          {/* Translation Agencies */}
          <div>
            <label htmlFor="translationAgencies" className="flex items-center gap-1.5 text-[12.5px] font-bold text-dashboard-text-secondary mb-1.5">
              <Building2 className="w-3.5 h-3.5 text-dashboard-text-faint" strokeWidth={2} />
              Translation Agencies
              <span className="text-[11px] font-normal text-dashboard-text-faint">(Optional)</span>
            </label>
            <input
              id="translationAgencies"
              type="text"
              value={form.translationAgencies}
              onChange={handleChange('translationAgencies')}
              placeholder="e.g., SDL, TransPerfect, Gengo (comma separated)"
              className="w-full h-12 px-3.5 rounded-xl border-2 border-dashboard-border bg-dashboard-bg-sunken text-[14px] font-medium text-dashboard-text-primary outline-none transition-colors placeholder:text-dashboard-text-faint placeholder:font-normal focus:ring-4 focus:ring-dashboard-accent/15 focus:border-dashboard-accent"
            />
            <p className="text-[11.5px] font-medium text-dashboard-text-muted mt-2">
              List any translation agencies you've worked with. Separate multiple agencies with commas.
            </p>
          </div>
        </div>

        <ErrorBanner message={saveState === 'error' ? errorMessage : ''} />

        <FormFooter
          saveState={saveState}
          isDirty={isDirty}
          onSave={handleSave}
          onBack={() => navigate('/translator/profile/languages')}
          onNext={() => navigate('/translator/profile/documents')}
          backLabel="Languages & Rates"
          nextLabel="CV & Documents"
        />
      </div>
    </div>
  );
}