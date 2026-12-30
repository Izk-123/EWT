/**
 * Earthwide Translations Ltd — Translator Profile Section Registry
 * src/config/translatorProfileSections.js
 *
 * Single source of truth for how the translator profile is broken into
 * form sections on the frontend. Field weights mirror
 * TranslatorService.FIELD_WEIGHTS on the backend exactly — every field
 * is worth a fixed percentage of the whole profile, weights sum to 100,
 * and higher-priority fields (CV, ID proof) are worth more. If the
 * backend table changes, update this one to match or section/overall
 * percentages will disagree with what the API reports.
 */

export const SECTION_ID = {
  PERSONAL: 'personal',
  EDUCATION: 'education',
  LANGUAGES: 'languages',
  EXPERIENCE: 'experience',
  DOCUMENTS: 'documents',
  LINKS: 'links',
  ADDITIONAL: 'additional',
};

/**
 * A field counts as "filled" the same way regardless of type — mirrors
 * TranslatorService.isFieldFilled() on the backend. Keep the two in
 * sync if this logic ever changes.
 */
const isFilled = (value) => {
  if (value === null || value === undefined) return false;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'string') return value.trim() !== '';
  return true; // numbers (incl. 0), booleans, objects
};

/**
 * Mirrors TranslatorService.REQUIRED_FIELDS on the backend — the minimum
 * a translator needs before their profile can even enter review. This is
 * independent of the weighted completion below: a profile can satisfy
 * every required field and still be far from 100% complete.
 */
export const BACKEND_REQUIRED_FIELDS = [
  'country',
  'highestEducation',
  'languageTranslationPair',
  'hourlyRate',
];

/**
 * Mirrors TranslatorService.FIELD_WEIGHTS exactly. Weights sum to 100 —
 * filling a field always moves the overall percentage by this fixed
 * amount, regardless of what else is filled. CV (12) and ID proof (10)
 * carry the two largest single weights.
 */
export const FIELD_WEIGHTS = {
  country: 8,
  highestEducation: 7,
  areaOfStudy: 5,
  subjectOfExpertise: 6,
  languageTranslationPair: 8,
  hourlyRate: 8,
  workingDuringWeekends: 4,
  personalExperience: 7,
  translationAgencies: 5,
  phoneNumber: 5,
  cvResumeUrl: 12,
  idProofUrl: 10,
  linkedinUrl: 4,
  prozUrl: 4,
  translatorCafeUrl: 4,
  additionalDetails: 3,
};

export const TOTAL_WEIGHT = Object.values(FIELD_WEIGHTS).reduce((sum, w) => sum + w, 0); // 100

/**
 * icon: lucide-react icon component name (imported where rendered)
 * accent: dashboard token suffix — pairs with bg-dashboard-{accent}-bg / text-dashboard-{accent} / border-dashboard-{accent}-border
 * route: adjust to match your router's actual paths
 * fields[].required: true if the backend counts this field toward the
 *   minimum bar for entering review (independent of its completion weight)
 */
export const TRANSLATOR_PROFILE_SECTIONS = [
  {
    id: SECTION_ID.PERSONAL,
    title: 'Personal Details',
    description: 'Where you\'re based and how clients can reach you.',
    icon: 'User',
    accent: 'sky',
    route: '/translator/profile/personal',
    fields: [
      { key: 'country', label: 'Country', required: true },
      { key: 'phoneNumber', label: 'Phone number' },
    ],
  },
  {
    id: SECTION_ID.EDUCATION,
    title: 'Education & Expertise',
    description: 'Your academic background and subject specialisms.',
    icon: 'GraduationCap',
    accent: 'violet',
    route: '/translator/profile/education',
    fields: [
      { key: 'highestEducation', label: 'Highest education', required: true },
      { key: 'areaOfStudy', label: 'Area of study' },
      { key: 'subjectOfExpertise', label: 'Subjects of expertise' },
    ],
  },
  {
    id: SECTION_ID.LANGUAGES,
    title: 'Languages & Rates',
    description: 'Your translation pair, hourly rate, and availability.',
    icon: 'Languages',
    accent: 'sky',
    route: '/translator/profile/languages',
    fields: [
      { key: 'languageTranslationPair', label: 'Language pair', required: true },
      { key: 'hourlyRate', label: 'Hourly rate', required: true },
      { key: 'workingDuringWeekends', label: 'Weekend availability' },
    ],
  },
  {
    id: SECTION_ID.EXPERIENCE,
    title: 'Experience',
    description: 'Your track record and the agencies you\'ve worked with.',
    icon: 'Briefcase',
    accent: 'amber',
    route: '/translator/profile/experience',
    fields: [
      { key: 'personalExperience', label: 'Personal experience' },
      { key: 'translationAgencies', label: 'Translation agencies' },
    ],
  },
  {
    id: SECTION_ID.DOCUMENTS,
    title: 'CV & Documents',
    description: 'Upload your CV/résumé and a valid ID proof.',
    icon: 'FileText',
    accent: 'coral',
    route: '/translator/profile/documents',
    fields: [
      { key: 'cvResumeUrl', label: 'CV / Résumé' },
      { key: 'idProofUrl', label: 'ID proof' },
    ],
  },
  {
    id: SECTION_ID.LINKS,
    title: 'Professional Links',
    description: 'LinkedIn, ProZ, and TranslatorsCafé profiles.',
    icon: 'Link2',
    accent: 'violet',
    route: '/translator/profile/links',
    fields: [
      { key: 'linkedinUrl', label: 'LinkedIn' },
      { key: 'prozUrl', label: 'ProZ profile' },
      { key: 'translatorCafeUrl', label: 'TranslatorsCafé profile' },
    ],
  },
  {
    id: SECTION_ID.ADDITIONAL,
    title: 'Additional Info',
    description: 'Anything else clients should know about you.',
    icon: 'MessageSquareText',
    accent: 'amber',
    route: '/translator/profile/additional',
    fields: [{ key: 'additionalDetails', label: 'Additional details' }],
  },
];

/** True if any field in this section counts toward the backend's minimum-to-review bar. */
export function sectionHasRequiredFields(section) {
  return section.fields.some((f) => f.required);
}

/** Raw field count across all sections (16) — used for simple "X/16 fields" display copy, not the weighted %. */
export const TOTAL_PROFILE_FIELDS = TRANSLATOR_PROFILE_SECTIONS.reduce(
  (sum, section) => sum + section.fields.length,
  0,
);

/**
 * Computes { completed, total, percentage, missing[] } for one section.
 * `completed`/`total` are raw field counts (for "3 of 4 fields" copy);
 * `percentage` is the WEIGHTED share of that section's own weight
 * budget that's been earned, matching the same maths the backend runs
 * across the whole profile.
 */
export function getSectionCompletion(section, translatorProfile) {
  const profile = translatorProfile || {};
  let completed = 0;
  let earnedWeight = 0;
  let sectionWeight = 0;
  const missing = [];

  section.fields.forEach((field) => {
    const weight = FIELD_WEIGHTS[field.key] ?? 0;
    sectionWeight += weight;
    if (isFilled(profile[field.key])) {
      completed += 1;
      earnedWeight += weight;
    } else {
      missing.push(field.label);
    }
  });

  const total = section.fields.length;
  const percentage = sectionWeight === 0 ? 0 : Math.round((earnedWeight / sectionWeight) * 100);

  return { completed, total, percentage, missing, earnedWeight, sectionWeight };
}

/** Computes completion for every section at once. Returns a map keyed by section id. */
export function getAllSectionCompletions(translatorProfile) {
  return TRANSLATOR_PROFILE_SECTIONS.reduce((acc, section) => {
    acc[section.id] = getSectionCompletion(section, translatorProfile);
    return acc;
  }, {});
}

/**
 * Raw count of filled fields out of TOTAL_PROFILE_FIELDS (unweighted) —
 * purely informational, e.g. for a "9/16 fields" stat card. The actual
 * profile-strength percentage always comes from the weighted maths
 * above (or straight from the API's profileCompletion.percentage).
 */
export function getFilledFieldsCount(translatorProfile) {
  const profile = translatorProfile || {};
  return Object.keys(FIELD_WEIGHTS).filter((key) => isFilled(profile[key])).length;
}

/** Sorted weakest-first by weighted %, used to power a "Finish these next" prompt. */
export function getIncompleteSectionsSorted(translatorProfile) {
  const completions = getAllSectionCompletions(translatorProfile);
  return TRANSLATOR_PROFILE_SECTIONS
    .map((section) => ({ section, completion: completions[section.id] }))
    .filter(({ completion }) => completion.percentage < 100)
    .sort((a, b) => a.completion.percentage - b.completion.percentage);
}