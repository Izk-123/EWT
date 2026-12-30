/**
 * Earthwide Translations Ltd — Education & Expertise
 * src/pages/TranslatorPortal/EducationAndExpertisePage.jsx
 */
import { useEffect, useMemo, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, BookOpen, FileText, Plus, ChevronDown, Check } from 'lucide-react';
import { useTranslatorPortal } from '../../context/TranslatorPortalContext';
import { TRANSLATOR_PROFILE_SECTIONS, getSectionCompletion } from '../../config/translatorProfileSections';
import { FormHeader, PillMultiSelect, ErrorBanner, FormFooter } from '../../components/translator_portal/ProfileFormUI';

const SECTION = TRANSLATOR_PROFILE_SECTIONS.find((s) => s.id === 'education');

// 200+ Expertise Options - Comprehensive list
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

// UPDATED: Match the backend enum exactly
const HIGHEST_EDUCATION_OPTIONS = [
  { value: 'high_school', label: 'High School' },
  { value: 'diploma', label: 'Diploma' },
  { value: 'advanced_diploma', label: 'Advanced Diploma' },
  { value: 'bachelors', label: 'Bachelors' },
  { value: 'masters', label: 'Masters' },
  { value: 'phd', label: 'PHD' },
  { value: 'other', label: 'Other' },
];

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

export default function EducationAndExpertisePage() {
  const navigate = useNavigate();
  const { translatorProfile, updateTranslatorProfile } = useTranslatorPortal();

  const [form, setForm] = useState({ 
    highestEducation: '', 
    highestEducationOther: '',
    areaOfStudy: '', 
    areaOfStudyOther: '',
    subjectOfExpertise: [],
    otherExpertise: '' 
  });
  const [initial, setInitial] = useState({ 
    highestEducation: '', 
    highestEducationOther: '',
    areaOfStudy: '', 
    areaOfStudyOther: '',
    subjectOfExpertise: [],
    otherExpertise: '' 
  });
  const [saveState, setSaveState] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    const expertise = translatorProfile?.subjectOfExpertise || [];
    const hasOther = expertise.includes('Other');
    let otherValue = '';
    let filteredExpertise = [...expertise];

    if (hasOther) {
      const otherIndex = filteredExpertise.indexOf('Other');
      if (otherIndex !== -1 && otherIndex < filteredExpertise.length - 1) {
        const nextItem = filteredExpertise[otherIndex + 1];
        if (nextItem && !EXPERTISE_OPTIONS.includes(nextItem)) {
          otherValue = nextItem;
          filteredExpertise = filteredExpertise.filter((item, index) => 
            index !== otherIndex + 1
          );
        }
      }
    }

    const next = {
      highestEducation: translatorProfile?.highestEducation || '',
      highestEducationOther: translatorProfile?.highestEducationOther || '',
      areaOfStudy: translatorProfile?.areaOfStudy || '',
      areaOfStudyOther: translatorProfile?.areaOfStudyOther || '',
      subjectOfExpertise: filteredExpertise,
      otherExpertise: otherValue,
    };
    setForm(next);
    setInitial(next);
  }, [translatorProfile]);

  const isDirty =
    form.highestEducation !== initial.highestEducation ||
    form.highestEducationOther !== initial.highestEducationOther ||
    form.areaOfStudy !== initial.areaOfStudy ||
    form.areaOfStudyOther !== initial.areaOfStudyOther ||
    JSON.stringify(form.subjectOfExpertise) !== JSON.stringify(initial.subjectOfExpertise) ||
    form.otherExpertise !== initial.otherExpertise;

  const completion = useMemo(() => getSectionCompletion(SECTION, { ...translatorProfile, ...form }), [translatorProfile, form]);

  const handleChange = (field) => (value, customValue = '') => {
    if (field === 'highestEducation') {
      setForm((prev) => ({
        ...prev,
        highestEducation: value,
        highestEducationOther: customValue,
      }));
    } else if (field === 'areaOfStudy') {
      setForm((prev) => ({
        ...prev,
        areaOfStudy: value,
        areaOfStudyOther: customValue,
      }));
    } else {
      setForm((prev) => ({ ...prev, [field]: value }));
    }
    if (fieldErrors[field]) setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    if (saveState !== 'idle') setSaveState('idle');
  };

  const handleExpertiseChange = (values) => {
    const isOtherRemoved = form.subjectOfExpertise.includes('Other') && !values.includes('Other');
    setForm((prev) => ({
      ...prev,
      subjectOfExpertise: values,
      otherExpertise: isOtherRemoved ? '' : prev.otherExpertise,
    }));
    if (fieldErrors.subjectOfExpertise) setFieldErrors((prev) => ({ ...prev, subjectOfExpertise: '' }));
    if (saveState !== 'idle') setSaveState('idle');
  };

  const validate = () => {
    const errors = {};
    
    if (!form.highestEducation) {
      errors.highestEducation = 'Please select your highest education level.';
    } else if (form.highestEducation === 'other' && !form.highestEducationOther.trim()) {
      errors.highestEducation = 'Please specify your highest education level.';
    }
    
    if (!form.areaOfStudy || form.areaOfStudy.trim() === '') {
      errors.areaOfStudy = 'Please select or specify your area of study.';
    } else if (form.areaOfStudy === 'Other' && !form.areaOfStudyOther.trim()) {
      errors.areaOfStudy = 'Please specify your area of study.';
    }
    
    if (form.subjectOfExpertise.length === 0) errors.subjectOfExpertise = 'Select at least one subject of expertise.';
    
    if (form.subjectOfExpertise.includes('Other') && !form.otherExpertise.trim()) {
      errors.otherExpertise = 'Please specify your other area of expertise.';
    }
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaveState('saving');
    setErrorMessage('');

    let expertiseToSave = [...form.subjectOfExpertise];
    if (form.subjectOfExpertise.includes('Other') && form.otherExpertise.trim()) {
      expertiseToSave = expertiseToSave.filter(item => item !== 'Other');
      expertiseToSave.push('Other');
      expertiseToSave.push(form.otherExpertise.trim());
    }

    // UPDATED: No need to map values anymore since they match the backend enum exactly
    const payload = {
      highestEducation: form.highestEducation,
      highestEducationOther: form.highestEducation === 'other' ? form.highestEducationOther : undefined,
      areaOfStudy: form.areaOfStudy === 'Other' ? 'Other' : form.areaOfStudy,
      areaOfStudyOther: form.areaOfStudy === 'Other' ? form.areaOfStudyOther : undefined,
      subjectOfExpertise: expertiseToSave,
    };

    console.log('📦 Sending payload:', payload);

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
      <FormHeader section={SECTION} Icon={GraduationCap} percentage={completion.percentage} />

      <div className="dashboard-card p-5 sm:p-7 mt-6">
        <div className="space-y-5">
          <div>
            <label className="flex items-center gap-1.5 text-[12.5px] font-bold text-dashboard-text-secondary mb-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-dashboard-text-faint" strokeWidth={2} />
              Highest education
              <span className="text-dashboard-danger">*</span>
            </label>
            <CustomDropdown
              options={HIGHEST_EDUCATION_OPTIONS}
              value={form.highestEducation}
              onChange={handleChange('highestEducation')}
              error={fieldErrors.highestEducation}
              placeholder="Select your highest education"
              label="Highest Education"
              customValue={form.highestEducationOther}
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-[12.5px] font-bold text-dashboard-text-secondary mb-1.5">
              <BookOpen className="w-3.5 h-3.5 text-dashboard-text-faint" strokeWidth={2} />
              Area of study
              <span className="text-dashboard-danger">*</span>
            </label>
            <CustomDropdown
              options={AREA_OF_STUDY_OPTIONS}
              value={form.areaOfStudy}
              onChange={handleChange('areaOfStudy')}
              error={fieldErrors.areaOfStudy}
              placeholder="Select your area of study"
              label="Area of Study"
              customValue={form.areaOfStudyOther}
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-[12.5px] font-bold text-dashboard-text-secondary mb-1.5">
              <FileText className="w-3.5 h-3.5 text-dashboard-text-faint" strokeWidth={2} />
              Subjects of expertise
              <span className="text-dashboard-danger">*</span>
            </label>
            <div className="max-h-[300px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-dashboard-border scrollbar-track-transparent">
              <PillMultiSelect
                options={EXPERTISE_OPTIONS_WITH_OTHER}
                values={form.subjectOfExpertise}
                onChange={handleExpertiseChange}
                error={!!fieldErrors.subjectOfExpertise}
              />
            </div>
            
            {form.subjectOfExpertise.includes('Other') && (
              <div className="mt-3 animate-fade-in">
                <label className="flex items-center gap-1.5 text-[12.5px] font-bold text-dashboard-text-secondary mb-1.5">
                  <Plus className="w-3.5 h-3.5 text-dashboard-accent" strokeWidth={2.5} />
                  Specify your other expertise
                  <span className="text-dashboard-danger">*</span>
                </label>
                <input
                  type="text"
                  value={form.otherExpertise}
                  onChange={(e) => handleChange('otherExpertise')(e.target.value)}
                  placeholder="e.g. Specialized field, Niche area, etc."
                  className={`w-full h-12 px-3.5 rounded-xl border-2 bg-dashboard-bg-sunken text-[14px] text-dashboard-text-primary outline-none transition-colors placeholder:text-dashboard-text-faint focus:ring-2 focus:ring-dashboard-accent/20 focus:border-dashboard-accent ${
                    fieldErrors.otherExpertise ? 'border-dashboard-danger' : 'border-dashboard-border'
                  }`}
                />
                {fieldErrors.otherExpertise && (
                  <p className="text-[11.5px] text-dashboard-danger mt-1.5">{fieldErrors.otherExpertise}</p>
                )}
              </div>
            )}

            <p className="text-[11.5px] font-medium text-dashboard-text-muted mt-2">
              {form.subjectOfExpertise.length} selected — scroll to see all {EXPERTISE_OPTIONS_WITH_OTHER.length} options.
              {form.subjectOfExpertise.includes('Other') && ' Please specify your other expertise below.'}
            </p>
            {fieldErrors.subjectOfExpertise && <p className="text-[11.5px] text-dashboard-danger mt-1">{fieldErrors.subjectOfExpertise}</p>}
          </div>
        </div>

        <ErrorBanner message={saveState === 'error' ? errorMessage : ''} />

        <FormFooter
          saveState={saveState}
          isDirty={isDirty}
          onSave={handleSave}
          onBack={() => navigate('/translator/profile/personal')}
          onNext={() => navigate('/translator/profile/languages')}
          backLabel="Personal Details"
          nextLabel="Languages & Rates"
        />
      </div>
    </div>
  );
}