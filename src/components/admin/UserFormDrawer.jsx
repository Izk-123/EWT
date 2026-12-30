import { useState, useEffect, useRef } from 'react';
import { USER_ROLE } from '../../context/UserContext';

/* ── Role → stamp color + label, kept in one place so card, table, and
   drawer preview always agree ── */
const ROLE_META = {
  [USER_ROLE.ADMIN]: { label: 'Admin', ink: 'var(--color-teal-900)' },
  [USER_ROLE.TRANSLATOR]: { label: 'Translator', ink: 'var(--color-teal-700)' },
  [USER_ROLE.EDITOR]: { label: 'Editor', ink: 'var(--color-teal-600)' },
  [USER_ROLE.CUSTOMER]: { label: 'Customer', ink: 'var(--color-slate-600)' },
};

const ROLE_ORDER = [USER_ROLE.ADMIN, USER_ROLE.TRANSLATOR, USER_ROLE.EDITOR, USER_ROLE.CUSTOMER];

const EMPTY_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  phoneNumber: '',
  role: USER_ROLE.CUSTOMER,
  isActive: true,
};

function initialsOf(firstName, lastName) {
  const f = firstName?.charAt(0) || '';
  const l = lastName?.charAt(0) || '';
  return (f + l).toUpperCase() || '?';
}

/**
 * Slide-in drawer for creating or editing a user. Mirrors the geometry and
 * motion of InvoiceFormDrawer / QuotationFormDrawer: right-anchored panel,
 * scrim backdrop, slide transition on the transform axis only.
 *
 * Adds one signature touch specific to this page: a live ID-card preview
 * pinned above the fields, so the admin sees the credential they're
 * issuing take shape as they type — rather than a flat list of inputs.
 */
export default function UserFormDrawer({ open, onClose, user, onSubmit, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [touched, setTouched] = useState({});
  const firstFieldRef = useRef(null);
  const isEdit = Boolean(user?.id);

  useEffect(() => {
    if (open) {
      setForm(
        user
          ? {
              firstName: user.firstName || '',
              lastName: user.lastName || '',
              email: user.email || '',
              phoneNumber: user.phoneNumber || '',
              role: user.role || USER_ROLE.CUSTOMER,
              isActive: user.isActive ?? true,
            }
          : EMPTY_FORM
      );
      setTouched({});
      // Focus the first field once the panel has slid into place.
      const t = setTimeout(() => firstFieldRef.current?.focus(), 320);
      return () => clearTimeout(t);
    }
  }, [open, user]);

  const set = (key) => (e) => {
    const value = e?.target?.type === 'checkbox' ? e.target.checked : e?.target?.value ?? e;
    setForm((f) => ({ ...f, [key]: value }));
  };

  const markTouched = (key) => () => setTouched((t) => ({ ...t, [key]: true }));

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
  const errors = {
    firstName: !form.firstName.trim() && 'First name is required.',
    lastName: !form.lastName.trim() && 'Last name is required.',
    email: !form.email.trim()
      ? 'Email is required.'
      : !emailValid
        ? 'Enter a valid email address.'
        : false,
  };
  const isValid = !errors.firstName && !errors.lastName && !errors.email;

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({ firstName: true, lastName: true, email: true });
    if (!isValid) return;
    onSubmit(form);
  };

  const roleMeta = ROLE_META[form.role] || ROLE_META[USER_ROLE.CUSTOMER];

  return (
    <>
      {/* Scrim */}
      <div
        className={`fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[2px] transition-opacity duration-300 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={`fixed top-0 right-0 z-50 h-full w-full sm:w-[440px] bg-white shadow-2xl transition-transform duration-300 ease-out flex flex-col ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? 'Edit user' : 'Add user'}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-5 shrink-0"
          style={{ borderBottom: '1px solid var(--color-border)' }}
        >
          <div>
            <h2 className="font-display font-extrabold text-lg text-slate-900 leading-tight">
              {isEdit ? 'Edit user' : 'Add user'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {isEdit ? 'Update their details and access.' : 'Issue a new account and set their role.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors duration-150"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto flex flex-col">
          {/* ── Live ID-card preview ── */}
          <div className="px-6 pt-6 pb-2 shrink-0">
            <div
              className="relative rounded-2xl p-4 flex items-center gap-3.5 overflow-hidden"
              style={{
                background: 'var(--color-slate-50)',
                border: '1px solid var(--color-border)',
              }}
            >
              {/* faint corner ticks, echoes the credential motif without being literal */}
              <span
                className="absolute top-2 left-2 w-2.5 h-2.5 border-t-2 border-l-2 rounded-tl-sm"
                style={{ borderColor: 'var(--color-teal-200)' }}
              />
              <span
                className="absolute bottom-2 right-2 w-2.5 h-2.5 border-b-2 border-r-2 rounded-br-sm"
                style={{ borderColor: 'var(--color-teal-200)' }}
              />

              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0 ring-2 ring-white"
                style={{ background: 'var(--color-teal-500)', boxShadow: 'var(--shadow-sm)' }}
              >
                {initialsOf(form.firstName, form.lastName)}
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-display font-bold text-sm text-slate-900 truncate leading-tight">
                  {form.firstName || form.lastName
                    ? `${form.firstName} ${form.lastName}`.trim()
                    : 'New user'}
                </p>
                <p className="text-xs text-slate-400 truncate mt-0.5">{form.email || 'email@earthwide.com'}</p>
              </div>

              <span
                className="text-[10px] font-bold uppercase shrink-0 px-2 py-1 rounded-md"
                style={{
                  color: '#ffffff',
                  background: roleMeta.ink,
                  letterSpacing: 'var(--letter-spacing-wider)',
                  transform: 'rotate(-1deg)',
                }}
              >
                {roleMeta.label}
              </span>
            </div>
          </div>

          {/* ── Fields ── */}
          <div className="px-6 py-5 flex flex-col gap-5">
            <div className="grid grid-cols-2 gap-3">
              <Field label="First name" error={touched.firstName && errors.firstName}>
                <input
                  ref={firstFieldRef}
                  type="text"
                  value={form.firstName}
                  onChange={set('firstName')}
                  onBlur={markTouched('firstName')}
                  placeholder="Amara"
                  className="ets-input"
                />
              </Field>
              <Field label="Last name" error={touched.lastName && errors.lastName}>
                <input
                  type="text"
                  value={form.lastName}
                  onChange={set('lastName')}
                  onBlur={markTouched('lastName')}
                  placeholder="Banda"
                  className="ets-input"
                />
              </Field>
            </div>

            <Field label="Email" error={touched.email && errors.email}>
              <input
                type="email"
                value={form.email}
                onChange={set('email')}
                onBlur={markTouched('email')}
                placeholder="amara@earthwide.com"
                className="ets-input"
              />
            </Field>

            <Field label="Phone number" hint="Optional">
              <input
                type="tel"
                value={form.phoneNumber}
                onChange={set('phoneNumber')}
                placeholder="+265 99 000 0000"
                className="ets-input"
              />
            </Field>

            <Field label="Role">
              <div className="grid grid-cols-2 gap-2">
                {ROLE_ORDER.map((role) => {
                  const meta = ROLE_META[role];
                  const active = form.role === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, role }))}
                      className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150"
                      style={
                        active
                          ? { background: meta.ink, color: '#fff' }
                          : { background: 'var(--color-slate-100)', color: 'var(--color-slate-600)' }
                      }
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ background: active ? '#fff' : meta.ink }}
                      />
                      {meta.label}
                    </button>
                  );
                })}
              </div>
            </Field>

            {isEdit && (
              <Field label="Account status">
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, isActive: !f.isActive }))}
                  className="flex items-center justify-between w-full px-3.5 py-2.5 rounded-xl transition-colors duration-150"
                  style={{ background: 'var(--color-slate-100)' }}
                >
                  <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ background: form.isActive ? 'var(--color-teal-500)' : 'var(--color-slate-400)' }}
                    />
                    {form.isActive ? 'Active' : 'Deactivated'}
                  </span>
                  <span
                    className="relative w-10 h-5.5 rounded-full transition-colors duration-200 shrink-0"
                    style={{
                      background: form.isActive ? 'var(--color-teal-500)' : 'var(--color-slate-300)',
                      height: '22px',
                      width: '38px',
                    }}
                  >
                    <span
                      className="absolute top-0.5 left-0.5 bg-white rounded-full transition-transform duration-200"
                      style={{
                        width: '18px',
                        height: '18px',
                        transform: form.isActive ? 'translateX(16px)' : 'translateX(0)',
                      }}
                    />
                  </span>
                </button>
              </Field>
            )}
          </div>

          {/* ── Footer actions ── */}
          <div
            className="mt-auto px-6 py-4 flex items-center gap-3 shrink-0"
            style={{ borderTop: '1px solid var(--color-border)' }}
          >
            <button type="button" onClick={onClose} className="ets-btn-ghost flex-1">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="ets-btn-primary flex-1 disabled:opacity-60">
              {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Add user'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

function Field({ label, hint, error, children }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="flex items-baseline justify-between">
        <span className="text-xs font-semibold text-slate-600">{label}</span>
        {hint && !error && <span className="text-[11px] text-slate-400">{hint}</span>}
      </span>
      {children}
      {error && <span className="text-[11px] text-red-500 font-medium">{error}</span>}
    </label>
  );
}