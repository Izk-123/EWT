/**
 * Earthwide Translations Ltd — Complete Profile (Registration Flow)
 * src/pages/public_pages/CompleteProfilePage.jsx
 */
import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslatorPortal } from '../../context/TranslatorPortalContext';
import axios from 'axios';
import { ChevronDown, Check, Plus, Loader2, Trash2, Globe } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Import from the translator portal config
import { COUNTRY_LIST, COUNTRY_CALLING_CODES, COUNTRY_FLAGS } from '../../utils/countries';
import CountrySelectSheet from '../../components/translator_portal/CountrySelectSheet';

// Language options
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

// Expertise options - 200+
const EXPERTISE_OPTIONS = [
  'Contracts', 'Legal Documents', 'Patents', 'Intellectual Property', 'Corporate Law',
  'Criminal Law', 'Family Law', 'Immigration Law', 'Employment Law', 'Real Estate Law',
  'Tax Law', 'International Law', 'Environmental Law', 'Maritime Law', 'Entertainment Law',
  'Medical Documents', 'Clinical Trials', 'Pharmaceuticals', 'Medical Reports', 'Patient Records',
  'Healthcare', 'Medical Devices', 'Pharmacology', 'Anatomy', 'Diagnostic Reports',
  'Surgical Reports', 'Nursing', 'Dental', 'Veterinary', 'Mental Health',
  'Psychiatry', 'Psychology', 'Physiotherapy', 'Radiology', 'Oncology',
  'Cardiology', 'Neurology', 'Pediatrics', 'Geriatrics', 'Dermatology',
  'Technical Documents', 'Engineering', 'Civil Engineering', 'Mechanical Engineering', 'Electrical Engineering',
  'Software Engineering', 'Chemical Engineering', 'Aerospace Engineering', 'Automotive Engineering', 'Structural Engineering',
  'Construction', 'Architecture', 'Manufacturing', 'Industrial Engineering', 'Robotics',
  'Telecommunications', 'Electronics', 'Instrumentation', 'Hydraulics', 'Pneumatics',
  'Software UI', 'Website Localization', 'IT Documentation', 'Cybersecurity', 'Data Science',
  'Cloud Computing', 'Artificial Intelligence', 'Machine Learning', 'DevOps', 'Blockchain',
  'Mobile Apps', 'Game Development', 'Database Management', 'Network Security', 'Frontend Development',
  'Backend Development', 'Full Stack Development', 'API Documentation', 'SaaS', 'E-commerce',
  'Financial Reports', 'Accounting', 'Auditing', 'Banking', 'Investment',
  'Stock Market', 'Insurance', 'Risk Management', 'Taxation', 'Payroll',
  'Business Plans', 'Marketing Materials', 'Sales', 'Advertising', 'Public Relations',
  'Management', 'Human Resources', 'Business Strategy', 'Mergers & Acquisitions', 'Corporate Finance',
  'Educational Materials', 'Academic Papers', 'Research Papers', 'Theses', 'Dissertations',
  'Textbooks', 'E-learning', 'Curriculum Development', 'Lesson Plans', 'Study Guides',
  'Scientific Research', 'Social Sciences', 'Humanities', 'Literature', 'History',
  'Philosophy', 'Mathematics', 'Physics', 'Chemistry', 'Biology',
  'Subtitling', 'Transcription', 'Interpretation', 'Proofreading', 'Editing',
  'Certified Translations', 'Localization', 'Dubbing', 'Voice-over', 'Closed Captioning',
  'Film', 'Television', 'Media', 'Journalism', 'News Articles',
  'Magazines', 'Publishing', 'Content Writing', 'Copywriting', 'Blog Posts',
  'Consulting', 'Coaching', 'Training', 'Project Management', 'Quality Assurance',
  'Compliance', 'Regulatory Affairs', 'Privacy Policy', 'Terms of Service', 'Data Protection',
  'GDPR', 'ISO Standards', 'Quality Control', 'Process Improvement', 'Change Management',
  'Environmental Science', 'Geology', 'Agriculture', 'Food Science', 'Biotechnology',
  'Genetics', 'Ecology', 'Zoology', 'Astronomy', 'Meteorology',
  'Oceanography', 'Archaeology', 'Anthropology', 'Linguistics', 'Sociology',
  'Annual Reports', 'Tourism', 'Hospitality', 'Sports',
  'Fashion', 'Art', 'Music', 'Photography', 'Design',
  'Interior Design', 'Graphic Design', 'Animation', 'Multimedia', 'Social Media',
  'Marketing', 'Branding', 'Customer Service', 'Logistics', 'Supply Chain',
  'Procurement', 'Inventory Management', 'Warehousing', 'Distribution', 'International Trade',
  'Customs', 'Freight', 'Shipping', 'Aviation', 'Railway',
  'Energy', 'Oil and Gas', 'Renewable Energy', 'Solar', 'Wind',
  'Nuclear Energy', 'Mining', 'Metallurgy', 'Materials Science', 'Polymers',
  'Textiles', 'Apparel', 'Footwear', 'Leather', 'Woodworking',
  'Printing', 'Packaging', 'Product Development', 'Industrial Design', 'Consumer Goods',
  'Appliances', 'Automotive', 'Aerospace', 'Defense',
  'Security', 'Emergency Services', 'Fire Safety', 'Occupational Health', 'Workplace Safety',
  'Government', 'Public Policy', 'Non-Profit', 'NGO', 'Community Development',
  'International Relations', 'Diplomacy', 'Military', 'Human Rights', 'Refugee Services',
  'Religion', 'Spirituality', 'Theology', 'Ethics',
  'Culinary Arts', 'Gastronomy', 'Wine', 'Beverages', 'Food Safety',
  'Event Management', 'Conference Planning', 'Exhibitions', 'Trade Shows', 'Workshops'
];

const EXPERTISE_OPTIONS_WITH_OTHER = [...EXPERTISE_OPTIONS, 'Other'];

// UPDATED: Education options matching backend enum
const EDUCATION_OPTIONS = [
  { value: 'high_school', label: 'High School' },
  { value: 'diploma', label: 'Diploma' },
  { value: 'advanced_diploma', label: 'Advanced Diploma' },
  { value: 'bachelors', label: 'Bachelors' },
  { value: 'masters', label: 'Masters' },
  { value: 'phd', label: 'PHD' },
  { value: 'other', label: 'Other' },
];

// Area of Study options
const AREA_OF_STUDY_OPTIONS = [
  'Accounting', 'Aerospace Engineering', 'Agriculture', 'Anatomy', 'Anthropology',
  'Architecture', 'Art History', 'Astronomy', 'Biochemistry', 'Biology',
  'Biotechnology', 'Business Administration', 'Chemical Engineering', 'Chemistry', 'Civil Engineering',
  'Communications', 'Computer Science', 'Criminal Justice', 'Data Science', 'Dental',
  'Design', 'Economics', 'Education', 'Electrical Engineering', 'Engineering',
  'English Literature', 'Environmental Science', 'Finance', 'Fine Arts', 'Food Science',
  'Genetics', 'Geography', 'Geology', 'Graphic Design', 'History',
  'Human Resources', 'International Relations', 'Journalism', 'Law', 'Linguistics',
  'Marketing', 'Materials Science', 'Mathematics', 'Mechanical Engineering', 'Media Studies',
  'Medicine', 'Music', 'Nursing', 'Philosophy', 'Physics',
  'Political Science', 'Psychology', 'Public Health', 'Public Policy', 'Real Estate',
  'Religious Studies', 'Social Work', 'Sociology', 'Software Engineering', 'Sports Science',
  'Statistics', 'Taxation', 'Theology', 'Veterinary Science', 'Zoology',
  'Other'
];

// Weekend options
const weekendOptions = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
  { value: 'sometimes', label: 'Sometimes' },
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

// Language pair row component for CompleteProfilePage
function LanguagePairRow({ pair, index, onUpdate, onRemove, errors, isPrimary }) {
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
    onUpdate(index, { ...pair, sourceLanguage: lang });
    setIsOpenFrom(false);
    setSearchFrom('');
  };

  const handleToSelect = (lang) => {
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
            Source Language <span className="text-dashboard-danger">*</span>
          </label>
          <div
            className={`w-full h-12 flex items-center gap-2.5 pl-3.5 pr-3.5 rounded-xl border-2 bg-dashboard-bg-sunken text-[14px] text-left transition-colors cursor-pointer focus-within:ring-2 focus-within:ring-dashboard-accent/20 focus-within:border-dashboard-accent ${
              errors?.[`from_${index}`] ? 'border-dashboard-danger' : 'border-dashboard-border'
            }`}
            onClick={() => setIsOpenFrom(!isOpenFrom)}
          >
            {pair.sourceLanguage ? (
              <span className="flex-1 min-w-0 truncate font-semibold text-dashboard-text-primary">
                {pair.sourceLanguage}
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
                        pair.sourceLanguage === lang
                          ? 'bg-teal-50 text-teal-700'
                          : 'hover:bg-dashboard-bg-hover text-dashboard-text-primary'
                      }`}
                    >
                      <span className="flex-1">{lang}</span>
                      {pair.sourceLanguage === lang && <Check className="w-4 h-4 text-teal-500" strokeWidth={3} />}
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
            Target Language <span className="text-dashboard-danger">*</span>
          </label>
          <div
            className={`w-full h-12 flex items-center gap-2.5 pl-3.5 pr-3.5 rounded-xl border-2 bg-dashboard-bg-sunken text-[14px] text-left transition-colors cursor-pointer focus-within:ring-2 focus-within:ring-dashboard-accent/20 focus-within:border-dashboard-accent ${
              errors?.[`to_${index}`] ? 'border-dashboard-danger' : 'border-dashboard-border'
            }`}
            onClick={() => setIsOpenTo(!isOpenTo)}
          >
            {pair.targetLanguage ? (
              <span className="flex-1 min-w-0 truncate font-semibold text-dashboard-text-primary">
                {pair.targetLanguage}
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
                        pair.targetLanguage === lang
                          ? 'bg-teal-50 text-teal-700'
                          : 'hover:bg-dashboard-bg-hover text-dashboard-text-primary'
                      }`}
                    >
                      <span className="flex-1">{lang}</span>
                      {pair.targetLanguage === lang && <Check className="w-4 h-4 text-teal-500" strokeWidth={3} />}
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
            Hourly Rate <span className="text-dashboard-danger">*</span>
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={pair.hourlyRate || ''}
            onChange={(e) => {
              const val = e.target.value;
              onUpdate(index, { ...pair, hourlyRate: val ? parseFloat(val) : '' });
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
            value={pair.currency || 'USD'}
            onChange={(e) => {
              onUpdate(index, { ...pair, currency: e.target.value });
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

      {/* Per-pair total */}
      {pair.sourceLanguage && pair.targetLanguage && pair.hourlyRate && (
        <div className="mt-2 pt-2 border-t border-dashboard-border-soft text-xs text-dashboard-text-muted">
          Rate: {pair.currency || 'USD'} {parseFloat(pair.hourlyRate).toFixed(2)}/hr
        </div>
      )}
    </div>
  );
}

// Custom Language Select Component
function CustomLanguageSelect({ value, onChange, error, placeholder, label, options, otherValue, onOtherChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showOtherInput, setShowOtherInput] = useState(false);
  const containerRef = useRef(null);
  const otherInputRef = useRef(null);

  const filteredOptions = options.filter(opt =>
    opt.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = (option) => {
    if (option === 'Other') {
      setShowOtherInput(true);
      onChange('Other');
    } else {
      setShowOtherInput(false);
      onChange(option);
    }
    setIsOpen(false);
    setSearchTerm('');
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (value === 'Other') {
      setShowOtherInput(true);
    } else {
      setShowOtherInput(false);
    }
  }, [value]);

  useEffect(() => {
    if (showOtherInput && otherInputRef.current) {
      otherInputRef.current.focus();
    }
  }, [showOtherInput]);

  return (
    <div className="relative" ref={containerRef}>
      <div
        className={`w-full h-12 flex items-center gap-2.5 pl-3.5 pr-3.5 rounded-xl border-2 bg-dashboard-bg-sunken text-[14px] text-left transition-colors cursor-pointer focus-within:ring-2 focus-within:ring-dashboard-accent/20 focus-within:border-dashboard-accent ${
          error ? 'border-dashboard-danger' : 'border-dashboard-border'
        }`}
        onClick={() => setIsOpen(!isOpen)}
      >
        {value && value !== 'Other' ? (
          <span className="flex-1 min-w-0 truncate font-semibold text-dashboard-text-primary">
            {value}
          </span>
        ) : value === 'Other' ? (
          <span className="flex-1 min-w-0 truncate font-semibold text-dashboard-text-primary">
            Other
          </span>
        ) : (
          <span className="flex-1 font-medium text-dashboard-text-faint">
            {placeholder || 'Select an option'}
          </span>
        )}
        <ChevronDown className={`w-4 h-4 text-dashboard-text-faint shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} strokeWidth={2.2} />
      </div>

      {isOpen && (
        <div 
          className="absolute z-[100] w-full mt-1 max-h-64 overflow-y-auto rounded-xl border border-dashboard-border bg-white shadow-lg"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sticky top-0 p-2 bg-white border-b border-dashboard-border-soft">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search languages..."
              className="w-full h-9 px-3 rounded-lg border border-dashboard-border bg-dashboard-bg-sunken text-sm text-dashboard-text-primary outline-none focus:ring-2 focus:ring-dashboard-accent/20 focus:border-dashboard-accent placeholder:text-dashboard-text-faint"
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          <div className="p-1.5">
            {filteredOptions.length === 0 ? (
              <div className="p-4 text-sm font-medium text-dashboard-text-muted text-center">
                No matching languages found
              </div>
            ) : (
              filteredOptions.map((option) => {
                const selected = value === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => handleSelect(option)}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-left transition-colors ${
                      selected
                        ? 'bg-teal-50 text-teal-700'
                        : 'hover:bg-dashboard-bg-hover text-dashboard-text-primary'
                    }`}
                  >
                    <span className="flex-1">{option}</span>
                    {selected && (
                      <Check className="w-4 h-4 text-teal-500" strokeWidth={3} />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {showOtherInput && (
        <div className="mt-3 animate-fade-in">
          <label className="flex items-center gap-1.5 text-[12.5px] font-bold text-dashboard-text-secondary mb-1.5">
            <Plus className="w-3.5 h-3.5 text-dashboard-accent" strokeWidth={2.5} />
            Specify your {label?.toLowerCase() || 'language'}
            <span className="text-dashboard-danger">*</span>
          </label>
          <input
            ref={otherInputRef}
            type="text"
            value={otherValue || ''}
            onChange={(e) => onOtherChange(e.target.value)}
            placeholder={`e.g. Your specific ${label?.toLowerCase() || 'language'}`}
            className={`relative w-full h-12 px-3.5 rounded-xl border-2 bg-dashboard-bg-sunken text-[14px] text-dashboard-text-primary outline-none transition-colors placeholder:text-dashboard-text-faint focus:ring-2 focus:ring-dashboard-accent/20 focus:border-dashboard-accent ${
              error ? 'border-dashboard-danger' : 'border-dashboard-border'
            }`}
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {error && typeof error === 'string' && (
        <p className="text-[11.5px] text-dashboard-danger mt-1.5">{error}</p>
      )}
    </div>
  );
}

// Custom Dropdown Component (reusable for education, area of study, etc.)
function CustomDropdown({ options, value, onChange, error, placeholder, label, customValue: propCustomValue }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showOtherInput, setShowOtherInput] = useState(false);
  const [otherCustomValue, setOtherCustomValue] = useState('');
  const containerRef = useRef(null);
  const otherInputRef = useRef(null);

  const normalizedOptions = options.map(opt => 
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );

  const getLabel = (val) => {
    if (!val) return '';
    const found = normalizedOptions.find(opt => opt.value === val);
    return found ? found.label : val;
  };

  const filteredOptions = normalizedOptions.filter(opt =>
    opt.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
    opt.value.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = (option) => {
    if (option.value === 'other' || option.value === 'Other') {
      setShowOtherInput(true);
      setOtherCustomValue('');
      onChange(option.value, '');
    } else {
      setShowOtherInput(false);
      setOtherCustomValue('');
      onChange(option.value, '');
    }
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleOtherInputChange = (e) => {
    const customValue = e.target.value;
    setOtherCustomValue(customValue);
    onChange(value, customValue);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (value === 'other' || value === 'Other') {
      setShowOtherInput(true);
      if (propCustomValue) {
        setOtherCustomValue(propCustomValue);
      }
    } else {
      setShowOtherInput(false);
      setOtherCustomValue('');
    }
  }, [value, propCustomValue]);

  useEffect(() => {
    if (showOtherInput && otherInputRef.current) {
      otherInputRef.current.focus();
    }
  }, [showOtherInput]);

  const displayValue = getLabel(value);

  return (
    <div className="relative" ref={containerRef}>
      <div
        className={`w-full h-12 flex items-center gap-2.5 pl-3.5 pr-3.5 rounded-xl border-2 bg-dashboard-bg-sunken text-[14px] text-left transition-colors cursor-pointer focus-within:ring-2 focus-within:ring-dashboard-accent/20 focus-within:border-dashboard-accent ${
          error ? 'border-dashboard-danger' : 'border-dashboard-border'
        }`}
        onClick={() => setIsOpen(!isOpen)}
      >
        {displayValue ? (
          <span className="flex-1 min-w-0 truncate font-semibold text-dashboard-text-primary">
            {displayValue}
          </span>
        ) : (
          <span className="flex-1 font-medium text-dashboard-text-faint">
            {placeholder || 'Select an option'}
          </span>
        )}
        <ChevronDown className={`w-4 h-4 text-dashboard-text-faint shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} strokeWidth={2.2} />
      </div>

      {isOpen && (
        <div 
          className="absolute z-[100] w-full mt-1 max-h-64 overflow-y-auto rounded-xl border border-dashboard-border bg-white shadow-lg"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sticky top-0 p-2 bg-white border-b border-dashboard-border-soft">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={`Search ${label?.toLowerCase() || 'options'}...`}
              className="w-full h-9 px-3 rounded-lg border border-dashboard-border bg-dashboard-bg-sunken text-sm text-dashboard-text-primary outline-none focus:ring-2 focus:ring-dashboard-accent/20 focus:border-dashboard-accent placeholder:text-dashboard-text-faint"
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          <div className="p-1.5">
            {filteredOptions.length === 0 ? (
              <div className="p-4 text-sm font-medium text-dashboard-text-muted text-center">
                No matching options found
              </div>
            ) : (
              filteredOptions.map((option) => {
                const selected = value === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleSelect(option)}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-left transition-colors ${
                      selected
                        ? 'bg-teal-50 text-teal-700'
                        : 'hover:bg-dashboard-bg-hover text-dashboard-text-primary'
                    }`}
                  >
                    <span className="flex-1">{option.label}</span>
                    {selected && (
                      <Check className="w-4 h-4 text-teal-500" strokeWidth={3} />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {showOtherInput && (
        <div className="mt-3 animate-fade-in">
          <label className="flex items-center gap-1.5 text-[12.5px] font-bold text-dashboard-text-secondary mb-1.5">
            <Plus className="w-3.5 h-3.5 text-dashboard-accent" strokeWidth={2.5} />
            Specify your {label?.toLowerCase() || 'option'}
            <span className="text-dashboard-danger">*</span>
          </label>
          <input
            ref={otherInputRef}
            type="text"
            value={otherCustomValue}
            onChange={handleOtherInputChange}
            placeholder={`e.g. Your specific ${label?.toLowerCase() || 'option'}`}
            className={`relative w-full h-12 px-3.5 rounded-xl border-2 bg-dashboard-bg-sunken text-[14px] text-dashboard-text-primary outline-none transition-colors placeholder:text-dashboard-text-faint focus:ring-2 focus:ring-dashboard-accent/20 focus:border-dashboard-accent ${
              error ? 'border-dashboard-danger' : 'border-dashboard-border'
            }`}
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {error && typeof error === 'string' && (
        <p className="text-[11.5px] text-dashboard-danger mt-1.5">{error}</p>
      )}
    </div>
  );
}

// Currency Select Component
function CustomCurrencySelect({ value, onChange, error }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef(null);

  const filteredOptions = CURRENCIES.filter(opt =>
    opt.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
    opt.value.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedCurrency = CURRENCIES.find(c => c.value === value);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <div
        className={`w-full h-12 flex items-center gap-2.5 pl-3.5 pr-3.5 rounded-xl border-2 bg-dashboard-bg-sunken text-[14px] text-left transition-colors cursor-pointer focus-within:ring-2 focus-within:ring-dashboard-accent/20 focus-within:border-dashboard-accent ${
          error ? 'border-dashboard-danger' : 'border-dashboard-border'
        }`}
        onClick={() => setIsOpen(!isOpen)}
      >
        {selectedCurrency ? (
          <span className="flex-1 min-w-0 truncate font-semibold text-dashboard-text-primary">
            {selectedCurrency.label}
          </span>
        ) : (
          <span className="flex-1 font-medium text-dashboard-text-faint">
            Select currency
          </span>
        )}
        <ChevronDown className={`w-4 h-4 text-dashboard-text-faint shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} strokeWidth={2.2} />
      </div>

      {isOpen && (
        <div 
          className="absolute z-[100] w-full mt-1 max-h-64 overflow-y-auto rounded-xl border border-dashboard-border bg-white shadow-lg"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sticky top-0 p-2 bg-white border-b border-dashboard-border-soft">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search currencies..."
              className="w-full h-9 px-3 rounded-lg border border-dashboard-border bg-dashboard-bg-sunken text-sm text-dashboard-text-primary outline-none focus:ring-2 focus:ring-dashboard-accent/20 focus:border-dashboard-accent placeholder:text-dashboard-text-faint"
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          <div className="p-1.5">
            {filteredOptions.length === 0 ? (
              <div className="p-4 text-sm font-medium text-dashboard-text-muted text-center">
                No matching currencies found
              </div>
            ) : (
              filteredOptions.map((option) => {
                const selected = value === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      onChange(option.value);
                      setIsOpen(false);
                      setSearchTerm('');
                    }}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-left transition-colors ${
                      selected
                        ? 'bg-teal-50 text-teal-700'
                        : 'hover:bg-dashboard-bg-hover text-dashboard-text-primary'
                    }`}
                  >
                    <span className="flex-1">{option.label}</span>
                    <span className="text-dashboard-text-faint font-mono text-xs">{option.symbol}</span>
                    {selected && (
                      <Check className="w-4 h-4 text-teal-500" strokeWidth={3} />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {error && typeof error === 'string' && (
        <p className="text-[11.5px] text-dashboard-danger mt-1.5">{error}</p>
      )}
    </div>
  );
}

export default function CompleteProfilePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, login } = useAuth();
  const { 
    createTranslatorProfile, 
    uploadCV, 
    uploadIDProof, 
    loading: contextLoading,
    translatorProfile
  } = useTranslatorPortal();

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [cvFile, setCvFile] = useState(null);
  const [idProofFile, setIdProofFile] = useState(null);
  const [cvPreview, setCvPreview] = useState(null);
  const [idProofPreview, setIdProofPreview] = useState(null);
  const [registrationEmail, setRegistrationEmail] = useState('');
  const [userId, setUserId] = useState(null);
  const [countryPickerOpen, setCountryPickerOpen] = useState(false);

  // Language pairs state
  const [languagePairs, setLanguagePairs] = useState([
    { sourceLanguage: '', targetLanguage: '', hourlyRate: '', currency: 'USD' }
  ]);
  const [languagePairErrors, setLanguagePairErrors] = useState({});

  // Other value states for custom dropdowns
  const [highestEducationOther, setHighestEducationOther] = useState('');
  const [areaOfStudyOther, setAreaOfStudyOther] = useState('');
  const [fromLanguageOther, setFromLanguageOther] = useState('');
  const [toLanguageOther, setToLanguageOther] = useState('');

  const [formData, setFormData] = useState({
    country: '',
    highestEducation: '',
    areaOfStudy: '',
    subjectOfExpertise: [],
    hourlyRate: '',
    currency: 'USD',
    isRepOfMultilingualLSP: false,
    workingDuringWeekends: 'sometimes',
    personalExperience: '',
    translationAgencies: [],
    phoneNumber: '',
    linkedinUrl: '',
    prozUrl: '',
    translatorCafeUrl: '',
    additionalDetails: '',
  });

  // Get registration data from location state
  useEffect(() => {
    console.log('Location state:', location.state);
    
    if (location.state) {
      const { email, userId: regUserId } = location.state;
      
      if (email) {
        setRegistrationEmail(email);
      }
      
      if (regUserId) {
        console.log('Setting userId from location state:', regUserId);
        setUserId(regUserId);
      }
    }
  }, [location.state]);

  // Also try to get userId from the user object if available
  useEffect(() => {
    if (user && user.id) {
      console.log('Using userId from authenticated user:', user.id);
      setUserId(user.id);
    }
  }, [user]);

  const handleChange = (field) => (value, customValue = '') => {
    if (field === 'highestEducation') {
      setFormData(prev => ({ ...prev, [field]: value }));
      setHighestEducationOther(customValue);
    } else if (field === 'areaOfStudy') {
      setFormData(prev => ({ ...prev, [field]: value }));
      setAreaOfStudyOther(customValue);
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('File too large. Maximum size is 5MB.');
      return;
    }

    if (type === 'cv') {
      setCvFile(file);
      setCvPreview(file.name);
    } else {
      setIdProofFile(file);
      setIdProofPreview(file.name);
    }
  };

  // Language pairs functions
  const addLanguagePair = () => {
    setLanguagePairs([
      ...languagePairs,
      { sourceLanguage: '', targetLanguage: '', hourlyRate: '', currency: 'USD' }
    ]);
  };

  const removeLanguagePair = (index) => {
    if (languagePairs.length <= 1) return;
    const newPairs = languagePairs.filter((_, i) => i !== index);
    setLanguagePairs(newPairs);
    // Clear errors for removed pair
    const newErrors = { ...languagePairErrors };
    delete newErrors[`from_${index}`];
    delete newErrors[`to_${index}`];
    delete newErrors[`rate_${index}`];
    setLanguagePairErrors(newErrors);
  };

  const updateLanguagePair = (index, updatedPair) => {
    const newPairs = [...languagePairs];
    newPairs[index] = updatedPair;
    setLanguagePairs(newPairs);
    // Clear errors for this pair
    if (languagePairErrors[`from_${index}`]) {
      setLanguagePairErrors(prev => ({ ...prev, [`from_${index}`]: '' }));
    }
    if (languagePairErrors[`to_${index}`]) {
      setLanguagePairErrors(prev => ({ ...prev, [`to_${index}`]: '' }));
    }
    if (languagePairErrors[`rate_${index}`]) {
      setLanguagePairErrors(prev => ({ ...prev, [`rate_${index}`]: '' }));
    }
  };

  const validateStep = () => {
    const newErrors = {};
    
    if (currentStep === 1) {
      if (!formData.country) newErrors.country = 'Country is required';
      if (!formData.highestEducation) newErrors.highestEducation = 'Education is required';
      if (formData.highestEducation === 'other' && !highestEducationOther.trim()) {
        newErrors.highestEducation = 'Please specify your education';
      }
      if (!formData.areaOfStudy) newErrors.areaOfStudy = 'Area of study is required';
      if (formData.areaOfStudy === 'Other' && !areaOfStudyOther.trim()) {
        newErrors.areaOfStudy = 'Please specify your area of study';
      }
      if (formData.subjectOfExpertise.length === 0) {
        newErrors.subjectOfExpertise = 'At least one expertise is required';
      }
    }
    
    if (currentStep === 2) {
      // Validate each language pair
      languagePairs.forEach((pair, index) => {
        if (!pair.sourceLanguage) {
          newErrors[`from_${index}`] = 'Source language is required';
        }
        if (!pair.targetLanguage) {
          newErrors[`to_${index}`] = 'Target language is required';
        }
        if (pair.sourceLanguage && pair.targetLanguage && pair.sourceLanguage === pair.targetLanguage) {
          newErrors[`to_${index}`] = 'Source and target languages must be different';
        }
        if (!pair.hourlyRate || parseFloat(pair.hourlyRate) <= 0) {
          newErrors[`rate_${index}`] = 'Please enter a valid rate (greater than 0)';
        }
      });
      
      if (languagePairs.length === 0) {
        newErrors.general = 'At least one language pair is required';
      }
      
      setLanguagePairErrors(newErrors);
    }
    
    if (currentStep === 4) {
      if (!formData.personalExperience || !formData.personalExperience.trim()) {
        newErrors.personalExperience = 'Personal experience is required';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep()) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    setCurrentStep(currentStep - 1);
  };

  // Helper function to create profile without authentication
  const createProfileWithoutAuth = async (profileData) => {
    try {
      console.log('Creating profile without auth with data:', profileData);
      
      const response = await axios.post(`${API_URL}/translators`, profileData, {
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      console.log('Profile created successfully:', response.data);
      return { success: true, data: response.data };
    } catch (err) {
      console.error('Profile creation error:', err.response?.data || err);
      return { 
        success: false, 
        error: err.response?.data?.message || 'Failed to create profile' 
      };
    }
  };

  // Helper function to upload file without authentication
  const uploadFileWithoutAuth = async (file, type, userId) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('userId', userId);
      
      const endpoint = type === 'cv' ? 'upload/cv' : 'upload/idproof';
      
      const response = await axios.post(`${API_URL}/translators/${endpoint}`, formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
        }
      });
      
      return { success: true, data: response.data };
    } catch (err) {
      console.error(`Failed to upload ${type}:`, err.response?.data || err);
      return { 
        success: false, 
        error: err.response?.data?.message || `Failed to upload ${type}` 
      };
    }
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;
    
    setLoading(true);
    setErrors({});
    
    try {
      let targetUserId = user ? user.id : userId;
      
      if (!targetUserId) {
        alert('User ID not found. Please try registering again.');
        setLoading(false);
        return;
      }

      console.log('Target userId:', targetUserId);

      // Build language pairs array
      const pairsToSave = languagePairs.map((p) => ({
        sourceLanguage: p.sourceLanguage,
        targetLanguage: p.targetLanguage,
        hourlyRate: parseFloat(p.hourlyRate),
        currency: p.currency || 'USD',
        isPrimary: false,
      }));

      // Set first pair as primary
      if (pairsToSave.length > 0) {
        pairsToSave[0].isPrimary = true;
      }

      // Build primary language pair string for backward compatibility
      const primaryPair = pairsToSave[0];
      const languageTranslationPair = primaryPair
        ? `${primaryPair.sourceLanguage} to ${primaryPair.targetLanguage}`
        : '';

      const profilePayload = {
        userId: targetUserId,
        country: formData.country,
        highestEducation: formData.highestEducation === 'other' ? 'other' : formData.highestEducation,
        highestEducationOther: formData.highestEducation === 'other' ? highestEducationOther : undefined,
        areaOfStudy: formData.areaOfStudy === 'Other' ? 'Other' : formData.areaOfStudy,
        areaOfStudyOther: formData.areaOfStudy === 'Other' ? areaOfStudyOther : undefined,
        languagePairs: pairsToSave,
        languageTranslationPair: languageTranslationPair,
        hourlyRate: primaryPair?.hourlyRate || parseFloat(formData.hourlyRate) || 0,
        currency: primaryPair?.currency || formData.currency || 'USD',
        isRepOfMultilingualLSP: formData.isRepOfMultilingualLSP,
        workingDuringWeekends: formData.workingDuringWeekends,
        subjectOfExpertise: formData.subjectOfExpertise.length > 0 ? formData.subjectOfExpertise : undefined,
        personalExperience: formData.personalExperience || undefined,
        translationAgencies: formData.translationAgencies.length > 0 ? formData.translationAgencies : undefined,
        phoneNumber: formData.phoneNumber || undefined,
        linkedinUrl: formData.linkedinUrl || undefined,
        prozUrl: formData.prozUrl || undefined,
        translatorCafeUrl: formData.translatorCafeUrl || undefined,
        additionalDetails: formData.additionalDetails || undefined,
      };

      console.log('Profile payload:', profilePayload);

      // Step 1: Create translator profile
      let result;
      if (user) {
        result = await createTranslatorProfile(profilePayload);
      } else {
        result = await createProfileWithoutAuth(profilePayload);
      }
      
      if (!result.success) {
        alert(result.error || 'Failed to create profile');
        setLoading(false);
        return;
      }
      
      // Step 2: Upload CV if provided
      if (cvFile) {
        let cvResult;
        if (user) {
          cvResult = await uploadCV(cvFile);
        } else {
          cvResult = await uploadFileWithoutAuth(cvFile, 'cv', targetUserId);
        }
        if (!cvResult.success) {
          alert(cvResult.error || 'Failed to upload CV');
        }
      }
      
      // Step 3: Upload ID proof if provided
      if (idProofFile) {
        let idResult;
        if (user) {
          idResult = await uploadIDProof(idProofFile);
        } else {
          idResult = await uploadFileWithoutAuth(idProofFile, 'idproof', targetUserId);
        }
        if (!idResult.success) {
          alert(idResult.error || 'Failed to upload ID proof');
        }
      }
      
      // Step 4: Check if user is already logged in
      if (user) {
        navigate('/translator');
      } else {
        const password = prompt('✅ Profile created! Please enter your password to complete login:');
        if (password && registrationEmail) {
          const loginResult = await login(registrationEmail, password);
          if (loginResult.success) {
            navigate('/translator');
          } else {
            alert('Login failed. Please try logging in manually.');
            navigate('/login');
          }
        } else if (password === null) {
          alert('Please log in to continue.');
          navigate('/login');
        } else {
          alert('Email not found. Please log in manually.');
          navigate('/login');
        }
      }
    } catch (err) {
      console.error('Profile submission error:', err);
      alert(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const totalSteps = 4;

  // If user already has a profile, redirect to dashboard
  useEffect(() => {
    if (translatorProfile) {
      navigate('/translator');
    }
  }, [translatorProfile, navigate]);

  return (
    <div 
      className="min-h-screen py-8 sm:py-12 px-4 sm:px-8"
      style={{ background: 'var(--color-bg-subtle)' }}
    >
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-6 sm:mb-8">
          <h1 
            className="font-display text-xl sm:text-3xl font-extrabold tracking-tight"
            style={{ color: 'var(--color-text-heading)' }}
          >
            Complete Your Translator Profile
          </h1>
          {!user && registrationEmail && (
            <div 
              className="mt-2 p-3 rounded-lg text-sm"
              style={{ 
                background: 'var(--color-teal-50)', 
                color: 'var(--color-brand)',
                border: '1px solid var(--color-brand)'
              }}
            >
              ✅ Account created for <strong>{registrationEmail}</strong>! Please complete your profile.
            </div>
          )}
          <p 
            className="text-sm mt-2"
            style={{ color: 'var(--color-text-muted)' }}
          >
            Step {currentStep} of {totalSteps}
          </p>
        </div>

        <div className="w-full h-2 rounded-full mb-6 sm:mb-8" style={{ background: 'var(--color-border)' }}>
          <div 
            className="h-full rounded-full transition-all duration-500"
            style={{ 
              width: `${(currentStep / totalSteps) * 100}%`,
              background: 'var(--color-brand)'
            }}
          />
        </div>

        <div 
          className="bg-white rounded-2xl shadow-lg border p-5 sm:p-10"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <div className="flex justify-between mb-6 sm:mb-8">
            {[1, 2, 3, 4].map((step) => (
              <div key={step} className="flex items-center">
                <div 
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold transition-all ${
                    step <= currentStep 
                      ? 'text-white' 
                      : 'bg-white border-2'
                  }`}
                  style={{
                    background: step <= currentStep ? 'var(--color-brand)' : 'transparent',
                    borderColor: step <= currentStep ? 'var(--color-brand)' : 'var(--color-border)',
                    color: step <= currentStep ? 'white' : 'var(--color-text-muted)',
                  }}
                >
                  {step}
                </div>
                {step < totalSteps && (
                  <div 
                    className="w-6 sm:w-12 h-0.5 mx-1 sm:mx-2"
                    style={{ 
                      background: step < currentStep ? 'var(--color-brand)' : 'var(--color-border)'
                    }}
                  />
                )}
              </div>
            ))}
          </div>

          <div className="min-h-[350px] sm:min-h-[400px]">
            {/* Step 1: Basic Info */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <h2 
                  className="text-base sm:text-lg font-bold"
                  style={{ color: 'var(--color-text-heading)' }}
                >
                  Basic Information
                </h2>
                <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                  Tell us about your background and expertise
                </p>

                <div className="space-y-4 mt-4">
                  {/* Country */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                      Country <span className="text-red-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setCountryPickerOpen(true)}
                      className={`w-full h-12 flex items-center gap-2.5 pl-3.5 pr-3.5 rounded-xl border-2 bg-dashboard-bg-sunken text-[14px] text-left transition-colors focus:outline-none focus:ring-2 focus:ring-dashboard-accent/20 focus:border-dashboard-accent ${
                        errors.country ? 'border-dashboard-danger' : 'border-dashboard-border'
                      }`}
                    >
                      {formData.country ? (
                        <>
                          <span className="text-[18px] leading-none shrink-0">{COUNTRY_FLAGS[formData.country]}</span>
                          <span className="flex-1 min-w-0 truncate font-semibold text-dashboard-text-primary">
                            {formData.country}
                          </span>
                        </>
                      ) : (
                        <span className="flex-1 font-medium text-dashboard-text-faint">Select your country</span>
                      )}
                      <ChevronDown className="w-4 h-4 text-dashboard-text-faint shrink-0" strokeWidth={2.2} />
                    </button>
                    {errors.country && <p className="text-xs text-red-500 mt-1">{errors.country}</p>}
                  </div>

                  {/* Highest Education */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                      Highest Education <span className="text-red-500">*</span>
                    </label>
                    <CustomDropdown
                      options={EDUCATION_OPTIONS}
                      value={formData.highestEducation}
                      onChange={handleChange('highestEducation')}
                      error={errors.highestEducation}
                      placeholder="Select your highest education"
                      label="Highest Education"
                      customValue={highestEducationOther}
                    />
                  </div>

                  {/* Area of Study */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                      Area of Study <span className="text-red-500">*</span>
                    </label>
                    <CustomDropdown
                      options={AREA_OF_STUDY_OPTIONS}
                      value={formData.areaOfStudy}
                      onChange={handleChange('areaOfStudy')}
                      error={errors.areaOfStudy}
                      placeholder="Select your area of study"
                      label="Area of Study"
                      customValue={areaOfStudyOther}
                    />
                  </div>

                  {/* Subject of Expertise */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                      Subject of Expertise <span className="text-red-500">*</span>
                    </label>
                    <div className="max-h-[300px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-dashboard-border scrollbar-track-transparent">
                      <div className={`flex flex-wrap gap-2 p-3.5 rounded-xl border bg-dashboard-bg-sunken ${errors.subjectOfExpertise ? 'border-dashboard-danger' : 'border-dashboard-border'}`}>
                        {EXPERTISE_OPTIONS_WITH_OTHER.map((option) => {
                          const selected = formData.subjectOfExpertise.includes(option);
                          return (
                            <button
                              key={option}
                              type="button"
                              onClick={() => {
                                const next = selected 
                                  ? formData.subjectOfExpertise.filter(v => v !== option)
                                  : [...formData.subjectOfExpertise, option];
                                setFormData(prev => ({ ...prev, subjectOfExpertise: next }));
                                if (errors.subjectOfExpertise) {
                                  setErrors(prev => ({ ...prev, subjectOfExpertise: '' }));
                                }
                              }}
                              className={`inline-flex items-center gap-1.5 h-9 pl-3 pr-3.5 rounded-full text-[12.5px] font-semibold border transition-all active:scale-[0.97] ${
                                selected
                                  ? 'bg-teal-500 border-teal-500 text-white shadow-sm'
                                  : 'bg-white border-dashboard-border text-dashboard-text-secondary hover:border-dashboard-accent hover:text-dashboard-accent-strong'
                              }`}
                            >
                              {selected && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                              {option}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    {errors.subjectOfExpertise && <p className="text-xs text-red-500 mt-1">{errors.subjectOfExpertise}</p>}
                    <p className="text-[11.5px] text-dashboard-text-faint mt-1.5">
                      Tap to select as many as apply. {formData.subjectOfExpertise.length > 0 && `${formData.subjectOfExpertise.length} selected.`}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Language & Rates - Updated with multiple pairs */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <h2 
                  className="text-base sm:text-lg font-bold"
                  style={{ color: 'var(--color-text-heading)' }}
                >
                  Language & Rates
                </h2>
                <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                  Set your language pairs and pricing
                </p>

                <div className="space-y-4 mt-4">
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
                          errors={languagePairErrors}
                          isPrimary={index === 0}
                        />
                      ))}
                    </div>

                    {languagePairErrors.general && (
                      <p className="text-[11.5px] text-dashboard-danger mt-2">{languagePairErrors.general}</p>
                    )}

                    <p className="text-[11.5px] text-dashboard-text-faint mt-2">
                      Add all the language pairs you work with. The first pair will be shown as your primary on your public profile.
                    </p>
                  </div>

                  {/* Working During Weekends */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                      Working During Weekends
                    </label>
                    <select
                      value={formData.workingDuringWeekends}
                      onChange={(e) => handleChange('workingDuringWeekends')(e.target.value)}
                      className="w-full h-12 px-3.5 rounded-xl border-2 bg-dashboard-bg-sunken text-[14px] text-dashboard-text-primary outline-none transition-colors focus:ring-2 focus:ring-dashboard-accent/20 focus:border-dashboard-accent border-dashboard-border"
                    >
                      {weekendOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* LSP Representative */}
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={formData.isRepOfMultilingualLSP}
                      onChange={(e) => handleChange('isRepOfMultilingualLSP')(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                    />
                    <label className="text-sm" style={{ color: 'var(--color-text-body)' }}>
                      I am a representative of a Multilingual LSP
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Files */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <h2 
                  className="text-base sm:text-lg font-bold"
                  style={{ color: 'var(--color-text-heading)' }}
                >
                  Upload Documents
                </h2>
                <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                  Upload your CV and ID proof for verification <span className="font-normal">(optional)</span>
                </p>

                <div className="space-y-4 mt-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                      CV / Resume
                    </label>
                    <div className="mt-1">
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => handleFileChange(e, 'cv')}
                        className="w-full text-sm"
                      />
                      {cvPreview && (
                        <p className="text-sm mt-1" style={{ color: 'var(--color-brand)' }}>
                          ✅ {cvPreview}
                        </p>
                      )}
                      <p className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>
                        Accepted formats: PDF, DOC, DOCX (Max 5MB)
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                      ID Proof
                    </label>
                    <div className="mt-1">
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.pdf"
                        onChange={(e) => handleFileChange(e, 'idproof')}
                        className="w-full text-sm"
                      />
                      {idProofPreview && (
                        <p className="text-sm mt-1" style={{ color: 'var(--color-brand)' }}>
                          ✅ {idProofPreview}
                        </p>
                      )}
                      <p className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>
                        Accepted formats: JPEG, PNG, PDF (Max 5MB)
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Additional Info */}
            {currentStep === 4 && (
              <div className="space-y-4">
                <h2 
                  className="text-base sm:text-lg font-bold"
                  style={{ color: 'var(--color-text-heading)' }}
                >
                  Additional Information
                </h2>
                <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                  Add more details about yourself and your professional links
                </p>

                <div className="space-y-4 mt-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                      Personal Experience <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={formData.personalExperience}
                      onChange={(e) => handleChange('personalExperience')(e.target.value)}
                      rows="3"
                      placeholder="Describe your translation experience, years of work, specializations..."
                      className={`w-full mt-1 px-3 py-2.5 rounded-lg border font-body text-sm outline-none transition-all ${
                        errors.personalExperience ? 'border-red-500' : 'border-slate-200'
                      }`}
                      style={{ 
                        background: 'var(--color-bg-subtle)',
                        color: 'var(--color-text-body)'
                      }}
                    />
                    {errors.personalExperience && <p className="text-xs text-red-500 mt-1">{errors.personalExperience}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                      Translation Agencies
                    </label>
                    <input
                      type="text"
                      value={formData.translationAgencies}
                      onChange={(e) => handleChange('translationAgencies')(e.target.value)}
                      placeholder="e.g., SDL, TransPerfect, Gengo (comma separated)"
                      className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 font-body text-sm outline-none transition-all"
                      style={{ 
                        background: 'var(--color-bg-subtle)',
                        color: 'var(--color-text-body)'
                      }}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={formData.phoneNumber}
                      onChange={(e) => handleChange('phoneNumber')(e.target.value)}
                      placeholder="+265 888 123 456"
                      className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 font-body text-sm outline-none transition-all"
                      style={{ 
                        background: 'var(--color-bg-subtle)',
                        color: 'var(--color-text-body)'
                      }}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                      LinkedIn URL
                    </label>
                    <input
                      type="text"
                      value={formData.linkedinUrl}
                      onChange={(e) => handleChange('linkedinUrl')(e.target.value)}
                      placeholder="https://linkedin.com/in/yourprofile"
                      className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 font-body text-sm outline-none transition-all"
                      style={{ 
                        background: 'var(--color-bg-subtle)',
                        color: 'var(--color-text-body)'
                      }}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                      ProZ URL
                    </label>
                    <input
                      type="text"
                      value={formData.prozUrl}
                      onChange={(e) => handleChange('prozUrl')(e.target.value)}
                      placeholder="https://proz.com/profile/yourprofile"
                      className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 font-body text-sm outline-none transition-all"
                      style={{ 
                        background: 'var(--color-bg-subtle)',
                        color: 'var(--color-text-body)'
                      }}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                      Translator Cafe URL
                    </label>
                    <input
                      type="text"
                      value={formData.translatorCafeUrl}
                      onChange={(e) => handleChange('translatorCafeUrl')(e.target.value)}
                      placeholder="https://translatorscafe.com/yourprofile"
                      className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 font-body text-sm outline-none transition-all"
                      style={{ 
                        background: 'var(--color-bg-subtle)',
                        color: 'var(--color-text-body)'
                      }}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                      Additional Details
                    </label>
                    <textarea
                      value={formData.additionalDetails}
                      onChange={(e) => handleChange('additionalDetails')(e.target.value)}
                      rows="3"
                      placeholder="Any other relevant information, certifications, etc."
                      className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 font-body text-sm outline-none transition-all"
                      style={{ 
                        background: 'var(--color-bg-subtle)',
                        color: 'var(--color-text-body)'
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-between mt-6 sm:mt-8 pt-6 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <button
              onClick={handleBack}
              disabled={currentStep === 1}
              className="px-4 sm:px-6 py-2.5 rounded-lg font-medium text-sm sm:text-base transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                background: 'transparent',
                color: 'var(--color-text-body)',
                border: '1px solid var(--color-border)',
              }}
            >
              Back
            </button>

            {currentStep < totalSteps ? (
              <button
                onClick={handleNext}
                className="px-4 sm:px-6 py-2.5 rounded-lg font-bold text-sm sm:text-base transition-all"
                style={{
                  background: 'var(--color-brand)',
                  color: 'white',
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-brand-hover)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'var(--color-brand)'}
              >
                Next Step →
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading || contextLoading}
                className="px-4 sm:px-6 py-2.5 rounded-lg font-bold text-sm sm:text-base transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  background: 'var(--color-brand)',
                  color: 'white',
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-brand-hover)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'var(--color-brand)'}
              >
                {loading || contextLoading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Submitting...
                  </span>
                ) : (
                  user ? 'Submit Profile 🚀' : 'Submit & Login 🚀'
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Country Select Sheet */}
      <CountrySelectSheet
        isOpen={countryPickerOpen}
        onClose={() => setCountryPickerOpen(false)}
        countries={COUNTRY_LIST}
        selectedName={formData.country}
        onSelect={(country) => {
          setFormData(prev => ({ ...prev, country }));
          if (errors.country) {
            setErrors(prev => ({ ...prev, country: '' }));
          }
        }}
      />
    </div>
  );
}