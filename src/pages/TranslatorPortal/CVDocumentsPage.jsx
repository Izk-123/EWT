/**
 * Earthwide Translations Ltd — CV & Documents
 * src/pages/TranslatorPortal/CVDocumentsPage.jsx
 */
import { useEffect, useMemo, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, FileUp, Loader2, Download, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTranslatorPortal } from '../../context/TranslatorPortalContext';
import { TRANSLATOR_PROFILE_SECTIONS, getSectionCompletion } from '../../config/translatorProfileSections';
import { FormHeader, ErrorBanner, FormFooter } from '../../components/translator_portal/ProfileFormUI';

const SECTION = TRANSLATOR_PROFILE_SECTIONS.find((s) => s.id === 'documents');

export default function CVDocumentsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    translatorProfile, 
    updateTranslatorProfile,
    uploadCV,
    uploadIDProof,
    downloadCV,
    downloadIDProof
  } = useTranslatorPortal();

  const [form, setForm] = useState({ cvResumeUrl: '', idProofUrl: '' });
  const [initial, setInitial] = useState({ cvResumeUrl: '', idProofUrl: '' });
  const [saveState, setSaveState] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [uploadingCV, setUploadingCV] = useState(false);
  const [uploadingIDProof, setUploadingIDProof] = useState(false);
  const [cvFileName, setCvFileName] = useState('');
  const [idProofFileName, setIdProofFileName] = useState('');

  const cvInputRef = useRef(null);
  const idProofInputRef = useRef(null);

  useEffect(() => {
    const next = {
      cvResumeUrl: translatorProfile?.cvResumeUrl || '',
      idProofUrl: translatorProfile?.idProofUrl || '',
    };
    setForm(next);
    setInitial(next);
    
    if (translatorProfile?.cvResumeUrl) {
      const parts = translatorProfile.cvResumeUrl.split('/');
      setCvFileName(parts[parts.length - 1] || 'CV.pdf');
    }
    if (translatorProfile?.idProofUrl) {
      const parts = translatorProfile.idProofUrl.split('/');
      setIdProofFileName(parts[parts.length - 1] || 'IDProof.pdf');
    }
  }, [translatorProfile]);

  const isDirty = form.cvResumeUrl !== initial.cvResumeUrl || form.idProofUrl !== initial.idProofUrl;
  const completion = useMemo(() => getSectionCompletion(SECTION, { ...translatorProfile, ...form }), [translatorProfile, form]);

  const handleCVUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('File too large. Maximum size is 5MB.');
      e.target.value = '';
      return;
    }

    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      alert('Only PDF, DOC, and DOCX files are allowed.');
      e.target.value = '';
      return;
    }

    setUploadingCV(true);
    setCvFileName(file.name);
    const result = await uploadCV(file);
    setUploadingCV(false);

    if (result.success) {
      setForm(prev => ({ ...prev, cvResumeUrl: result.data.cvResumeUrl }));
      setSaveState('success');
      setTimeout(() => setSaveState('idle'), 2500);
    } else {
      setErrorMessage(result.error || 'Failed to upload CV.');
      setSaveState('error');
    }
    e.target.value = '';
  };

  const handleIDProofUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('File too large. Maximum size is 5MB.');
      e.target.value = '';
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      alert('Only JPEG, PNG, and PDF files are allowed.');
      e.target.value = '';
      return;
    }

    setUploadingIDProof(true);
    setIdProofFileName(file.name);
    const result = await uploadIDProof(file);
    setUploadingIDProof(false);

    if (result.success) {
      setForm(prev => ({ ...prev, idProofUrl: result.data.idProofUrl }));
      setSaveState('success');
      setTimeout(() => setSaveState('idle'), 2500);
    } else {
      setErrorMessage(result.error || 'Failed to upload ID proof.');
      setSaveState('error');
    }
    e.target.value = '';
  };

  const handleDownloadCV = async () => {
    if (!translatorProfile?.cvResumeUrl) return;
    await downloadCV(user.id);
  };

  const handleDownloadIDProof = async () => {
    if (!translatorProfile?.idProofUrl) return;
    await downloadIDProof(user.id);
  };

  const handleRemoveCV = async () => {
    if (window.confirm('Are you sure you want to remove your CV?')) {
      setForm(prev => ({ ...prev, cvResumeUrl: '' }));
      setCvFileName('');
      setSaveState('success');
      setTimeout(() => setSaveState('idle'), 1500);
    }
  };

  const handleRemoveIDProof = async () => {
    if (window.confirm('Are you sure you want to remove your ID proof?')) {
      setForm(prev => ({ ...prev, idProofUrl: '' }));
      setIdProofFileName('');
      setSaveState('success');
      setTimeout(() => setSaveState('idle'), 1500);
    }
  };

  const handleSave = async () => {
    setSaveState('saving');
    setErrorMessage('');

    const payload = { 
      cvResumeUrl: form.cvResumeUrl || null,
      idProofUrl: form.idProofUrl || null,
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
      <FormHeader section={SECTION} Icon={FileText} percentage={completion.percentage} />

      <div className="dashboard-card p-5 sm:p-7 mt-6">
        <div className="space-y-5">
          {/* CV / Resume */}
          <div>
            <label className="flex items-center gap-1.5 text-[12.5px] font-bold text-dashboard-text-secondary mb-1.5">
              <FileText className="w-3.5 h-3.5 text-dashboard-text-faint" strokeWidth={2} />
              CV / Résumé
              <span className="text-[11px] font-normal text-dashboard-text-faint">(Optional)</span>
            </label>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <button
                  onClick={() => cvInputRef.current?.click()}
                  disabled={uploadingCV}
                  className="w-full h-12 px-4 rounded-xl border-2 border-dashed border-dashboard-border bg-dashboard-bg-sunken text-[14px] font-medium text-dashboard-text-muted hover:border-dashboard-accent hover:bg-dashboard-accent-light transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {uploadingCV ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <FileUp className="w-4 h-4" strokeWidth={2} />
                  )}
                  {cvFileName ? cvFileName : 'Choose file...'}
                </button>
                <input
                  ref={cvInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={handleCVUpload}
                />
              </div>
              {translatorProfile?.cvResumeUrl && (
                <button
                  onClick={handleDownloadCV}
                  className="w-12 h-12 rounded-xl flex items-center justify-center border-2 border-dashboard-border text-dashboard-text-muted hover:text-dashboard-accent hover:border-dashboard-accent transition-colors"
                  title="Download CV"
                >
                  <Download className="w-4 h-4" strokeWidth={2} />
                </button>
              )}
              {translatorProfile?.cvResumeUrl && (
                <button
                  onClick={handleRemoveCV}
                  className="w-12 h-12 rounded-xl flex items-center justify-center border-2 border-dashboard-border text-dashboard-text-muted hover:text-dashboard-danger hover:border-dashboard-danger transition-colors"
                  title="Remove CV"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={2} />
                </button>
              )}
            </div>
            <p className="text-[11.5px] font-medium text-dashboard-text-muted mt-2">
              Accepted formats: PDF, DOC, DOCX (Max 5MB)
            </p>
          </div>

          {/* ID Proof */}
          <div>
            <label className="flex items-center gap-1.5 text-[12.5px] font-bold text-dashboard-text-secondary mb-1.5">
              <FileText className="w-3.5 h-3.5 text-dashboard-text-faint" strokeWidth={2} />
              ID Proof
              <span className="text-[11px] font-normal text-dashboard-text-faint">(Optional)</span>
            </label>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <button
                  onClick={() => idProofInputRef.current?.click()}
                  disabled={uploadingIDProof}
                  className="w-full h-12 px-4 rounded-xl border-2 border-dashed border-dashboard-border bg-dashboard-bg-sunken text-[14px] font-medium text-dashboard-text-muted hover:border-dashboard-accent hover:bg-dashboard-accent-light transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {uploadingIDProof ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <FileUp className="w-4 h-4" strokeWidth={2} />
                  )}
                  {idProofFileName ? idProofFileName : 'Choose file...'}
                </button>
                <input
                  ref={idProofInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  className="hidden"
                  onChange={handleIDProofUpload}
                />
              </div>
              {translatorProfile?.idProofUrl && (
                <button
                  onClick={handleDownloadIDProof}
                  className="w-12 h-12 rounded-xl flex items-center justify-center border-2 border-dashboard-border text-dashboard-text-muted hover:text-dashboard-accent hover:border-dashboard-accent transition-colors"
                  title="Download ID Proof"
                >
                  <Download className="w-4 h-4" strokeWidth={2} />
                </button>
              )}
              {translatorProfile?.idProofUrl && (
                <button
                  onClick={handleRemoveIDProof}
                  className="w-12 h-12 rounded-xl flex items-center justify-center border-2 border-dashboard-border text-dashboard-text-muted hover:text-dashboard-danger hover:border-dashboard-danger transition-colors"
                  title="Remove ID Proof"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={2} />
                </button>
              )}
            </div>
            <p className="text-[11.5px] font-medium text-dashboard-text-muted mt-2">
              Accepted formats: JPEG, PNG, PDF (Max 5MB)
            </p>
          </div>
        </div>

        <ErrorBanner message={saveState === 'error' ? errorMessage : ''} />

        <FormFooter
          saveState={saveState}
          isDirty={isDirty}
          onSave={handleSave}
          onBack={() => navigate('/translator/profile/experience')}
          onNext={() => navigate('/translator/profile/links')}
          backLabel="Experience"
          nextLabel="Professional Links"
        />
      </div>
    </div>
  );
}