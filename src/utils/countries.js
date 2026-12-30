/**
 * Earthwide Translations Ltd — Country & Calling Code Data
 * src/utils/countries.js
 *
 * Derived from `countries-list` so we don't hand-maintain country
 * names, dialing codes, or flags.
 */
import { countries } from 'countries-list';

/** Fallback: builds a flag emoji from an ISO-3166-1 alpha-2 code. */
function isoToFlagEmoji(iso) {
  if (!iso || iso.length !== 2) return '';
  return String.fromCodePoint(...[...iso.toUpperCase()].map((c) => 127397 + c.charCodeAt(0)));
}

const ENTRIES = Object.entries(countries)
  .map(([code, c]) => ({
    code,
    name: c.name,
    callingCode: `+${Array.isArray(c.phone) ? c.phone[0] : c.phone}`,
    flag: c.emoji || isoToFlagEmoji(code),
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

/** Full list, alphabetical — used by the custom country picker. */
export const COUNTRY_LIST = ENTRIES;

/** Plain array of names, kept for anything that only needs the list of names. */
export const COUNTRIES = ENTRIES.map((c) => c.name);

/** name -> calling code, e.g. { Malawi: '+265', 'United Kingdom': '+44' } */
export const COUNTRY_CALLING_CODES = ENTRIES.reduce((acc, c) => {
  acc[c.name] = c.callingCode;
  return acc;
}, {});

/** name -> flag emoji */
export const COUNTRY_FLAGS = ENTRIES.reduce((acc, c) => {
  acc[c.name] = c.flag;
  return acc;
}, {});