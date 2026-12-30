/**
 * Earthwide Translations Ltd — Languages & Rates
 * src/pages/TranslatorPortal/LanguagesRatesPage.jsx
 */
import { useEffect, useMemo, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Languages, Clock, DollarSign, Plus, ChevronDown, Check, Globe, Trash2 } from 'lucide-react';
import { useTranslatorPortal } from '../../context/TranslatorPortalContext';
import { TRANSLATOR_PROFILE_SECTIONS, getSectionCompletion } from '../../config/translatorProfileSections';
import { FormHeader, ErrorBanner, FormFooter } from '../../components/translator_portal/ProfileFormUI';

const SECTION = TRANSLATOR_PROFILE_SECTIONS.find((s) => s.id === 'languages');

// Comprehensive list of languages
const LANGUAGES = [
  'Afrikaans', 'Albanian', 'Amharic', 'Arabic', 'Armenian', 'Azerbaijani',
  'Basque', 'Belarusian', 'Bengali', 'Bosnian', 'Bulgarian', 'Burmese',
  'Catalan', 'Cebuano', 'Chichewa', 'Chinese (Cantonese)', 'Chinese (Mandarin)',
  'Corsican', 'Croatian', 'Czech', 'Danish', 'Dutch', 'English',
  'Esperanto', 'Estonian', 'Finnish', 'French', 'Frisian', 'Galician',
  'Georgian', 'German', 'Greek', 'Gujarati', 'Haitian Creole', 'Hausa',
  'Hawaiian', 'Hebrew', 'Hindi', 'Hmong', 'Hungarian', 'Icelandic',
  'Igbo', 'Indonesian', 'Irish', 'Italian', 'Japanese', 'Javanese',
  'Kannada', 'Kazakh', 'Khmer', 'Korean', 'Kurdish', 'Kyrgyz',
  'Lao', 'Latin', 'Latvian', 'Lithuanian', 'Luxembourgish', 'Macedonian',
  'Malagasy', 'Malay', 'Malayalam', 'Maltese', 'Maori', 'Marathi',
  'Mongolian', 'Nepali', 'Norwegian', 'Odia', 'Pashto', 'Persian',
  'Polish', 'Portuguese', 'Punjabi', 'Romanian', 'Russian', 'Samoan',
  'Scots Gaelic', 'Serbian', 'Sesotho', 'Shona', 'Sindhi', 'Sinhala',
  'Slovak', 'Slovenian', 'Somali', 'Spanish', 'Sundanese', 'Swahili',
  'Swedish', 'Tagalog', 'Tajik', 'Tamil', 'Tatar', 'Telugu',
  'Thai', 'Turkish', 'Turkmen', 'Ukrainian', 'Urdu', 'Uyghur',
  'Uzbek', 'Vietnamese', 'Welsh', 'Xhosa', 'Yiddish', 'Yoruba',
  'Zulu'
];

// Currency options
const CURRENCIES = [
  { value: 'USD', label: 'USD - US Dollar', symbol: '$' },
  { value: 'EUR', label: 'EUR - Euro', symbol: '€' },
  { value: 'GBP', label: 'GBP - British Pound', symbol: '£' },
  { value: 'MWK', label: 'MWK - Malawian Kwacha', symbol: 'MK' },
  { value: 'ZAR', label: 'ZAR - South African Rand', symbol: 'R' },
  { value: 'KES', label: 'KES - Kenyan Shilling', symbol: 'KSh' },
  { value: 'NGN', label: 'NGN - Nigerian Naira', symbol: '₦' },
  { value: 'GHS', label: 'GHS - Ghanaian Cedi', symbol: '₵' },
  { value: 'ZMW', label: 'ZMW - Zambian Kwacha', symbol: 'ZK' },
  { value: 'BWP', label: 'BWP - Botswana Pula', symbol: 'P' },
  { value: 'TZS', label: 'TZS - Tanzanian Shilling', symbol: 'TSh' },
  { value: 'UGX', label: 'UGX - Ugandan Shilling', symbol: 'USh' },
  { value: 'RWF', label: 'RWF - Rwandan Franc', symbol: 'FRw' },
  { value: 'AUD', label: 'AUD - Australian Dollar', symbol: 'A$' },
  { value: 'CAD', label: 'CAD - Canadian Dollar', symbol: 'C$' },
  { value: 'CHF', label: 'CHF - Swiss Franc', symbol: 'Fr' },
  { value: 'CNY', label: 'CNY - Chinese Yuan', symbol: '¥' },
  { value: 'JPY', label: 'JPY - Japanese Yen', symbol: '¥' },
  { value: 'INR', label: 'INR - Indian Rupee', symbol: '₹' },
  { value: 'BRL', label: 'BRL - Brazilian Real', symbol: 'R$' },
  { value: 'MXN', label: 'MXN - Mexican Peso', symbol: '$' },
  { value: 'SGD', label: 'SGD - Singapore Dollar', symbol: 'S$' },
  { value: 'NZD', label: 'NZD - New Zealand Dollar', symbol: 'NZ$' },
  { value: 'SEK', label: 'SEK - Swedish Krona', symbol: 'kr' },
  { value: 'NOK', label: 'NOK - Norwegian Krone', symbol: 'kr' },
  { value: 'DKK', label: 'DKK - Danish Krone', symbol: 'kr' },
  { value: 'PLN', label: 'PLN - Polish Zloty', symbol: 'zł' },
  { value: 'THB', label: 'THB - Thai Baht', symbol: '฿' },
  { value: 'IDR', label: 'IDR - Indonesian Rupiah', symbol: 'Rp' },
  { value: 'MYR', label: 'MYR - Malaysian Ringgit', symbol: 'RM' },
  { value: 'PHP', label: 'PHP - Philippine Peso', symbol: '₱' },
  { value: 'VND', label: 'VND - Vietnamese Dong', symbol: '₫' },
  { value: 'EGP', label: 'EGP - Egyptian Pound', symbol: 'E£' },
];

const weekendOptions = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
  { value: 'sometimes', label: 'Sometimes' },
];

// Language pair component
function LanguagePairRow({ pair, index, onUpdate, onRemove, onSetPrimary, errors, isPrimary }) {
  const [fromLanguage, setFromLanguage] = useState(pair.sourceLanguage || '');
  const [toLanguage, setToLanguage] = useState(pair.targetLanguage || '');
  const [hourlyRate, setHourlyRate] = useState(pair.hourlyRate || '');
  const [currency, setCurrency] = useState(pair.currency || 'USD');
  const [isOpenFrom, setIsOpenFrom] = useState(false);
  const [isOpenTo, setIsOpenTo] = useState(false);
  const [searchFrom, setSearchFrom] = useState('');
  const [searchTo, setSearchTo] = useState('');
  const containerFromRef = useRef(null);
  const containerToRef = useRef(null);

  const filteredFrom = LANGUAGES.filter(opt =>
    opt.toLowerCase().includes(searchFrom.toLowerCase())
  );
  const filteredTo = LANGUAGES.filter(opt =>
    opt.toLowerCase().includes(searchTo.toLowerCase())
  );

  const handleFromSelect = (lang) => {
    setFromLanguage(lang);
    onUpdate(index, { ...pair, sourceLanguage: lang });
    setIsOpenFrom(false);
    setSearchFrom('');
  };

  const handleToSelect = (lang) => {
    setToLanguage(lang);
    onUpdate(index, { ...pair, targetLanguage: lang });
    setIsOpenTo(false);
    setSearchTo('');
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerFromRef.current && !containerFromRef.current.contains(event.target)) {
        setIsOpenFrom(false);
      }
      if (containerToRef.current && !containerToRef.current.contains(event.target)) {
        setIsOpenTo(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative border border-dashboard-border rounded-xl p-4 space-y-3">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSetPrimary(index)}
            className={`text-xs font-bold px-2 py-0.5 rounded-full transition-colors ${
              isPrimary
                ? 'bg-teal-500 text-white'
                : 'bg-dashboard-bg-hover text-dashboard-text-muted hover:bg-dashboard-border'
            }`}
          >
            {isPrimary ? '⭐ Primary' : 'Set Primary'}
          </button>
          <span className="text-xs text-dashboard-text-muted">Pair #{index + 1}</span>
        </div>
        {index > 0 && (
          <button
            type="button"
            onClick={() => onRemove(index)}
            className="p-1.5 text-dashboard-text-muted hover:text-dashboard-danger hover:bg-dashboard-danger/10 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* From Language */}
        <div className="relative" ref={containerFromRef}>
          <label className="text-xs font-bold text-dashboard-text-secondary mb-1 block">
            Source Language
          </label>
          <div
            className={`w-full h-12 flex items-center gap-2.5 pl-3.5 pr-3.5 rounded-xl border-2 bg-dashboard-bg-sunken text-[14px] text-left transition-colors cursor-pointer focus-within:ring-2 focus-within:ring-dashboard-accent/20 focus-within:border-dashboard-accent ${
              errors?.[`from_${index}`] ? 'border-dashboard-danger' : 'border-dashboard-border'
            }`}
            onClick={() => setIsOpenFrom(!isOpenFrom)}
          >
            {fromLanguage ? (
              <span className="flex-1 min-w-0 truncate font-semibold text-dashboard-text-primary">
                {fromLanguage}
              </span>
            ) : (
              <span className="flex-1 font-medium text-dashboard-text-faint">Select language</span>
            )}
            <ChevronDown className={`w-4 h-4 text-dashboard-text-faint shrink-0 transition-transform ${isOpenFrom ? 'rotate-180' : ''}`} strokeWidth={2.2} />
          </div>

          {isOpenFrom && (
            <div className="absolute z-[100] w-full mt-1 max-h-48 overflow-y-auto rounded-xl border border-dashboard-border bg-white shadow-lg">
              <div className="sticky top-0 p-2 bg-white border-b border-dashboard-border-soft">
                <input
                  type="text"
                  value={searchFrom}
                  onChange={(e) => setSearchFrom(e.target.value)}
                  placeholder="Search languages..."
                  className="w-full h-9 px-3 rounded-lg border border-dashboard-border bg-dashboard-bg-sunken text-sm text-dashboard-text-primary outline-none focus:ring-2 focus:ring-dashboard-accent/20 focus:border-dashboard-accent placeholder:text-dashboard-text-faint"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
              <div className="p-1.5">
                {filteredFrom.length === 0 ? (
                  <div className="p-3 text-sm text-dashboard-text-muted text-center">No matching languages</div>
                ) : (
                  filteredFrom.map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => handleFromSelect(lang)}
                      className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-left transition-colors ${
                        fromLanguage === lang
                          ? 'bg-teal-50 text-teal-700'
                          : 'hover:bg-dashboard-bg-hover text-dashboard-text-primary'
                      }`}
                    >
                      <span className="flex-1">{lang}</span>
                      {fromLanguage === lang && <Check className="w-4 h-4 text-teal-500" strokeWidth={3} />}
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
          {errors?.[`from_${index}`] && (
            <p className="text-[11.5px] text-dashboard-danger mt-1">{errors[`from_${index}`]}</p>
          )}
        </div>

        {/* To Language */}
        <div className="relative" ref={containerToRef}>
          <label className="text-xs font-bold text-dashboard-text-secondary mb-1 block">
            Target Language
          </label>
          <div
            className={`w-full h-12 flex items-center gap-2.5 pl-3.5 pr-3.5 rounded-xl border-2 bg-dashboard-bg-sunken text-[14px] text-left transition-colors cursor-pointer focus-within:ring-2 focus-within:ring-dashboard-accent/20 focus-within:border-dashboard-accent ${
              errors?.[`to_${index}`] ? 'border-dashboard-danger' : 'border-dashboard-border'
            }`}
            onClick={() => setIsOpenTo(!isOpenTo)}
          >
            {toLanguage ? (
              <span className="flex-1 min-w-0 truncate font-semibold text-dashboard-text-primary">
                {toLanguage}
              </span>
            ) : (
              <span className="flex-1 font-medium text-dashboard-text-faint">Select language</span>
            )}
            <ChevronDown className={`w-4 h-4 text-dashboard-text-faint shrink-0 transition-transform ${isOpenTo ? 'rotate-180' : ''}`} strokeWidth={2.2} />
          </div>

          {isOpenTo && (
            <div className="absolute z-[100] w-full mt-1 max-h-48 overflow-y-auto rounded-xl border border-dashboard-border bg-white shadow-lg">
              <div className="sticky top-0 p-2 bg-white border-b border-dashboard-border-soft">
                <input
                  type="text"
                  value={searchTo}
                  onChange={(e) => setSearchTo(e.target.value)}
                  placeholder="Search languages..."
                  className="w-full h-9 px-3 rounded-lg border border-dashboard-border bg-dashboard-bg-sunken text-sm text-dashboard-text-primary outline-none focus:ring-2 focus:ring-dashboard-accent/20 focus:border-dashboard-accent placeholder:text-dashboard-text-faint"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
              <div className="p-1.5">
                {filteredTo.length === 0 ? (
                  <div className="p-3 text-sm text-dashboard-text-muted text-center">No matching languages</div>
                ) : (
                  filteredTo.map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => handleToSelect(lang)}
                      className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-left transition-colors ${
                        toLanguage === lang
                          ? 'bg-teal-50 text-teal-700'
                          : 'hover:bg-dashboard-bg-hover text-dashboard-text-primary'
                      }`}
                    >
                      <span className="flex-1">{lang}</span>
                      {toLanguage === lang && <Check className="w-4 h-4 text-teal-500" strokeWidth={3} />}
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
          {errors?.[`to_${index}`] && (
            <p className="text-[11.5px] text-dashboard-danger mt-1">{errors[`to_${index}`]}</p>
          )}
        </div>
      </div>

      {/* Rate & Currency */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-bold text-dashboard-text-secondary mb-1 block">
            Hourly Rate
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={hourlyRate}
            onChange={(e) => {
              const val = e.target.value;
              setHourlyRate(val);
              onUpdate(index, { ...pair, hourlyRate: val ? parseFloat(val) : undefined });
            }}
            placeholder="e.g., 25.00"
            className={`w-full h-12 px-3.5 rounded-xl border-2 bg-dashboard-bg-sunken text-[14px] text-dashboard-text-primary outline-none transition-colors placeholder:text-dashboard-text-faint focus:ring-2 focus:ring-dashboard-accent/20 focus:border-dashboard-accent ${
              errors?.[`rate_${index}`] ? 'border-dashboard-danger' : 'border-dashboard-border'
            }`}
          />
          {errors?.[`rate_${index}`] && (
            <p className="text-[11.5px] text-dashboard-danger mt-1">{errors[`rate_${index}`]}</p>
          )}
        </div>
        <div>
          <label className="text-xs font-bold text-dashboard-text-secondary mb-1 block">
            Currency
          </label>
          <select
            value={currency}
            onChange={(e) => {
              const val = e.target.value;
              setCurrency(val);
              onUpdate(index, { ...pair, currency: val });
            }}
            className="w-full h-12 px-3.5 rounded-xl border-2 bg-dashboard-bg-sunken text-[14px] text-dashboard-text-primary outline-none transition-colors focus:ring-2 focus:ring-dashboard-accent/20 focus:border-dashboard-accent border-dashboard-border"
          >
            {CURRENCIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

export default function LanguagesRatesPage() {
  const navigate = useNavigate();
  const { translatorProfile, updateTranslatorProfile } = useTranslatorPortal();

  const [languagePairs, setLanguagePairs] = useState([]);
  const [initialPairs, setInitialPairs] = useState([]);
  const [workingDuringWeekends, setWorkingDuringWeekends] = useState('sometimes');
  const [isRepOfMultilingualLSP, setIsRepOfMultilingualLSP] = useState(false);
  const [saveState, setSaveState] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (translatorProfile?.languagePairs && translatorProfile.languagePairs.length > 0) {
      const pairs = translatorProfile.languagePairs.map((p) => ({
        sourceLanguage: p.sourceLanguage || '',
        targetLanguage: p.targetLanguage || '',
        hourlyRate: p.hourlyRate || '',
        currency: p.currency || 'USD',
        isPrimary: p.isPrimary || false,
      }));
      setLanguagePairs(pairs);
      setInitialPairs(JSON.parse(JSON.stringify(pairs)));
    } else if (translatorProfile?.languageTranslationPair) {
      // Fallback for old data
      const pair = translatorProfile.languageTranslationPair;
      if (pair.includes(' to ')) {
        const parts = pair.split(' to ');
        const pairs = [{
          sourceLanguage: parts[0] || '',
          targetLanguage: parts[1] || '',
          hourlyRate: translatorProfile.hourlyRate || '',
          currency: translatorProfile.currency || 'USD',
          isPrimary: true,
        }];
        setLanguagePairs(pairs);
        setInitialPairs(JSON.parse(JSON.stringify(pairs)));
      }
    } else {
      // Default: start with one empty pair
      const defaultPair = [{
        sourceLanguage: '',
        targetLanguage: '',
        hourlyRate: '',
        currency: 'USD',
        isPrimary: true,
      }];
      setLanguagePairs(defaultPair);
      setInitialPairs(JSON.parse(JSON.stringify(defaultPair)));
    }

    setWorkingDuringWeekends(translatorProfile?.workingDuringWeekends || 'sometimes');
    setIsRepOfMultilingualLSP(translatorProfile?.isRepOfMultilingualLSP || false);
  }, [translatorProfile]);

  const isDirty =
    JSON.stringify(languagePairs) !== JSON.stringify(initialPairs) ||
    workingDuringWeekends !== (translatorProfile?.workingDuringWeekends || 'sometimes') ||
    isRepOfMultilingualLSP !== (translatorProfile?.isRepOfMultilingualLSP || false);

  const completion = useMemo(() => {
    const hasValidPair = languagePairs.some(
      (p) => p.sourceLanguage && p.targetLanguage
    );
    return getSectionCompletion(SECTION, {
      ...translatorProfile,
      languageTranslationPair: hasValidPair ? 'has_pairs' : '',
    });
  }, [translatorProfile, languagePairs]);

  const addLanguagePair = () => {
    setLanguagePairs([
      ...languagePairs,
      {
        sourceLanguage: '',
        targetLanguage: '',
        hourlyRate: '',
        currency: 'USD',
        isPrimary: false,
      },
    ]);
  };

  const removeLanguagePair = (index) => {
    const newPairs = languagePairs.filter((_, i) => i !== index);
    // If removing the primary, set the first one as primary
    if (newPairs.length > 0 && !newPairs.some((p) => p.isPrimary)) {
      newPairs[0].isPrimary = true;
    }
    setLanguagePairs(newPairs);
  };

  const updateLanguagePair = (index, updatedPair) => {
    const newPairs = [...languagePairs];
    newPairs[index] = updatedPair;
    setLanguagePairs(newPairs);
    // Clear errors for this pair
    if (fieldErrors[`from_${index}`]) {
      setFieldErrors((prev) => ({ ...prev, [`from_${index}`]: '' }));
    }
    if (fieldErrors[`to_${index}`]) {
      setFieldErrors((prev) => ({ ...prev, [`to_${index}`]: '' }));
    }
    if (fieldErrors[`rate_${index}`]) {
      setFieldErrors((prev) => ({ ...prev, [`rate_${index}`]: '' }));
    }
    if (saveState !== 'idle') setSaveState('idle');
  };

  const setPrimaryPair = (index) => {
    const newPairs = languagePairs.map((p, i) => ({
      ...p,
      isPrimary: i === index,
    }));
    setLanguagePairs(newPairs);
  };

  const validate = () => {
    const errors = {};

    languagePairs.forEach((pair, index) => {
      if (!pair.sourceLanguage) {
        errors[`from_${index}`] = 'Source language is required';
      }
      if (!pair.targetLanguage) {
        errors[`to_${index}`] = 'Target language is required';
      }
      if (pair.sourceLanguage && pair.targetLanguage && pair.sourceLanguage === pair.targetLanguage) {
        errors[`to_${index}`] = 'Source and target languages must be different';
      }
      if (!pair.hourlyRate || parseFloat(pair.hourlyRate) <= 0) {
        errors[`rate_${index}`] = 'Please enter a valid rate (greater than 0)';
      }
    });

    if (languagePairs.length === 0) {
      errors.general = 'At least one language pair is required';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaveState('saving');
    setErrorMessage('');

    // Build language pairs array
    const pairsToSave = languagePairs.map((p) => ({
      sourceLanguage: p.sourceLanguage,
      targetLanguage: p.targetLanguage,
      hourlyRate: parseFloat(p.hourlyRate),
      currency: p.currency || 'USD',
      isPrimary: p.isPrimary || false,
    }));

    // Also build the primary language pair string for backward compatibility
    const primaryPair = pairsToSave.find((p) => p.isPrimary) || pairsToSave[0];
    const languageTranslationPair = primaryPair
      ? `${primaryPair.sourceLanguage} to ${primaryPair.targetLanguage}`
      : '';

    const payload = {
      languagePairs: pairsToSave,
      languageTranslationPair: languageTranslationPair,
      hourlyRate: primaryPair?.hourlyRate || null,
      currency: primaryPair?.currency || 'USD',
      workingDuringWeekends: workingDuringWeekends,
      isRepOfMultilingualLSP: isRepOfMultilingualLSP,
    };

    console.log('📤 Updating languages & rates:', payload);

    if (!translatorProfile) {
      setSaveState('idle');
      navigate('/translator/complete-profile');
      return;
    }

    const result = await updateTranslatorProfile(translatorProfile.id, payload);

    if (result.success) {
      setInitialPairs(JSON.parse(JSON.stringify(languagePairs)));
      setSaveState('success');
      setTimeout(() => setSaveState('idle'), 2500);
    } else {
      setSaveState('error');
      setErrorMessage(result.error || 'Something went wrong while saving. Please try again.');
    }
  };

  return (
    <div className="max-w-2xl">
      <FormHeader section={SECTION} Icon={Languages} percentage={completion.percentage} />

      <div className="dashboard-card p-5 sm:p-7 mt-6">
        <div className="space-y-5">
          {/* Language Pairs */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="flex items-center gap-1.5 text-[12.5px] font-bold text-dashboard-text-secondary">
                <Globe className="w-3.5 h-3.5 text-dashboard-text-faint" strokeWidth={2} />
                Language Pairs
                <span className="text-dashboard-danger">*</span>
              </label>
              <button
                type="button"
                onClick={addLanguagePair}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-teal-600 hover:bg-teal-50 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                Add Pair
              </button>
            </div>

            <div className="space-y-3">
              {languagePairs.map((pair, index) => (
                <LanguagePairRow
                  key={index}
                  pair={pair}
                  index={index}
                  onUpdate={updateLanguagePair}
                  onRemove={removeLanguagePair}
                  onSetPrimary={setPrimaryPair}
                  errors={fieldErrors}
                  isPrimary={pair.isPrimary}
                />
              ))}
            </div>

            {fieldErrors.general && (
              <p className="text-[11.5px] text-dashboard-danger mt-2">{fieldErrors.general}</p>
            )}

            <p className="text-[11.5px] text-dashboard-text-faint mt-2">
              Add all the language pairs you work with. The primary pair will be shown on your public profile.
            </p>
          </div>

          {/* Working During Weekends */}
          <div>
            <label htmlFor="workingDuringWeekends" className="flex items-center gap-1.5 text-[12.5px] font-bold text-dashboard-text-secondary mb-1.5">
              <Clock className="w-3.5 h-3.5 text-dashboard-text-faint" strokeWidth={2} />
              Working During Weekends
              <span className="text-dashboard-danger">*</span>
            </label>
            <select
              id="workingDuringWeekends"
              value={workingDuringWeekends}
              onChange={(e) => {
                setWorkingDuringWeekends(e.target.value);
                if (saveState !== 'idle') setSaveState('idle');
              }}
              className="w-full h-12 px-3.5 rounded-xl border-2 bg-dashboard-bg-sunken text-[14px] text-dashboard-text-primary outline-none transition-colors focus:ring-2 focus:ring-dashboard-accent/20 focus:border-dashboard-accent border-dashboard-border"
            >
              {weekendOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* LSP Representative */}
          <div className="flex items-center gap-3 pt-2">
            <input
              id="isRepOfMultilingualLSP"
              type="checkbox"
              checked={isRepOfMultilingualLSP}
              onChange={(e) => {
                setIsRepOfMultilingualLSP(e.target.checked);
                if (saveState !== 'idle') setSaveState('idle');
              }}
              className="w-4 h-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
            />
            <label htmlFor="isRepOfMultilingualLSP" className="text-[13px] text-dashboard-text-secondary font-medium cursor-pointer">
              I am a representative of a Multilingual LSP
            </label>
          </div>
        </div>

        <ErrorBanner message={saveState === 'error' ? errorMessage : ''} />

        <FormFooter
          saveState={saveState}
          isDirty={isDirty}
          onSave={handleSave}
          onBack={() => navigate('/translator/profile/education')}
          onNext={() => navigate('/translator/profile/experience')}
          backLabel="Education & Expertise"
          nextLabel="Experience"
        />
      </div>
    </div>
  );
}