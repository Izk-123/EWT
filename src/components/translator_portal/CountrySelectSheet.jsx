/**
 * Earthwide Translations Ltd — Country Select Sheet
 * src/components/translator_portal/CountrySelectSheet.jsx
 *
 * A dedicated country picker: full-screen sheet on mobile, centered
 * modal on desktop. Search + flag + alphabetical grouping.
 */
import { useEffect, useMemo, useState } from 'react';
import { Search, X, Check } from 'lucide-react';

export default function CountrySelectSheet({ isOpen, onClose, countries, selectedName, onSelect }) {
  const [query, setQuery] = useState('');
  const [mounted, setMounted] = useState(false);

  // Reset search + drive the enter/exit transition whenever the sheet opens.
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      const raf = requestAnimationFrame(() => setMounted(true));
      return () => cancelAnimationFrame(raf);
    }
    setMounted(false);
  }, [isOpen]);

  // Lock background scroll while the sheet is open.
  useEffect(() => {
    if (!isOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, [isOpen]);

  // Close on Escape.
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return countries;
    return countries.filter(
      (c) => c.name.toLowerCase().includes(q) || c.callingCode.replace('+', '').includes(q)
    );
  }, [countries, query]);

  const grouped = useMemo(() => {
    const map = new Map();
    filtered.forEach((c) => {
      const letter = c.name[0].toUpperCase();
      if (!map.has(letter)) map.set(letter, []);
      map.get(letter).push(c);
    });
    return Array.from(map.entries());
  }, [filtered]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity duration-300 ${
          mounted ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Select your country"
        className={`relative w-full sm:max-w-md bg-white sm:rounded-2xl rounded-t-3xl shadow-2xl flex flex-col h-[88vh] sm:h-[78vh] overflow-hidden transition-all duration-300 ease-out ${
          mounted ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
        }`}
      >
        {/* Grab handle (mobile) */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <span className="w-9 h-1.5 rounded-full bg-dashboard-border" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-2 sm:pt-5 pb-3 border-b border-dashboard-border-soft shrink-0">
          <div>
            <h2 className="font-display font-extrabold text-[17px] text-dashboard-text-primary tracking-tight">
              Select your country
            </h2>
            <p className="text-[12px] font-medium text-dashboard-text-muted mt-0.5">
              {filtered.length} {filtered.length === 1 ? 'country' : 'countries'}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full flex items-center justify-center bg-dashboard-bg-sunken hover:bg-dashboard-border-soft transition-colors shrink-0"
          >
            <X className="w-4 h-4 text-dashboard-text-secondary" strokeWidth={2.4} />
          </button>
        </div>

        {/* Search */}
        <div className="px-5 py-3 border-b border-dashboard-border-soft shrink-0">
          <div className="relative">
            <Search
              className="w-4 h-4 text-dashboard-text-faint absolute left-3.5 top-1/2 -translate-y-1/2"
              strokeWidth={2.2}
            />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search country or code…"
              className="w-full h-11 pl-10 pr-4 rounded-xl border-2 border-dashboard-border bg-dashboard-bg-sunken text-[14px] font-medium text-dashboard-text-primary outline-none transition-colors focus:ring-4 focus:ring-dashboard-accent/15 focus:border-dashboard-accent placeholder:text-dashboard-text-faint placeholder:font-normal"
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {grouped.length === 0 && (
            <p className="px-5 py-12 text-center text-[13px] font-medium text-dashboard-text-muted">
              No countries match “{query}”.
            </p>
          )}

          {grouped.map(([letter, items]) => (
            <div key={letter}>
              <div className="sticky top-0 z-10 bg-dashboard-bg-sunken/95 backdrop-blur-sm px-5 py-1.5 text-[11px] font-extrabold text-dashboard-accent-strong tracking-widest">
                {letter}
              </div>
              {items.map((c) => {
                const selected = selectedName === c.name;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => {
                      onSelect(c.name);
                      onClose();
                    }}
                    className={`w-full flex items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-dashboard-bg-sunken ${
                      selected ? 'bg-dashboard-accent-light' : ''
                    }`}
                  >
                    <span className="text-[20px] leading-none w-6 text-center shrink-0">{c.flag}</span>
                    <span className="flex-1 min-w-0 truncate text-[14px] font-semibold text-dashboard-text-primary">
                      {c.name}
                    </span>
                    <span className="font-mono text-[12.5px] font-bold text-dashboard-text-faint shrink-0">
                      {c.callingCode}
                    </span>
                    {selected && (
                      <Check className="w-4 h-4 text-dashboard-accent-strong shrink-0" strokeWidth={2.6} />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}