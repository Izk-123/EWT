/**
 * Earthwide Translations Ltd — Personal Details
 * src/pages/TranslatorPortal/PersonalDetailsPage.jsx
 */
import { useEffect, useMemo, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { User, MapPin, Phone, Camera, FileText, Loader2, Mail, ShieldCheck, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTranslatorPortal } from '../../context/TranslatorPortalContext';
import { useUsers } from '../../context/UserContext';
import { TRANSLATOR_PROFILE_SECTIONS, getSectionCompletion } from '../../config/translatorProfileSections';
import { COUNTRY_LIST, COUNTRY_CALLING_CODES, COUNTRY_FLAGS } from '../../utils/countries';
import { FormHeader, ErrorBanner, FormFooter } from '../../components/translator_portal/ProfileFormUI';
import CountrySelectSheet from '../../components/translator_portal/CountrySelectSheet';

const SECTION = TRANSLATOR_PROFILE_SECTIONS.find((s) => s.id === 'personal');
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const BIO_MAX = 500;

/** Bold, high-contrast group label with a leading rule — used above each field cluster. */
function GroupLabel({ children }) {
  return (
    <div className="flex items-center gap-2.5 mb-4">
      <span className="text-[11.5px] font-extrabold text-dashboard-accent-strong tracking-widest uppercase">
        {children}
      </span>
      <span className="flex-1 h-px bg-dashboard-border-soft" />
    </div>
  );
}

/** Field label with an icon badge instead of a bare icon — reads with more weight. */
function FieldLabel({ icon: Icon, required, children }) {
  return (
    <label className="flex items-center gap-2 text-[13px] font-bold text-dashboard-text-primary mb-2">
      <span className="w-5 h-5 rounded-md bg-dashboard-accent-light flex items-center justify-center shrink-0">
        <Icon className="w-3 h-3 text-dashboard-accent-strong" strokeWidth={2.5} />
      </span>
      {children}
      {required && <span className="text-dashboard-danger">*</span>}
    </label>
  );
}

export default function PersonalDetailsPage() {
  const navigate = useNavigate();
  const { user, getFullName, getUserInitials, setUser } = useAuth();
  const { uploadProfilePicture } = useUsers();
  const { translatorProfile, updateTranslatorProfile, setTranslatorProfile, loading: contextLoading } = useTranslatorPortal();

  const fileInputRef = useRef(null);
  const isSavingRef = useRef(false);

  const [form, setForm] = useState({ country: '', phoneNumber: '', bio: '' });
  const [initial, setInitial] = useState({ country: '', phoneNumber: '', bio: '' });
  const [saveState, setSaveState] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [profilePicturePreview, setProfilePicturePreview] = useState(user?.profilePictureUrl || null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [isProfileLoaded, setIsProfileLoaded] = useState(false);
  const [countryPickerOpen, setCountryPickerOpen] = useState(false);

  const initialSyncDone = useRef(false);

  useEffect(() => {
    // Only sync data if translatorProfile exists
    if (translatorProfile && !initialSyncDone.current) {
      const next = {
        country: translatorProfile?.country || '',
        phoneNumber: translatorProfile?.phoneNumber || '',
        bio: user?.bio || '',
      };
      setForm(next);
      setInitial(next);
      setIsProfileLoaded(true);
      initialSyncDone.current = true;
    }
    // If no translatorProfile, just set loaded state to true so form shows
    // but with empty data - NO REDIRECT
    if (!translatorProfile && !contextLoading && !initialSyncDone.current) {
      setIsProfileLoaded(true);
      // Initialize with empty data or user bio
      const next = {
        country: '',
        phoneNumber: '',
        bio: user?.bio || '',
      };
      setForm(next);
      setInitial(next);
      initialSyncDone.current = true;
    }
  }, [translatorProfile, user?.bio, contextLoading]);

  const isDirty = form.country !== initial.country || form.phoneNumber !== initial.phoneNumber || form.bio !== initial.bio;
  const completion = useMemo(() => getSectionCompletion(SECTION, { ...translatorProfile, ...form }), [translatorProfile, form]);

  // Derived current calling code, sourced from the countries-list-backed map
  const activeDialCode = useMemo(() => COUNTRY_CALLING_CODES[form.country] || '', [form.country]);

  if (contextLoading && !isProfileLoaded) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-center items-center py-16">
          <Loader2 className="w-7 h-7 animate-spin text-dashboard-accent" strokeWidth={2.2} />
          <span className="ml-3 text-[13.5px] font-semibold text-dashboard-text-secondary">Loading profile…</span>
        </div>
      </div>
    );
  }

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (fieldErrors[field]) setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    if (saveState !== 'idle') setSaveState('idle');
  };

  const handleCountrySelect = (nextCountry) => {
    setForm((prev) => ({ ...prev, country: nextCountry }));
    if (fieldErrors.country) setFieldErrors((prev) => ({ ...prev, country: '' }));
    if (saveState !== 'idle') setSaveState('idle');
  };

  const handleAvatarPick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage('That photo is too large — please choose one under 5MB.');
      setSaveState('error');
      e.target.value = '';
      return;
    }

    setUploadingImage(true);
    const result = await uploadProfilePicture(user.id, file);
    setUploadingImage(false);

    if (result.success) {
      setUser(result.data);
      setProfilePicturePreview(result.data.profilePictureUrl);
    } else {
      setSaveState('error');
      setErrorMessage(result.error || 'Failed to upload profile picture.');
    }
    e.target.value = '';
  };

  const validate = () => {
    const errors = {};
    if (!form.country) errors.country = 'Country is required before your profile can enter review.';
    if (form.phoneNumber && !/^[+\d]?[\d\s()-]{6,}$/.test(form.phoneNumber.trim())) {
      errors.phoneNumber = 'Enter a valid phone number.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaveState('saving');
    setErrorMessage('');
    isSavingRef.current = true;

    try {
      const token = localStorage.getItem('accessToken');
      const saveOperations = [];

      if (form.bio !== initial.bio) {
        saveOperations.push(
          axios.put(
            `${API_URL}/users/${user.id}`,
            { bio: form.bio },
            { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
          )
        );
      }

      const payload = { country: form.country, phoneNumber: form.phoneNumber || null };
      let profileResult = null;

      if (translatorProfile) {
        profileResult = await updateTranslatorProfile(translatorProfile.id, payload);
      } else {
        // Handle case where profile doesn't exist yet - you might want to create it
        // This would require a createTranslatorProfile function
        throw new Error('No translator profile found. Please complete your profile setup first.');
      }

      if (form.bio !== initial.bio && saveOperations.length > 0) {
        const userResponse = await saveOperations[0];
        const userData = userResponse.data;
        setUser(userData);
      }

      if (profileResult && profileResult.success) {
        const savedProfile = profileResult.data;
        setTranslatorProfile(savedProfile);

        const updatedState = {
          country: savedProfile?.country || form.country,
          phoneNumber: savedProfile?.phoneNumber || form.phoneNumber,
          bio: form.bio,
        };
        setForm(updatedState);
        setInitial(updatedState);

        setSaveState('success');
        setTimeout(() => {
          setSaveState('idle');
          isSavingRef.current = false;
        }, 2500);
      } else {
        throw new Error(profileResult?.error || 'Failed to update profile details.');
      }
    } catch (error) {
      setSaveState('error');
      setErrorMessage(error.response?.data?.message || error.message || 'Something went wrong while saving.');
      isSavingRef.current = false;
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-6">
      <FormHeader section={SECTION} Icon={User} percentage={completion.percentage} />

      <div className="grid grid-cols-1 lg:grid-cols-[264px_1fr] gap-5 mt-6 items-start">

        {/* ═══════════ IDENTITY CARD ═══════════ */}
        <div className="dashboard-card overflow-hidden lg:sticky lg:top-6 shadow-sm">
          <div className="dashboard-hero h-20 relative rounded-none">
            <div
              className="absolute inset-0 opacity-50 pointer-events-none"
              style={{ background: 'radial-gradient(ellipse 70% 100% at 100% 0%, rgba(255,255,255,0.2), transparent 60%)' }}
            />
          </div>

          <div className="px-6 pb-6 -mt-11 flex flex-col items-center text-center">
            <div className="relative shrink-0 group">
              {profilePicturePreview ? (
                <img
                  src={profilePicturePreview}
                  alt=""
                  className="w-24 h-24 rounded-full object-cover ring-4 ring-white shadow-lg"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-dashboard-accent flex items-center justify-center text-white text-[26px] font-extrabold ring-4 ring-white shadow-lg">
                  {getUserInitials()}
                </div>
              )}

              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingImage}
                aria-label="Change profile photo"
                className="absolute inset-0 rounded-full flex items-center justify-center bg-slate-950/0 group-hover:bg-slate-950/50 transition-colors disabled:cursor-wait"
              >
                {uploadingImage ? (
                  <Loader2 className="w-5 h-5 text-white animate-spin" strokeWidth={2.2} />
                ) : (
                  <Camera className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" strokeWidth={2.2} />
                )}
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingImage}
                aria-label="Change profile photo"
                className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full flex items-center justify-center shadow-md bg-dashboard-accent text-white border-2 border-white hover:bg-dashboard-accent-hover transition-colors disabled:opacity-60"
              >
                {uploadingImage ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" strokeWidth={2.4} />}
              </button>

              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarPick} />
            </div>

            <p className="text-[16px] font-display font-extrabold text-dashboard-text-primary mt-4 truncate max-w-full tracking-tight">
              {getFullName()}
            </p>
            <p className="flex items-center gap-1.5 text-[12px] font-semibold text-dashboard-text-muted mt-1.5 truncate max-w-full">
              <Mail className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
              <span className="truncate">{user?.email}</span>
            </p>

            <div className="w-full h-px bg-dashboard-border-soft my-5" />

            <div className="w-full flex items-start gap-2.5 text-left bg-dashboard-accent-light rounded-lg p-3">
              <ShieldCheck className="w-4 h-4 text-dashboard-accent-strong shrink-0 mt-0.5" strokeWidth={2.2} />
              <p className="text-[11.5px] font-semibold text-dashboard-accent-strong leading-relaxed">
                {uploadingImage ? 'Uploading your new photo…' : 'A clear headshot builds client trust and improves approval odds.'}
              </p>
            </div>
          </div>
        </div>

        {/* ═══════════ FORM CARD ═══════════ */}
        <div className="dashboard-card p-5 sm:p-8 shadow-sm">
          <div className="space-y-8">

            {/* About you */}
            <div>
              <GroupLabel>About you</GroupLabel>
              <div className="flex items-center justify-between mb-2">
                <FieldLabel icon={FileText}>Bio</FieldLabel>
                <span className="font-mono text-[11px] font-bold text-dashboard-text-faint tabular-nums">
                  {form.bio.length}/{BIO_MAX}
                </span>
              </div>
              <textarea
                id="bio"
                value={form.bio}
                onChange={(e) => e.target.value.length <= BIO_MAX && handleChange('bio')(e)}
                rows={4}
                placeholder="Tell clients a bit about yourself, your experience, and what you specialize in…"
                className="w-full px-4 py-3.5 rounded-xl border-2 border-dashboard-border bg-dashboard-bg-sunken text-[14px] font-medium text-dashboard-text-primary outline-none transition-colors placeholder:text-dashboard-text-faint placeholder:font-normal focus:ring-4 focus:ring-dashboard-accent/15 focus:border-dashboard-accent resize-y"
              />
            </div>

            {/* Location & contact */}
            <div>
              <GroupLabel>Location &amp; contact</GroupLabel>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Country — custom picker trigger */}
                <div>
                  <FieldLabel icon={MapPin} required>Country</FieldLabel>
                  <button
                    type="button"
                    onClick={() => setCountryPickerOpen(true)}
                    aria-haspopup="dialog"
                    aria-expanded={countryPickerOpen}
                    className={`w-full h-12 flex items-center gap-2.5 pl-3.5 pr-3.5 rounded-xl border-2 bg-dashboard-bg-sunken text-[14px] text-left transition-colors focus:outline-none focus:ring-4 focus:ring-dashboard-accent/15 focus:border-dashboard-accent ${
                      fieldErrors.country ? 'border-dashboard-danger' : 'border-dashboard-border'
                    }`}
                  >
                    {form.country ? (
                      <>
                        <span className="text-[18px] leading-none shrink-0">{COUNTRY_FLAGS[form.country]}</span>
                        <span className="flex-1 min-w-0 truncate font-semibold text-dashboard-text-primary">
                          {form.country}
                        </span>
                      </>
                    ) : (
                      <span className="flex-1 font-medium text-dashboard-text-faint">Select your country</span>
                    )}
                    <ChevronDown className="w-4 h-4 text-dashboard-text-faint shrink-0" strokeWidth={2.2} />
                  </button>
                  {fieldErrors.country && (
                    <p className="text-[12px] font-semibold text-dashboard-danger mt-2">{fieldErrors.country}</p>
                  )}
                </div>

                {/* Phone number */}
                <div>
                  <FieldLabel icon={Phone}>Phone number</FieldLabel>
                  <div className="relative flex items-center w-full">
                    {/* Inline calling code — matches the phone input's text size/weight exactly */}
                    {activeDialCode && (
                      <span className="absolute left-4 text-[14px] font-semibold text-dashboard-text-secondary select-none pointer-events-none transition-all animate-fade-in">
                        {activeDialCode}
                      </span>
                    )}
                    <input
                      id="phoneNumber"
                      type="tel"
                      value={form.phoneNumber}
                      onChange={handleChange('phoneNumber')}
                      placeholder="991 234 567"
                      className={`w-full h-12 rounded-xl border-2 bg-dashboard-bg-sunken text-[14px] font-semibold text-dashboard-text-primary outline-none transition-colors placeholder:text-dashboard-text-faint placeholder:font-normal focus:ring-4 focus:ring-dashboard-accent/15 focus:border-dashboard-accent ${
                        fieldErrors.phoneNumber ? 'border-dashboard-danger' : 'border-dashboard-border'
                      }`}
                      style={{
                        paddingLeft: activeDialCode
                          ? `${20 + activeDialCode.length * 9.5}px`
                          : '16px',
                      }}
                    />
                  </div>
                  {fieldErrors.phoneNumber && (
                    <p className="text-[12px] font-semibold text-dashboard-danger mt-2">{fieldErrors.phoneNumber}</p>
                  )}
                </div>
              </div>
              {!fieldErrors.phoneNumber && (
                <p className="text-[12px] font-medium text-dashboard-text-muted mt-2.5">
                  {activeDialCode
                    ? `Enter the local portion of your number after the ${activeDialCode} prefix.`
                    : 'Select a country to assign your international country calling code automatically.'}
                </p>
              )}
            </div>
          </div>

          <ErrorBanner message={saveState === 'error' ? errorMessage : ''} />

          <FormFooter
            saveState={saveState}
            isDirty={isDirty}
            onSave={handleSave}
            onNext={() => navigate('/translator/profile/education')}
            nextLabel="Education & Expertise"
          />
        </div>
      </div>

      <CountrySelectSheet
        isOpen={countryPickerOpen}
        onClose={() => setCountryPickerOpen(false)}
        countries={COUNTRY_LIST}
        selectedName={form.country}
        onSelect={handleCountrySelect}
      />
    </div>
  );
}