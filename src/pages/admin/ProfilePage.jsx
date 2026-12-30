import { useState, useRef, useMemo, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUsers, USER_ROLE } from '../../context/UserContext';

const TONE_VARS = {
  success: { fg: 'var(--color-dashboard-success)', bg: 'var(--color-dashboard-success-bg)', border: 'var(--color-dashboard-success-border)' },
  danger:  { fg: 'var(--color-dashboard-danger)',  bg: 'var(--color-dashboard-danger-bg)',  border: 'var(--color-dashboard-danger-border)' },
  warning: { fg: 'var(--color-dashboard-warning)', bg: 'var(--color-dashboard-warning-bg)', border: 'var(--color-dashboard-warning-border)' },
  neutral: { fg: 'var(--color-dashboard-text-muted)', bg: 'var(--color-dashboard-bg-sunken)', border: 'var(--color-dashboard-border)' },
  sky:     { fg: 'var(--color-dashboard-sky)',     bg: 'var(--color-dashboard-sky-bg)',     border: 'var(--color-dashboard-sky-border)' },
};

const CATEGORY_VARS = {
  teal:   { fg: 'var(--color-dashboard-accent-strong)', bg: 'var(--color-dashboard-accent-light)', border: 'var(--color-dashboard-accent-border)' },
  danger: { fg: 'var(--color-dashboard-danger)', bg: 'var(--color-dashboard-danger-bg)', border: 'var(--color-dashboard-danger-border)' },
  violet: { fg: 'var(--color-dashboard-violet)', bg: 'var(--color-dashboard-violet-bg)', border: 'var(--color-dashboard-violet-border)' },
  sky:    { fg: 'var(--color-dashboard-sky)',    bg: 'var(--color-dashboard-sky-bg)',    border: 'var(--color-dashboard-sky-border)' },
  amber:  { fg: 'var(--color-dashboard-amber)',  bg: 'var(--color-dashboard-amber-bg)',  border: 'var(--color-dashboard-amber-border)' },
};

const ROLE_TONE = {
  [USER_ROLE.ADMIN]:      'danger',
  [USER_ROLE.TRANSLATOR]: 'sky',
  [USER_ROLE.EDITOR]:     'warning',
  [USER_ROLE.CUSTOMER]:   'neutral',
};

const ROLE_CATEGORY = {
  [USER_ROLE.ADMIN]:      'danger',
  [USER_ROLE.TRANSLATOR]: 'sky',
  [USER_ROLE.EDITOR]:     'amber',
  [USER_ROLE.CUSTOMER]:   'violet',
};

const Icon = {
  Pencil: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...p}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
        d="M15.232 5.232l3.536 3.536M9 11l6.232-6.232a1 1 0 011.414 0l2.122 2.122a1 1 0 010 1.414L12.536 14.5 8 16l1.5-4.5L9 11zM4 20h4" />
    </svg>
  ),
  Check: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...p}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M5 13l4 4L19 7" />
    </svg>
  ),
  X: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...p}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  Camera: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...p}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
        d="M3 7h3l1.5-2h7L16 7h3a1 1 0 011 1v10a1 1 0 01-1 1H3a1 1 0 01-1-1V8a1 1 0 011-1z" />
      <circle cx="12" cy="13" r="3.2" strokeWidth="1.8" />
    </svg>
  ),
  Phone: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...p}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
        d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />
    </svg>
  ),
  Calendar: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...p}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
        d="M7 3v3M17 3v3M4 8h16M5 6h14a1 1 0 011 1v12a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1z" />
    </svg>
  ),
  Lock: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...p}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
        d="M7 11V8a5 5 0 0110 0v3m-12 0h14v9H5v-9z" />
    </svg>
  ),
  Globe: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...p}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6"
        d="M3 12h18M12 3a14 14 0 010 18 14 14 0 010-18zM4.5 7.5h15M4.5 16.5h15" />
      <circle cx="12" cy="12" r="9" strokeWidth="1.6" />
    </svg>
  ),
  Users: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...p}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  Plus: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...p}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
    </svg>
  ),
  Trash: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...p}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
        d="M14.74 9l-.346 9m-4.788 0L9.26 9M19.228 5.79l-1.06 14.144A2.25 2.25 0 0115.926 22H8.074a2.25 2.25 0 01-2.242-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .397a48.108 48.108 0 013.478-.397m7.5 0V4.62c0-1.153-.93-2.09-2.083-2.121a51.964 51.964 0 00-3.334 0c-1.153.031-2.083.967-2.083 2.121v.397m7.5 0a48.667 48.667 0 00-7.5 0" />
    </svg>
  ),
  Sparkle: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...p}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
        d="M12 3l1.6 4.8L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.2L12 3zM5 16l.8 2.2L8 19l-2.2.8L5 22l-.8-2.2L2 19l2.2-.8L5 16zm14 0l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />
    </svg>
  ),
};

const AVATAR_PALETTE = ['teal', 'violet', 'sky', 'amber'];
function avatarVarsFor(name) {
  const code = (name || '').split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return CATEGORY_VARS[AVATAR_PALETTE[code % AVATAR_PALETTE.length]];
}

function initialsOfName(first, last) {
  return `${(first?.[0] || '')}${(last?.[0] || '')}`.toUpperCase() || 'U';
}

const fieldInputSty = { border: '1.5px solid var(--color-dashboard-border)', background: 'var(--color-dashboard-bg-sunken)', color: 'var(--color-dashboard-text-secondary)' };
const fieldFocusEvt = {
  onFocus: (e) => { e.currentTarget.style.borderColor = 'var(--color-dashboard-accent)'; e.currentTarget.style.background = 'var(--color-dashboard-bg)'; },
  onBlur:  (e) => { e.currentTarget.style.borderColor = 'var(--color-dashboard-border)'; e.currentTarget.style.background = 'var(--color-dashboard-bg-sunken)'; },
};

function Field({ label, value, editing, name, onChange, type = 'text', placeholder, textarea }) {
  return (
    <div>
      <p className="text-[11px] font-bold uppercase mb-1.5" style={{ color: 'var(--color-dashboard-text-faint)', letterSpacing: 'var(--letter-spacing-wider)' }}>
        {label}
      </p>
      {editing ? (
        textarea ? (
          <textarea
            name={name}
            value={value || ''}
            onChange={onChange}
            placeholder={placeholder}
            rows={3}
            className="w-full text-sm rounded-lg px-3 py-2.5 outline-none resize-none transition-colors duration-150"
            style={fieldInputSty} {...fieldFocusEvt}
          />
        ) : (
          <input
            type={type}
            name={name}
            value={value || ''}
            onChange={onChange}
            placeholder={placeholder}
            className="w-full text-sm rounded-lg px-3 py-2.5 outline-none transition-colors duration-150"
            style={fieldInputSty} {...fieldFocusEvt}
          />
        )
      ) : (
        <p className="text-sm" style={{ color: value ? 'var(--color-dashboard-text-secondary)' : 'var(--color-dashboard-text-faint)' }}>
          {value || '—'}
        </p>
      )}
    </div>
  );
}

function EditableSection({ title, icon, children, editing, onEditToggle, onSave, onCancel, saving }) {
  return (
    <section className="dashboard-card" style={editing ? { boxShadow: 'var(--shadow-dashboard-card-hover)' } : undefined}>
      <div className="flex items-center justify-between px-5 sm:px-6 py-4" style={{ borderBottom: '1px solid var(--color-dashboard-border)' }}>
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'var(--color-dashboard-accent-light)', color: 'var(--color-dashboard-accent-strong)' }}>
            {icon}
          </span>
          <h2 className="font-display font-bold text-[15px]" style={{ color: 'var(--color-dashboard-text-primary)' }}>{title}</h2>
        </div>

        {!editing ? (
          <button
            onClick={onEditToggle}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full transition-colors duration-150"
            style={{ color: 'var(--color-dashboard-accent-strong)' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-accent-light)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
          >
            <Icon.Pencil className="w-3.5 h-3.5" />
            Edit
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={onCancel}
              disabled={saving}
              className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full transition-colors duration-150 disabled:opacity-50"
              style={{ color: 'var(--color-dashboard-text-muted)' }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
            >
              <Icon.X className="w-3.5 h-3.5" />
              Cancel
            </button>
            <button
              onClick={onSave}
              disabled={saving}
              className="ets-btn-primary disabled:opacity-60"
              style={{ height: '32px', fontSize: '0.75rem', paddingInline: '0.875rem' }}
            >
              {saving ? (
                <span className="w-3.5 h-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin" />
              ) : (
                <Icon.Check className="w-3.5 h-3.5" />
              )}
              {saving ? 'Saving' : 'Save changes'}
            </button>
          </div>
        )}
      </div>

      <div className="px-5 sm:px-6 py-5">{children}</div>
    </section>
  );
}

function Toast({ message, tone = 'success', onClose }) {
  if (!message) return null;
  const isError = tone === 'error';
  return (
    <div
      className="fixed bottom-6 right-6 z-[500] flex items-center gap-2.5 px-4 py-3.5 rounded-xl text-sm font-semibold"
      style={{
        color: 'var(--color-dashboard-text-inverse)',
        background: isError ? 'var(--color-dashboard-danger)' : 'var(--color-dashboard-accent-strong)',
        boxShadow: 'var(--shadow-dashboard-card-hover)',
        animation: 'fadeInUp 200ms ease',
      }}
    >
      {isError ? <Icon.X className="w-4 h-4 shrink-0" /> : <Icon.Check className="w-4 h-4 shrink-0" />}
      {message}
      <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100">
        <Icon.X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

function RoleBadge({ role, getRoleDisplay }) {
  const t = TONE_VARS[ROLE_TONE[role] || 'neutral'];
  return (
    <span
      className="inline-flex items-center gap-1 font-bold uppercase rounded-full whitespace-nowrap text-[10px] px-2 py-0.5"
      style={{ color: t.fg, background: t.bg, border: `1px solid ${t.border}`, letterSpacing: 'var(--letter-spacing-wide)' }}
    >
      <span className="inline-block w-1.5 h-1.5 rounded-full shrink-0" style={{ background: t.fg }} />
      {getRoleDisplay(role)}
    </span>
  );
}

function blankNewUser() {
  return { firstName: '', lastName: '', email: '', phoneNumber: '', password: '', role: USER_ROLE.CUSTOMER };
}

function AddUserModal({ onClose, onCreated }) {
  const { createUser, getRoleDisplay } = useUsers();
  const [form, setForm] = useState(blankNewUser());
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState(null);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setErr(null);
    if (!form.firstName.trim() || !form.lastName.trim()) { setErr('First and last name are required.'); return; }
    if (!form.email.trim()) { setErr('Email is required.'); return; }
    if (!form.password || form.password.length < 8) { setErr('Password must be at least 8 characters.'); return; }

    setSubmitting(true);
    const result = await createUser(form);
    setSubmitting(false);
    if (result.success) {
      onCreated(result.data);
      onClose();
    } else {
      setErr(result.error);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <form
          onSubmit={submit}
          className="rounded-2xl w-full max-w-md p-6"
          style={{ background: 'var(--color-dashboard-bg)', boxShadow: 'var(--shadow-dashboard-card-hover)' }}
        >
          <div className="w-11 h-11 rounded-full flex items-center justify-center mb-4" style={{ background: 'var(--color-dashboard-accent-light)' }}>
            <svg className="w-5 h-5" fill="none" stroke="var(--color-dashboard-accent-strong)" viewBox="0 0 24 24">
              <Icon.Users />
            </svg>
          </div>
          <h3 className="font-display font-extrabold text-lg mb-1" style={{ color: 'var(--color-dashboard-text-primary)' }}>Add team member</h3>
          <p className="text-xs mb-5" style={{ color: 'var(--color-dashboard-text-faint)' }}>They'll be able to log in immediately with the password you set.</p>

          <div className="grid grid-cols-2 gap-3.5">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>First name</span>
              <input className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150"
                style={fieldInputSty} {...fieldFocusEvt} value={form.firstName} onChange={set('firstName')} autoFocus />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>Last name</span>
              <input className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150"
                style={fieldInputSty} {...fieldFocusEvt} value={form.lastName} onChange={set('lastName')} />
            </label>
            <label className="flex flex-col gap-1.5 col-span-2">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>Email</span>
              <input type="email" className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150"
                style={fieldInputSty} {...fieldFocusEvt} value={form.email} onChange={set('email')} />
            </label>
            <label className="flex flex-col gap-1.5 col-span-2">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>Phone number</span>
              <input className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150"
                style={fieldInputSty} {...fieldFocusEvt} value={form.phoneNumber} onChange={set('phoneNumber')} placeholder="Optional" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>Role</span>
              <select className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none cursor-pointer transition-colors duration-150"
                style={fieldInputSty} {...fieldFocusEvt} value={form.role} onChange={set('role')}>
                {Object.values(USER_ROLE).map((r) => (
                  <option key={r} value={r}>{getRoleDisplay(r)}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>Password</span>
              <input type="password" className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150"
                style={fieldInputSty} {...fieldFocusEvt} value={form.password} onChange={set('password')} placeholder="Min. 8 characters" />
            </label>
          </div>

          {err && (
            <div className="mt-4 px-3 py-2 rounded-lg text-xs font-medium" style={{ background: 'var(--color-dashboard-danger-bg)', color: 'var(--color-dashboard-danger)', border: '1px solid var(--color-dashboard-danger-border)' }}>
              {err}
            </div>
          )}

          <div className="flex justify-end gap-3 mt-6">
            <button type="button" onClick={onClose}
              className="px-4 py-2.5 rounded-full text-sm font-semibold transition-colors"
              style={{ color: 'var(--color-dashboard-text-muted)' }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}>
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="ets-btn-primary disabled:opacity-60" style={{ height: '42px' }}>
              {submitting ? 'Adding…' : 'Add user'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

function DeleteUserModal({ targetUser, onClose, onConfirm, deleting }) {
  if (!targetUser) return null;
  const name = `${targetUser.firstName || ''} ${targetUser.lastName || ''}`.trim() || targetUser.email;
  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="rounded-2xl w-full max-w-sm p-6" style={{ background: 'var(--color-dashboard-bg)', boxShadow: 'var(--shadow-dashboard-card-hover)' }}>
          <div className="w-11 h-11 rounded-full flex items-center justify-center mb-4" style={{ background: 'var(--color-dashboard-danger-bg)' }}>
            <svg className="w-5 h-5" fill="none" stroke="var(--color-dashboard-danger)" viewBox="0 0 24 24"><Icon.Trash /></svg>
          </div>
          <h3 className="font-display font-extrabold text-lg mb-1" style={{ color: 'var(--color-dashboard-text-primary)' }}>Remove team member?</h3>
          <p className="text-sm mb-6 leading-relaxed" style={{ color: 'var(--color-dashboard-text-muted)' }}>
            <span className="font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>{name}</span> will lose access immediately. This cannot be undone.
          </p>
          <div className="flex justify-end gap-3">
            <button onClick={onClose}
              className="px-4 py-2.5 rounded-full text-sm font-semibold transition-colors"
              style={{ color: 'var(--color-dashboard-text-muted)' }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}>
              Keep them
            </button>
            <button onClick={onConfirm} disabled={deleting}
              className="px-5 py-2.5 rounded-full text-sm font-semibold transition-colors disabled:opacity-60"
              style={{ background: 'var(--color-dashboard-danger)', color: 'var(--color-dashboard-text-inverse)' }}>
              {deleting ? 'Removing…' : 'Yes, remove'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function UserManagementSection({ currentUser, onToast }) {
  const { users, loading, fetchUsers, deleteUser, getRoleDisplay, formatDate } = useUsers();
  const [showAdd, setShowAdd] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const result = await deleteUser(deleteTarget.id);
    setDeleting(false);
    if (result.success) {
      onToast(`${deleteTarget.firstName || deleteTarget.email} removed.`, 'success');
      setDeleteTarget(null);
    } else {
      onToast(result.error, 'error');
    }
  };

  return (
    <section className="dashboard-card overflow-hidden">
      <div className="flex items-center justify-between px-5 sm:px-6 py-4" style={{ borderBottom: '1px solid var(--color-dashboard-border)' }}>
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'var(--color-dashboard-violet-bg)', color: 'var(--color-dashboard-violet)' }}>
            <Icon.Users className="w-3.5 h-3.5" />
          </span>
          <div>
            <h2 className="font-display font-bold text-[15px]" style={{ color: 'var(--color-dashboard-text-primary)' }}>Team members</h2>
            <p className="text-xs" style={{ color: 'var(--color-dashboard-text-faint)' }}>Admin only — add or remove user accounts</p>
          </div>
        </div>
        <button onClick={() => setShowAdd(true)} className="ets-btn-primary" style={{ height: '34px', fontSize: '0.75rem', paddingInline: '0.875rem' }}>
          <Icon.Plus className="w-3.5 h-3.5 shrink-0" />
          Add user
        </button>
      </div>

      {loading && users.length === 0 ? (
        <div className="p-6 space-y-2.5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 rounded-lg animate-pulse" style={{ background: 'var(--color-dashboard-bg-sunken)' }} />
          ))}
        </div>
      ) : users.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-sm" style={{ color: 'var(--color-dashboard-text-muted)' }}>No team members yet.</p>
        </div>
      ) : (
        <>
          <div className="sm:hidden">
            {users.map((u) => {
              const av = avatarVarsFor(`${u.firstName} ${u.lastName}`);
              const isSelf = u.id === currentUser.id;
              return (
                <div key={u.id} className="px-5 py-3.5 flex items-center justify-between gap-3" style={{ borderBottom: '1px solid var(--color-dashboard-border-soft)' }}>
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 font-bold text-[11px]" style={{ background: av.bg, color: av.fg, border: `1px solid ${av.border}` }}>
                      {initialsOfName(u.firstName, u.lastName)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate" style={{ color: 'var(--color-dashboard-text-secondary)' }}>
                        {u.firstName} {u.lastName} {isSelf && <span style={{ color: 'var(--color-dashboard-text-faint)' }}>(you)</span>}
                      </p>
                      <p className="text-xs truncate" style={{ color: 'var(--color-dashboard-text-faint)' }}>{u.email}</p>
                      <div className="mt-1"><RoleBadge role={u.role} getRoleDisplay={getRoleDisplay} /></div>
                    </div>
                  </div>
                  {!isSelf && (
                    <button onClick={() => setDeleteTarget(u)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg shrink-0 transition-colors duration-150"
                      style={{ color: 'var(--color-dashboard-text-faint)' }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-danger-bg)'; e.currentTarget.style.color = 'var(--color-dashboard-danger)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--color-dashboard-text-faint)'; }}>
                      <Icon.Trash className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr style={{ background: 'var(--color-dashboard-bg-sunken)' }}>
                  {['User', 'Email', 'Role', 'Joined', ''].map((h) => (
                    <th key={h} className="text-left text-[11px] font-bold uppercase px-5 py-3 whitespace-nowrap"
                      style={{ color: 'var(--color-dashboard-text-faint)', letterSpacing: 'var(--letter-spacing-wider)', borderBottom: '1px solid var(--color-dashboard-border)' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const av = avatarVarsFor(`${u.firstName} ${u.lastName}`);
                  const isSelf = u.id === currentUser.id;
                  return (
                    <tr key={u.id} className="transition-colors duration-150"
                      style={{ borderBottom: '1px solid var(--color-dashboard-border)' }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-[11px]" style={{ background: av.bg, color: av.fg, border: `1px solid ${av.border}` }}>
                            {initialsOfName(u.firstName, u.lastName)}
                          </div>
                          <p className="font-semibold whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-secondary)' }}>
                            {u.firstName} {u.lastName} {isSelf && <span className="font-normal text-xs" style={{ color: 'var(--color-dashboard-text-faint)' }}>(you)</span>}
                          </p>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-muted)' }}>{u.email}</td>
                      <td className="px-5 py-3.5"><RoleBadge role={u.role} getRoleDisplay={getRoleDisplay} /></td>
                      <td className="px-5 py-3.5 text-xs whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-faint)' }}>{formatDate(u.createdAt)}</td>
                      <td className="px-5 py-3.5">
                        {!isSelf && (
                          <button onClick={() => setDeleteTarget(u)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors duration-150"
                            style={{ color: 'var(--color-dashboard-text-faint)' }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-danger-bg)'; e.currentTarget.style.color = 'var(--color-dashboard-danger)'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--color-dashboard-text-faint)'; }}>
                            <Icon.Trash className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {showAdd && (
        <AddUserModal
          onClose={() => setShowAdd(false)}
          onCreated={(created) => onToast(`${created.firstName || created.email} added.`, 'success')}
        />
      )}
      <DeleteUserModal
        targetUser={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        deleting={deleting}
      />
    </section>
  );
}

export default function ProfilePage() {
  const { user, setUser, getUserInitials } = useAuth();
  const { updateUser, uploadProfilePicture, getRoleDisplay, formatDate, users } = useUsers();
  const fileInputRef = useRef(null);

  const [toast, setToast] = useState(null);
  const showToast = (message, tone = 'success') => {
    setToast({ message, tone });
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => setToast(null), 3200);
  };

  const [avatarUploading, setAvatarUploading] = useState(false);
  const handleAvatarPick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarUploading(true);
    const result = await uploadProfilePicture(user.id, file);
    setAvatarUploading(false);
    if (result.success) {
      setUser(result.data);
      showToast('Profile photo updated');
    } else {
      showToast(result.error, 'error');
    }
    e.target.value = '';
  };

  const [editingAccount, setEditingAccount] = useState(false);
  const [savingAccount, setSavingAccount] = useState(false);
  const [accountDraft, setAccountDraft] = useState({ firstName: '', lastName: '' });

  const openAccountEdit = () => {
    setAccountDraft({ firstName: user?.firstName || '', lastName: user?.lastName || '' });
    setEditingAccount(true);
  };
  const saveAccount = async () => {
    setSavingAccount(true);
    const result = await updateUser(user.id, accountDraft);
    setSavingAccount(false);
    if (result.success) {
      setUser(result.data);
      setEditingAccount(false);
      showToast('Account details saved');
    } else {
      showToast(result.error, 'error');
    }
  };

  const [editingContact, setEditingContact] = useState(false);
  const [savingContact, setSavingContact] = useState(false);
  const [contactDraft, setContactDraft] = useState({ phoneNumber: '', bio: '' });

  const openContactEdit = () => {
    setContactDraft({ phoneNumber: user?.phoneNumber || '', bio: user?.bio || '' });
    setEditingContact(true);
  };
  const saveContact = async () => {
    setSavingContact(true);
    const result = await updateUser(user.id, contactDraft);
    setSavingContact(false);
    if (result.success) {
      setUser(result.data);
      setEditingContact(false);
      showToast('Contact details saved');
    } else {
      showToast(result.error, 'error');
    }
  };

  const [editingSecurity, setEditingSecurity] = useState(false);
  const [savingSecurity, setSavingSecurity] = useState(false);
  const [pwDraft, setPwDraft] = useState({ current: '', next: '', confirm: '' });
  const [pwError, setPwError] = useState('');

  const openSecurityEdit = () => {
    setPwDraft({ current: '', next: '', confirm: '' });
    setPwError('');
    setEditingSecurity(true);
  };
  const saveSecurity = async () => {
    if (!pwDraft.next || pwDraft.next.length < 8) {
      setPwError('New password must be at least 8 characters.');
      return;
    }
    if (pwDraft.next !== pwDraft.confirm) {
      setPwError('Passwords do not match.');
      return;
    }
    setPwError('');
    setSavingSecurity(true);
    const result = await updateUser(user.id, { password: pwDraft.next });
    setSavingSecurity(false);
    if (result.success) {
      setEditingSecurity(false);
      showToast('Password updated');
    } else {
      setPwError(result.error || 'Failed to update password.');
    }
  };

  const isAdmin = user?.role === USER_ROLE.ADMIN;
  const roleStats = useMemo(() => {
    if (!isAdmin || !users?.length) return null;
    const counts = users.reduce((acc, u) => {
      acc[u.role] = (acc[u.role] || 0) + 1;
      return acc;
    }, {});
    return [
      { label: 'Total users', value: users.length, category: 'teal' },
      { label: 'Translators', value: counts[USER_ROLE.TRANSLATOR] || 0, category: 'sky' },
      { label: 'Editors', value: counts[USER_ROLE.EDITOR] || 0, category: 'amber' },
      { label: 'Customers', value: counts[USER_ROLE.CUSTOMER] || 0, category: 'violet' },
    ];
  }, [isAdmin, users]);

  if (!user) {
    return (
      <p className="text-sm" style={{ color: 'var(--color-dashboard-text-muted)' }}>Loading your profile…</p>
    );
  }

  const initials = getUserInitials() || 'U';
  const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Unnamed user';

  return (
    <>
      <style>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @media (prefers-reduced-motion: reduce) {
          .ets-anim-fade { animation: none !important; }
        }
      `}</style>

      <div className="dashboard-container" style={{ background: 'var(--color-dashboard-bg-canvas)' }}>
        <div className="mb-6">
          <p className="text-[11px] font-bold uppercase mb-1.5 inline-flex items-center gap-2" style={{ color: 'var(--color-dashboard-accent-strong)', letterSpacing: 'var(--letter-spacing-widest)' }}>
            <Icon.Sparkle className="w-3 h-3" />
            Account
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl leading-tight" style={{ color: 'var(--color-dashboard-text-primary)' }}>
            Your profile
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-dashboard-text-muted)' }}>
            Manage your identity, contact details, and account security.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6 items-start">

          <div className="lg:sticky lg:top-24 flex flex-col gap-5">
            <div className="dashboard-card p-6 flex flex-col items-center text-center relative overflow-hidden">
              <Icon.Globe
                className="absolute -right-6 -top-6 w-32 h-32 pointer-events-none"
                style={{ color: 'var(--color-dashboard-accent-light)', strokeWidth: 1 }}
              />

              <div className="relative mb-4">
                <div
                  className="w-[104px] h-[104px] rounded-full flex items-center justify-center relative"
                  style={{
                    border: '2.5px solid var(--color-dashboard-accent)',
                    boxShadow: '0 0 0 4px var(--color-dashboard-accent-light)',
                  }}
                >
                  <div
                    className="absolute inset-[5px] rounded-full"
                    style={{ border: '1.5px dashed var(--color-dashboard-accent-border)' }}
                  />
                  {user.profilePictureUrl ? (
                    <img
                      src={user.profilePictureUrl}
                      alt={fullName}
                      className="w-[84px] h-[84px] rounded-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.style.display = 'none';
                        const parent = e.target.parentElement;
                        const fallbackSpan = document.createElement('span');
                        fallbackSpan.className = 'w-[84px] h-[84px] rounded-full flex items-center justify-center font-display font-extrabold text-2xl';
                        fallbackSpan.style.cssText = 'background: var(--color-dashboard-accent-strong); color: var(--color-dashboard-text-inverse)';
                        fallbackSpan.textContent = initials;
                        parent.appendChild(fallbackSpan);
                      }}
                    />
                  ) : (
                    <span
                      className="w-[84px] h-[84px] rounded-full flex items-center justify-center font-display font-extrabold text-2xl"
                      style={{ background: 'var(--color-dashboard-accent-strong)', color: 'var(--color-dashboard-text-inverse)' }}
                    >
                      {initials}
                    </span>
                  )}
                </div>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={avatarUploading}
                  className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-transform hover:scale-105 disabled:opacity-60"
                  style={{ background: 'var(--color-dashboard-accent)', color: 'var(--color-dashboard-text-inverse)', border: '2px solid var(--color-dashboard-bg)' }}
                  aria-label="Change profile photo"
                >
                  {avatarUploading ? (
                    <span className="w-3.5 h-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                  ) : (
                    <Icon.Camera className="w-4 h-4" />
                  )}
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarPick} />
              </div>

              <h2 className="font-display font-extrabold text-lg leading-tight" style={{ color: 'var(--color-dashboard-text-primary)' }}>
                {fullName}
              </h2>
              <p className="text-sm mt-0.5" style={{ color: 'var(--color-dashboard-text-muted)' }}>{user.email}</p>

              <span
                className="inline-flex items-center gap-1.5 mt-3 px-3 py-1 rounded-full text-xs font-bold uppercase"
                style={{
                  background: 'var(--color-dashboard-accent-light)',
                  color: 'var(--color-dashboard-accent-strong)',
                  letterSpacing: 'var(--letter-spacing-wide)',
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--color-dashboard-accent)' }} />
                {getRoleDisplay(user.role)}
              </span>

              <div className="w-full mt-5 pt-4 flex items-center justify-center gap-1.5 text-xs" style={{ borderTop: '1px solid var(--color-dashboard-border)', color: 'var(--color-dashboard-text-muted)' }}>
                <Icon.Calendar className="w-3.5 h-3.5" />
                Member since {formatDate(user.createdAt)}
              </div>
            </div>

            {roleStats && (
              <div className="dashboard-card p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Icon.Users className="w-4 h-4" style={{ color: 'var(--color-dashboard-accent-strong)' }} />
                  <h3 className="font-display font-bold text-xs uppercase" style={{ color: 'var(--color-dashboard-text-muted)', letterSpacing: 'var(--letter-spacing-wide)' }}>
                    Workspace
                  </h3>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {roleStats.map((s) => {
                    const c = CATEGORY_VARS[s.category];
                    return (
                      <div key={s.label} className="rounded-xl px-3 py-2.5" style={{ background: c.bg, border: `1px solid ${c.border}` }}>
                        <p className="font-display font-extrabold text-xl leading-none" style={{ color: c.fg }}>
                          {s.value}
                        </p>
                        <p className="text-[11px] mt-1" style={{ color: 'var(--color-dashboard-text-muted)' }}>{s.label}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-5">

            <EditableSection
              title="Account details"
              icon={<Icon.Pencil className="w-3.5 h-3.5" />}
              editing={editingAccount}
              onEditToggle={openAccountEdit}
              onCancel={() => setEditingAccount(false)}
              onSave={saveAccount}
              saving={savingAccount}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Field
                  label="First name"
                  name="firstName"
                  value={editingAccount ? accountDraft.firstName : user.firstName}
                  editing={editingAccount}
                  onChange={(e) => setAccountDraft((d) => ({ ...d, firstName: e.target.value }))}
                />
                <Field
                  label="Last name"
                  name="lastName"
                  value={editingAccount ? accountDraft.lastName : user.lastName}
                  editing={editingAccount}
                  onChange={(e) => setAccountDraft((d) => ({ ...d, lastName: e.target.value }))}
                />
                <Field label="Email" value={user.email} editing={false} />
                <Field label="Role" value={getRoleDisplay(user.role)} editing={false} />
              </div>
              {!editingAccount && (
                <p className="text-xs mt-3" style={{ color: 'var(--color-dashboard-text-faint)' }}>
                  Email and role are managed by an administrator and can't be changed here.
                </p>
              )}
            </EditableSection>

            <EditableSection
              title="Contact & bio"
              icon={<Icon.Phone className="w-3.5 h-3.5" />}
              editing={editingContact}
              onEditToggle={openContactEdit}
              onCancel={() => setEditingContact(false)}
              onSave={saveContact}
              saving={savingContact}
            >
              <div className="flex flex-col gap-5">
                <Field
                  label="Phone number"
                  name="phoneNumber"
                  type="tel"
                  placeholder="+265 …"
                  value={editingContact ? contactDraft.phoneNumber : user.phoneNumber}
                  editing={editingContact}
                  onChange={(e) => setContactDraft((d) => ({ ...d, phoneNumber: e.target.value }))}
                />
                <Field
                  label="Bio"
                  name="bio"
                  textarea
                  placeholder="A short line about you — visible to your team."
                  value={editingContact ? contactDraft.bio : user.bio}
                  editing={editingContact}
                  onChange={(e) => setContactDraft((d) => ({ ...d, bio: e.target.value }))}
                />
              </div>
            </EditableSection>

            <EditableSection
              title="Security"
              icon={<Icon.Lock className="w-3.5 h-3.5" />}
              editing={editingSecurity}
              onEditToggle={openSecurityEdit}
              onCancel={() => setEditingSecurity(false)}
              onSave={saveSecurity}
              saving={savingSecurity}
            >
              {!editingSecurity ? (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm" style={{ color: 'var(--color-dashboard-text-secondary)' }}>Password</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--color-dashboard-text-faint)' }}>••••••••••••</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-4 max-w-sm">
                  <Field
                    label="Current password"
                    name="current"
                    type="password"
                    editing
                    value={pwDraft.current}
                    onChange={(e) => setPwDraft((d) => ({ ...d, current: e.target.value }))}
                  />
                  <Field
                    label="New password"
                    name="next"
                    type="password"
                    editing
                    value={pwDraft.next}
                    onChange={(e) => setPwDraft((d) => ({ ...d, next: e.target.value }))}
                  />
                  <Field
                    label="Confirm new password"
                    name="confirm"
                    type="password"
                    editing
                    value={pwDraft.confirm}
                    onChange={(e) => setPwDraft((d) => ({ ...d, confirm: e.target.value }))}
                  />
                  {pwError && (
                    <p className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-danger)' }}>{pwError}</p>
                  )}
                </div>
              )}
            </EditableSection>

            {isAdmin && (
              <UserManagementSection currentUser={user} onToast={showToast} />
            )}

          </div>
        </div>
      </div>

      <Toast message={toast?.message} tone={toast?.tone} onClose={() => setToast(null)} />
    </>
  );
}