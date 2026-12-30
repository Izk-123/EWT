/**
 * Earthwide Translations Ltd — Shared Profile Form UI
 * src/components/translator_portal/ProfileFormUI.jsx
 */
import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronDown, CircleAlert, Loader2, AlertTriangle, X } from 'lucide-react';

export const ACCENT_CLASSES = {
  sky: { chip: 'bg-dashboard-sky-bg text-dashboard-sky', ring: 'var(--color-dashboard-sky)' },
  violet: { chip: 'bg-dashboard-violet-bg text-dashboard-violet', ring: 'var(--color-dashboard-violet)' },
  amber: { chip: 'bg-dashboard-amber-bg text-dashboard-amber', ring: 'var(--color-dashboard-amber)' },
  coral: { chip: 'bg-dashboard-coral-bg text-dashboard-coral', ring: 'var(--color-dashboard-coral)' },
};

/** Small circular progress indicator used in every section header. */
export function ProgressRing({ percentage, accent = 'sky', size = 44 }) {
  const stroke = 4;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;
  const color = percentage === 100 ? 'var(--color-dashboard-success)' : ACCENT_CLASSES[accent]?.ring || 'var(--color-dashboard-accent)';

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--color-dashboard-border)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 500ms ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="font-mono text-[10px] font-bold text-dashboard-text-primary tabular-nums">{percentage}%</span>
      </div>
    </div>
  );
}

/**
 * Section header shared by every profile form: back link, title/description,
 * and a live completion ring on the right.
 * 
 * @param {Object} props
 * @param {Object} props.section - Section config with title, description, accent
 * @param {React.ElementType} props.Icon - Icon component (kept for compatibility but not rendered)
 * @param {number} props.percentage - Profile completion percentage
 */
export function FormHeader({ section, Icon, percentage }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-1">
      <div className="min-w-0 pt-0.5">
        <h1 className="font-display font-extrabold text-[22px] lg:text-[26px] text-dashboard-text-primary tracking-tight leading-tight">
          {section.title}
        </h1>
        <p className="text-[13px] lg:text-[13.5px] text-dashboard-text-muted mt-1 max-w-md leading-relaxed">
          {section.description}
        </p>
      </div>
      <ProgressRing percentage={percentage} accent={section.accent} />
    </div>
  );
}

/** Back-to-dashboard link, rendered above the header on every section page. */
export function BackLink({ onClick, label = 'Back to dashboard' }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-dashboard-text-muted hover:text-dashboard-accent-strong transition-colors mb-6"
    >
      <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2.4} />
      {label}
    </button>
  );
}

/** Consistent classes for every native select — appearance reset + custom chevron goes alongside it. */
export function selectClasses(hasError) {
  return `w-full h-12 pl-3.5 pr-10 rounded-xl border bg-dashboard-bg-sunken text-[14px] text-dashboard-text-primary outline-none transition-colors appearance-none focus:ring-2 focus:ring-dashboard-accent/20 focus:border-dashboard-accent ${
    hasError ? 'border-dashboard-danger' : 'border-dashboard-border'
  }`;
}

/** Wraps a native <select> with a properly positioned chevron so it doesn't look like an unstyled browser default. */
export function SelectField({ children, ...props }) {
  return (
    <div className="relative">
      <select {...props}>{children}</select>
      <ChevronDown className="w-4 h-4 text-dashboard-text-faint absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={2.2} />
    </div>
  );
}

/**
 * Touch-friendly multi-select: a wrap of toggleable pills instead of a
 * native <select multiple>.
 */
export function PillMultiSelect({ options, values, onChange, error }) {
  const toggle = (option) => {
    const next = values.includes(option) ? values.filter((v) => v !== option) : [...values, option];
    onChange(next);
  };

  return (
    <div>
      <div className={`flex flex-wrap gap-2 p-3.5 rounded-xl border bg-dashboard-bg-sunken ${error ? 'border-dashboard-danger' : 'border-dashboard-border'}`}>
        {options.map((option) => {
          const selected = values.includes(option);
          return (
            <button
              key={option}
              type="button"
              onClick={() => toggle(option)}
              aria-pressed={selected}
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
      <p className="text-[11.5px] text-dashboard-text-faint mt-1.5">
        Tap to select as many as apply. {values.length > 0 && `${values.length} selected.`}
      </p>
    </div>
  );
}

/** Inline error banner shown above the footer on save failure. */
export function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2.5 mt-5 p-3.5 rounded-lg bg-dashboard-danger-bg border border-dashboard-danger-border">
      <CircleAlert className="w-4 h-4 text-dashboard-danger shrink-0 mt-0.5" strokeWidth={2.2} />
      <p className="text-[12.5px] text-dashboard-danger leading-relaxed">{message}</p>
    </div>
  );
}

/**
 * Confirmation Dialog Component
 */
function ConfirmDialog({ isOpen, onConfirm, onCancel, title, message, confirmLabel = 'Leave', cancelLabel = 'Stay' }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
      <div 
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-2xl bg-dashboard-warning-bg flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-dashboard-warning" strokeWidth={2.4} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-[17px] font-extrabold text-dashboard-text-primary">{title}</h3>
            <p className="text-[13.5px] text-dashboard-text-secondary mt-1.5 leading-relaxed">{message}</p>
          </div>
          <button
            onClick={onCancel}
            className="w-8 h-8 rounded-full hover:bg-dashboard-bg-hover flex items-center justify-center text-dashboard-text-muted transition-colors shrink-0"
          >
            <X className="w-4 h-4" strokeWidth={2.4} />
          </button>
        </div>
        <div className="flex items-center gap-3 mt-6">
          <button
            onClick={onCancel}
            className="flex-1 h-11 px-4 rounded-full border-2 border-dashboard-border text-dashboard-text-primary font-bold text-[13px] hover:bg-dashboard-bg-sunken transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 h-11 px-4 rounded-full bg-dashboard-warning text-white font-bold text-[13px] hover:bg-dashboard-warning-hover transition-colors"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Footer for every profile form - with save at the top and confirmation dialog
 */
export function FormFooter({
  saveState,
  isDirty,
  onSave,
  onNext,
  onBack,
  nextLabel,
  backLabel,
}) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  
  const showSaveRow = isDirty || saveState === 'saving' || saveState === 'success' || saveState === 'error';

  const handleNavigate = (action) => {
    if (isDirty && saveState !== 'success') {
      // Show confirmation dialog
      setPendingAction(() => action);
      setShowConfirm(true);
    } else {
      action();
    }
  };

  const handleConfirm = () => {
    setShowConfirm(false);
    if (pendingAction) {
      pendingAction();
      setPendingAction(null);
    }
  };

  const handleCancel = () => {
    setShowConfirm(false);
    setPendingAction(null);
  };

  return (
    <>
      <div className="mt-8 pt-6 border-t border-dashboard-border-soft">
        {/* SAVE ROW - NOW AT THE TOP (immediately visible on mobile) */}
        {showSaveRow && (
          <div className="flex flex-col items-center mb-6 pb-5 border-b border-dashed border-dashboard-border-soft animate-fade-in">
            <button
              onClick={onSave}
              disabled={saveState === 'saving' || (!isDirty && saveState !== 'error')}
              className="inline-flex items-center justify-center gap-2 h-12 px-8 rounded-full bg-dashboard-accent text-white font-display font-bold text-[14px] shadow-teal hover:bg-dashboard-accent-hover hover:shadow-teal-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-dashboard-accent disabled:shadow-none w-full sm:w-auto"
            >
              {saveState === 'saving' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2.5} />
                  Saving…
                </>
              ) : saveState === 'success' ? (
                <>
                  <Check className="w-4 h-4" strokeWidth={3} />
                  Saved!
                </>
              ) : (
                'Save changes'
              )}
            </button>

            <div className="mt-2 h-4 flex items-center">
              {saveState === 'success' && (
                <span className="inline-flex items-center gap-1.5 text-dashboard-success font-bold text-[12.5px]">
                  <Check className="w-3.5 h-3.5" strokeWidth={3} />
                  Changes saved
                </span>
              )}
              {saveState === 'idle' && isDirty && (
                <span className="text-[12.5px] font-semibold text-dashboard-warning">
                  You have unsaved changes
                </span>
              )}
            </div>
          </div>
        )}

        {/* Navigation row: Back (left) / Next (right) - NOW AT THE BOTTOM */}
        <div className="flex items-start justify-between gap-4">
          {onBack ? (
            <div className="flex flex-col items-start">
              <button
                onClick={() => handleNavigate(onBack)}
                className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-white border-2 border-dashboard-border text-dashboard-text-primary font-display font-bold text-[13.5px] hover:bg-dashboard-bg-sunken hover:border-dashboard-accent transition-all"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={2.4} />
                Back
              </button>
              {backLabel && (
                <span className="text-[11px] font-medium text-dashboard-text-faint mt-1.5 ml-1 truncate max-w-[140px]">
                  {backLabel}
                </span>
              )}
            </div>
          ) : (
            <span />
          )}

          {onNext && (
            <div className="flex flex-col items-end">
              <button
                onClick={() => handleNavigate(onNext)}
                className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-white border-2 border-dashboard-border text-dashboard-text-primary font-display font-bold text-[13.5px] hover:bg-dashboard-bg-sunken hover:border-dashboard-accent transition-all"
              >
                Next
                <ArrowRight className="w-4 h-4" strokeWidth={2.4} />
              </button>
              {nextLabel && (
                <span className="text-[11px] font-medium text-dashboard-text-faint mt-1.5 mr-1 truncate max-w-[140px]">
                  {nextLabel}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showConfirm}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
        title="Changes Not Saved"
        message="You have unsaved changes. Are you sure you want to leave? Your changes will be lost."
        confirmLabel="Leave anyway"
        cancelLabel="Stay & Save"
      />
    </>
  );
}