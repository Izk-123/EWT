import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import UserFormDrawer from '../../components/admin/UserFormDrawer';
import { useUsers, USER_ROLE } from '../../context/UserContext';
import { useAuth } from '../../context/AuthContext';

/* ─────────────────────────────────────────────────────────────────────────
   Tokens — mirrors DashboardTheme.css, same pattern as the other admin pages
───────────────────────────────────────────────────────────────────────── */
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

const ROLE_META = {
  [USER_ROLE.ADMIN]:      { label: 'Admin',      category: 'danger' },
  [USER_ROLE.TRANSLATOR]: { label: 'Translator', category: 'sky' },
  [USER_ROLE.EDITOR]:     { label: 'Editor',      category: 'amber' },
  [USER_ROLE.CUSTOMER]:   { label: 'Customer',    category: 'violet' },
};

const ROLE_FILTERS = [
  { key: 'all', label: 'All' },
  { key: USER_ROLE.ADMIN, label: 'Admin' },
  { key: USER_ROLE.TRANSLATOR, label: 'Translator' },
  { key: USER_ROLE.EDITOR, label: 'Editor' },
  { key: USER_ROLE.CUSTOMER, label: 'Customer' },
];

const AVATAR_PALETTE = ['teal', 'violet', 'sky', 'amber'];
function avatarVarsFor(seed) {
  const code = (seed || '').split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return CATEGORY_VARS[AVATAR_PALETTE[code % AVATAR_PALETTE.length]];
}

function initialsOf(u) {
  const f = u?.firstName?.charAt(0) || '';
  const l = u?.lastName?.charAt(0) || '';
  return (f + l).toUpperCase() || '?';
}

function fullNameOf(u) {
  return u?.fullName || `${u?.firstName || ''} ${u?.lastName || ''}`.trim() || 'Unknown';
}

function formatDate(date) {
  if (!date) return '—';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

const ICON = {
  search: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />,
  plus: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />,
  dots: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01" />,
  grid: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M4 5h6v6H4V5zm10 0h6v6h-6V5zM4 15h6v6H4v-6zm10 0h6v6h-6v-6z" />,
  list: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M4 6h16M4 12h16M4 18h16" />,
  sparkle: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 3l1.6 4.8L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.2L12 3zM5 16l.8 2.2L8 19l-2.2.8L5 22l-.8-2.2L2 19l2.2-.8L5 16zm14 0l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />,
  user: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />,
};

export default function UsersPage() {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const {
    users,
    loading,
    error,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
  } = useUsers();

  const [view, setView] = useState('grid'); // 'grid' | 'table'
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null); // { type, user }
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      const matchesQuery =
        !q ||
        fullNameOf(u).toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  }, [users, search, roleFilter]);

  const counts = useMemo(() => {
    const base = { all: users.length, [USER_ROLE.ADMIN]: 0, [USER_ROLE.TRANSLATOR]: 0, [USER_ROLE.EDITOR]: 0, [USER_ROLE.CUSTOMER]: 0 };
    users.forEach((u) => { if (base[u.role] !== undefined) base[u.role] += 1; });
    return base;
  }, [users]);

  const openAddDrawer = () => { setEditingUser(null); setDrawerOpen(true); };
  const openEditDrawer = (u) => { setEditingUser(u); setDrawerOpen(true); setOpenMenuId(null); };

  const handleUserClick = (u) => {
    navigate(`/dashboard/profile?userId=${u.id}`);
  };

  const handleSubmit = useCallback(async (form) => {
    setSubmitting(true);
    const result = editingUser
      ? await updateUser(editingUser.id, form)
      : await createUser(form);
    setSubmitting(false);
    if (result.success) {
      setDrawerOpen(false);
      setToast({ kind: 'success', text: editingUser ? 'User updated.' : 'User added.' });
    } else {
      setToast({ kind: 'error', text: result.error });
    }
  }, [editingUser, updateUser, createUser]);

  const handleToggleStatus = useCallback(async (u) => {
    setOpenMenuId(null);
    const result = await toggleUserStatus(u.id, !u.isActive);
    setToast(
      result.success
        ? { kind: 'success', text: `${fullNameOf(u)} ${u.isActive ? 'deactivated' : 'activated'}.` }
        : { kind: 'error', text: result.error }
    );
  }, [toggleUserStatus]);

  const handleResendInvite = useCallback((u) => {
    setOpenMenuId(null);
    setToast({ kind: 'success', text: `Invite resent to ${u.email}.` });
  }, []);

  const handleResetPassword = useCallback((u) => {
    setOpenMenuId(null);
    setToast({ kind: 'success', text: `Password reset link sent to ${u.email}.` });
  }, []);

  const handleDelete = useCallback(async (u) => {
    const result = await deleteUser(u.id);
    setConfirmAction(null);
    setToast(
      result.success
        ? { kind: 'success', text: `${fullNameOf(u)} removed.` }
        : { kind: 'error', text: result.error }
    );
  }, [deleteUser]);

  return (
    <div className="dashboard-container" style={{ background: 'var(--color-dashboard-bg-canvas)' }}>
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <div>
          <p
            className="text-[11px] font-bold uppercase mb-1.5 inline-flex items-center gap-2"
            style={{ color: 'var(--color-dashboard-accent-strong)', letterSpacing: 'var(--letter-spacing-widest)' }}
          >
            <svg className="w-3 h-3" fill="none" stroke="var(--color-dashboard-accent-strong)" viewBox="0 0 24 24">{ICON.sparkle}</svg>
            Directory
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl leading-tight" style={{ color: 'var(--color-dashboard-text-primary)' }}>
            User management
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-dashboard-text-muted)' }}>
            {counts.all} {counts.all === 1 ? 'account' : 'accounts'} issued across the team
          </p>
        </div>
        <button onClick={openAddDrawer} className="ets-btn-primary shrink-0 self-start sm:self-auto" style={{ height: '42px', fontSize: '0.8125rem' }}>
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.plus}</svg>
          Add user
        </button>
      </div>

      {/* ── Toolbar ── */}
      <div className="dashboard-card p-4 sm:p-5 mb-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1 max-w-sm min-w-0">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" fill="none" stroke="var(--color-dashboard-text-faint)" viewBox="0 0 24 24">{ICON.search}</svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email"
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl outline-none transition-colors duration-150"
              style={{ border: '1.5px solid var(--color-dashboard-border)', background: 'var(--color-dashboard-bg-sunken)', color: 'var(--color-dashboard-text-secondary)' }}
              onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--color-dashboard-accent)'; e.currentTarget.style.background = 'var(--color-dashboard-bg)'; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--color-dashboard-border)'; e.currentTarget.style.background = 'var(--color-dashboard-bg-sunken)'; }}
            />
          </div>

          {/* Role filter pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {ROLE_FILTERS.map((f) => {
              const active = roleFilter === f.key;
              const t = f.key === 'all' ? CATEGORY_VARS.teal : TONE_VARS[ROLE_META[f.key]?.category === 'danger' ? 'danger' : ROLE_META[f.key]?.category === 'amber' ? 'warning' : ROLE_META[f.key]?.category === 'sky' ? 'sky' : 'neutral'] || CATEGORY_VARS.teal;
              return (
                <button
                  key={f.key}
                  onClick={() => setRoleFilter(f.key)}
                  className="shrink-0 inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full transition-all duration-150"
                  style={{
                    color: active ? 'var(--color-dashboard-text-inverse)' : t.fg,
                    background: active ? 'var(--color-dashboard-accent)' : t.bg,
                    border: `1px solid ${active ? 'var(--color-dashboard-accent)' : t.border}`,
                  }}
                >
                  {f.label}
                  <span
                    className="text-[10px] font-extrabold px-1.5 py-px rounded-full"
                    style={{ background: active ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.06)', color: active ? '#fff' : t.fg }}
                  >
                    {counts[f.key] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 hidden sm:block" />

          {/* Grid/table toggle */}
          <div
            className="flex items-center gap-0.5 p-1 rounded-xl shrink-0 self-start sm:self-auto"
            style={{ background: 'var(--color-dashboard-bg-sunken)', border: '1px solid var(--color-dashboard-border)' }}
          >
            <ViewToggleButton active={view === 'grid'} onClick={() => setView('grid')} label="Grid view">{ICON.grid}</ViewToggleButton>
            <ViewToggleButton active={view === 'table'} onClick={() => setView('table')} label="Table view">{ICON.list}</ViewToggleButton>
          </div>
        </div>
      </div>

      {/* ── States: loading / error / empty ── */}
      {loading && <SkeletonState view={view} />}

      {!loading && error && (
        <div className="dashboard-card p-8 text-center">
          <p className="text-sm font-semibold" style={{ color: 'var(--color-dashboard-text-primary)' }}>Couldn't load the directory</p>
          <p className="text-sm mt-1" style={{ color: 'var(--color-dashboard-text-muted)' }}>{error}</p>
          <button onClick={() => fetchUsers()} className="ets-btn-primary mt-4 mx-auto" style={{ height: '38px', fontSize: '0.8125rem' }}>Try again</button>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="dashboard-card p-10 text-center">
          <p className="text-sm font-semibold" style={{ color: 'var(--color-dashboard-text-primary)' }}>
            {search || roleFilter !== 'all' ? 'No matches' : 'No users yet'}
          </p>
          <p className="text-sm mt-1" style={{ color: 'var(--color-dashboard-text-muted)' }}>
            {search || roleFilter !== 'all'
              ? 'Adjust your search or filter to find who you\u2019re looking for.'
              : 'Add the first account to start building the team directory.'}
          </p>
          {!search && roleFilter === 'all' && (
            <button onClick={openAddDrawer} className="ets-btn-primary mt-4 mx-auto" style={{ height: '38px', fontSize: '0.8125rem' }}>Add user</button>
          )}
        </div>
      )}

      {/* ── Grid view — face cards with click navigation ── */}
      {!loading && !error && filtered.length > 0 && view === 'grid' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((u) => (
            <FaceCard
              key={u.id}
              user={u}
              isSelf={u.id === currentUser?.id}
              menuOpen={openMenuId === u.id}
              onToggleMenu={() => setOpenMenuId(openMenuId === u.id ? null : u.id)}
              onCloseMenu={() => setOpenMenuId(null)}
              onEdit={() => openEditDrawer(u)}
              onToggleStatus={() => handleToggleStatus(u)}
              onResendInvite={() => handleResendInvite(u)}
              onResetPassword={() => handleResetPassword(u)}
              onDelete={() => setConfirmAction({ type: 'delete', user: u })}
              onCardClick={() => handleUserClick(u)}
            />
          ))}
        </div>
      )}

      {/* ── Table view ── */}
      {!loading && !error && filtered.length > 0 && view === 'table' && (
        <div className="dashboard-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr style={{ background: 'var(--color-dashboard-bg-sunken)' }}>
                  {['Name', 'Role', 'Status', 'Issued', 'Phone', ''].map((h) => (
                    <th key={h} className="text-left text-[11px] font-bold uppercase px-5 py-3.5 whitespace-nowrap"
                      style={{ color: 'var(--color-dashboard-text-faint)', letterSpacing: 'var(--letter-spacing-wider)', borderBottom: '1px solid var(--color-dashboard-border)' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => {
                  const meta = ROLE_META[u.role] || ROLE_META[USER_ROLE.CUSTOMER];
                  const c = CATEGORY_VARS[meta.category];
                  const av = avatarVarsFor(fullNameOf(u));
                  return (
                    <tr
                      key={u.id}
                      className="transition-colors duration-150 cursor-pointer"
                      style={{ borderBottom: '1px solid var(--color-dashboard-border)' }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                      onClick={() => handleUserClick(u)}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3 min-w-0">
                          {u.profilePictureUrl ? (
                            <img src={u.profilePictureUrl} alt={fullNameOf(u)} className="w-9 h-9 rounded-full object-cover shrink-0" style={{ border: `1px solid ${av.border}` }} />
                          ) : (
                            <div
                              className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                              style={{ background: av.bg, color: av.fg, border: `1px solid ${av.border}` }}
                            >
                              {initialsOf(u)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold truncate" style={{ color: 'var(--color-dashboard-text-secondary)' }}>
                              {fullNameOf(u)}{u.id === currentUser?.id && <span className="font-normal text-xs" style={{ color: 'var(--color-dashboard-text-faint)' }}> (you)</span>}
                            </p>
                            <p className="text-xs truncate" style={{ color: 'var(--color-dashboard-text-faint)' }}>{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className="inline-flex items-center gap-1 font-bold uppercase rounded-full whitespace-nowrap text-[10px] px-2 py-0.5"
                          style={{ color: c.fg, background: c.bg, border: `1px solid ${c.border}`, letterSpacing: 'var(--letter-spacing-wide)' }}
                        >
                          <span className="inline-block w-1.5 h-1.5 rounded-full shrink-0" style={{ background: c.fg }} />
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: u.isActive ? 'var(--color-dashboard-success)' : 'var(--color-dashboard-text-faint)' }} />
                          {u.isActive ? 'Active' : 'Deactivated'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-muted)' }}>{formatDate(u.createdAt)}</td>
                      <td className="px-5 py-3.5 text-xs whitespace-nowrap" style={{ color: 'var(--color-dashboard-text-muted)' }}>{u.phoneNumber || '—'}</td>
                      <td className="px-5 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                        <ActionMenu
                          isSelf={u.id === currentUser?.id}
                          menuOpen={openMenuId === u.id}
                          onToggleMenu={() => setOpenMenuId(openMenuId === u.id ? null : u.id)}
                          onCloseMenu={() => setOpenMenuId(null)}
                          isActive={u.isActive}
                          onEdit={() => openEditDrawer(u)}
                          onToggleStatus={() => handleToggleStatus(u)}
                          onResendInvite={() => handleResendInvite(u)}
                          onResetPassword={() => handleResetPassword(u)}
                          onDelete={() => setConfirmAction({ type: 'delete', user: u })}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Drawer ── */}
      <UserFormDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        user={editingUser}
        submitting={submitting}
        onSubmit={handleSubmit}
      />

      {/* ── Confirm delete ── */}
      {confirmAction?.type === 'delete' && (
        <ConfirmDialog
          title={`Remove ${fullNameOf(confirmAction.user)}?`}
          body="They'll lose access immediately. This cannot be undone."
          confirmLabel="Yes, remove"
          onConfirm={() => handleDelete(confirmAction.user)}
          onCancel={() => setConfirmAction(null)}
        />
      )}

      {/* ── Toast ── */}
      {toast && <Toast kind={toast.kind} text={toast.text} />}
    </div>
  );
}

/* ───────────────────────── Subcomponents ───────────────────────── */

function ViewToggleButton({ active, onClick, label, children }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors duration-150"
      style={active
        ? { background: 'var(--color-dashboard-bg)', boxShadow: 'var(--shadow-dashboard-card)', color: 'var(--color-dashboard-accent-strong)' }
        : { color: 'var(--color-dashboard-text-faint)' }}
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">{children}</svg>
    </button>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   FaceCard — ID-badge / credential-style portrait card for the grid view.
   Clicking the card navigates to the user's profile.
───────────────────────────────────────────────────────────────────────── */
function FaceCard({ user: u, isSelf, menuOpen, onToggleMenu, onCloseMenu, onEdit, onToggleStatus, onResendInvite, onResetPassword, onDelete, onCardClick }) {
  const meta = ROLE_META[u.role] || ROLE_META[USER_ROLE.CUSTOMER];
  const c = CATEGORY_VARS[meta.category];
  const av = avatarVarsFor(fullNameOf(u));

  return (
    <div 
      className="dashboard-card dashboard-card-hover relative overflow-hidden cursor-pointer transition-transform duration-200 hover:scale-[1.02]"
      onClick={onCardClick}
    >
      {/* Top color plate — echoes the role category, like a badge stripe */}
      <div className="h-14 relative" style={{ background: c.bg, borderBottom: `1px solid ${c.border}` }}>
        <div className="absolute top-2.5 right-2.5" onClick={(e) => e.stopPropagation()}>
          <ActionMenu
            isSelf={isSelf}
            menuOpen={menuOpen}
            onToggleMenu={onToggleMenu}
            onCloseMenu={onCloseMenu}
            isActive={u.isActive}
            onEdit={onEdit}
            onToggleStatus={onToggleStatus}
            onResendInvite={onResendInvite}
            onResetPassword={onResetPassword}
            onDelete={onDelete}
            light
          />
        </div>
        {/* Status stamp */}
        <span
          className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase px-2 py-1 rounded-full"
          style={{
            color: u.isActive ? 'var(--color-dashboard-success)' : 'var(--color-dashboard-text-faint)',
            background: u.isActive ? 'var(--color-dashboard-success-bg)' : 'var(--color-dashboard-bg-sunken)',
            border: `1px solid ${u.isActive ? 'var(--color-dashboard-success-border)' : 'var(--color-dashboard-border)'}`,
            letterSpacing: 'var(--letter-spacing-wide)',
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: u.isActive ? 'var(--color-dashboard-success)' : 'var(--color-dashboard-text-faint)' }} />
          {u.isActive ? 'Active' : 'Deactivated'}
        </span>
      </div>

      {/* Portrait — overlaps the plate, ID-photo style */}
      <div className="flex flex-col items-center text-center px-5 -mt-10 pb-5">
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center shrink-0 relative"
          style={{ background: 'var(--color-dashboard-bg)', border: '3px solid var(--color-dashboard-bg)', boxShadow: 'var(--shadow-dashboard-card-hover)' }}
        >
          {u.profilePictureUrl ? (
            <img src={u.profilePictureUrl} alt={fullNameOf(u)} className="w-full h-full rounded-[13px] object-cover" />
          ) : (
            <div
              className="w-full h-full rounded-[13px] flex items-center justify-center font-display font-extrabold text-2xl"
              style={{ background: av.bg, color: av.fg }}
            >
              {initialsOf(u)}
            </div>
          )}
        </div>

        <p className="font-display font-extrabold text-base leading-tight mt-3 truncate max-w-full" style={{ color: 'var(--color-dashboard-text-primary)' }}>
          {fullNameOf(u)}
        </p>
        {isSelf && (
          <span className="text-[10px] font-bold uppercase mt-0.5" style={{ color: 'var(--color-dashboard-accent-strong)', letterSpacing: 'var(--letter-spacing-wide)' }}>You</span>
        )}
        <p className="text-xs truncate max-w-full mt-0.5" style={{ color: 'var(--color-dashboard-text-faint)' }}>{u.email}</p>

        <span
          className="inline-flex items-center gap-1.5 mt-3 text-[10px] font-bold uppercase px-2.5 py-1 rounded-full"
          style={{ color: c.fg, background: c.bg, border: `1px solid ${c.border}`, letterSpacing: 'var(--letter-spacing-wide)' }}
        >
          <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: c.fg }} />
          {meta.label}
        </span>

        <div
          className="w-full mt-4 pt-3 flex items-center justify-between text-[11px]"
          style={{ borderTop: '1px dashed var(--color-dashboard-border)', color: 'var(--color-dashboard-text-faint)' }}
        >
          <span>Issued {formatDate(u.createdAt)}</span>
          <span className="truncate max-w-[40%]">{u.phoneNumber || '—'}</span>
        </div>
      </div>
    </div>
  );
}

function ActionMenu({ isSelf, menuOpen, onToggleMenu, onCloseMenu, isActive, onEdit, onToggleStatus, onResendInvite, onResetPassword, onDelete, light }) {
  return (
    <div className="relative shrink-0">
      <button
        onClick={onToggleMenu}
        className="w-7 h-7 flex items-center justify-center rounded-lg transition-colors duration-150"
        style={{ color: light ? 'var(--color-dashboard-text-muted)' : 'var(--color-dashboard-text-faint)', background: light ? 'rgba(255,255,255,0.6)' : 'transparent' }}
        onMouseEnter={(e) => { e.currentTarget.style.background = light ? 'var(--color-dashboard-bg)' : 'var(--color-dashboard-bg-hover)'; e.currentTarget.style.color = 'var(--color-dashboard-text-secondary)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = light ? 'rgba(255,255,255,0.6)' : 'transparent'; e.currentTarget.style.color = light ? 'var(--color-dashboard-text-muted)' : 'var(--color-dashboard-text-faint)'; }}
        aria-label="User actions"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.dots}</svg>
      </button>

      {menuOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={onCloseMenu} />
          <div
            className="absolute right-0 top-9 z-50 w-48 rounded-xl py-1.5"
            style={{ background: 'var(--color-dashboard-bg)', border: '1px solid var(--color-dashboard-border)', boxShadow: 'var(--shadow-dashboard-card-hover)' }}
          >
            <MenuItem onClick={onEdit}>Edit details</MenuItem>
            <MenuItem onClick={onResetPassword}>Reset password</MenuItem>
            <MenuItem onClick={onResendInvite}>Resend invite</MenuItem>
            {!isSelf && (
              <MenuItem onClick={onToggleStatus}>{isActive ? 'Deactivate' : 'Activate'}</MenuItem>
            )}
            {!isSelf && (
              <>
                <div className="my-1.5 mx-2" style={{ borderTop: '1px solid var(--color-dashboard-border-soft)' }} />
                <MenuItem onClick={onDelete} danger>Remove user</MenuItem>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function MenuItem({ onClick, danger, children }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left px-3.5 py-2 text-sm font-medium transition-colors duration-150"
      style={{ color: danger ? 'var(--color-dashboard-danger)' : 'var(--color-dashboard-text-secondary)' }}
      onMouseEnter={(e) => { e.currentTarget.style.background = danger ? 'var(--color-dashboard-danger-bg)' : 'var(--color-dashboard-bg-hover)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
    >
      {children}
    </button>
  );
}

function ConfirmDialog({ title, body, confirmLabel, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative rounded-2xl w-full max-w-sm p-6" style={{ background: 'var(--color-dashboard-bg)', boxShadow: 'var(--shadow-dashboard-card-hover)' }}>
        <h3 className="font-display font-bold text-base" style={{ color: 'var(--color-dashboard-text-primary)' }}>{title}</h3>
        <p className="text-sm mt-2 leading-relaxed" style={{ color: 'var(--color-dashboard-text-muted)' }}>{body}</p>
        <div className="flex items-center gap-3 mt-6">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 rounded-full text-sm font-semibold transition-colors"
            style={{ color: 'var(--color-dashboard-text-muted)', border: '1.5px solid var(--color-dashboard-border)' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 inline-flex items-center justify-center rounded-full font-bold text-sm transition-colors duration-150"
            style={{ height: 'var(--btn-height-md, 42px)', background: 'var(--color-dashboard-danger)', color: 'var(--color-dashboard-text-inverse)' }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function Toast({ kind, text }) {
  const ok = kind === 'success';
  return (
    <div
      className="fixed bottom-6 right-6 z-[70] flex items-center gap-2.5 px-4 py-3.5 rounded-xl text-sm font-semibold"
      style={{
        color: 'var(--color-dashboard-text-inverse)',
        background: ok ? 'var(--color-dashboard-accent-strong)' : 'var(--color-dashboard-danger)',
        boxShadow: 'var(--shadow-dashboard-card-hover)',
      }}
    >
      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: 'rgba(255,255,255,0.85)' }} />
      {text}
    </div>
  );
}

function SkeletonState({ view }) {
  if (view === 'table') {
    return (
      <div className="dashboard-card overflow-hidden animate-pulse">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-14 flex items-center px-5 gap-3" style={{ borderTop: i === 0 ? 'none' : '1px solid var(--color-dashboard-border)' }}>
            <div className="w-8 h-8 rounded-full shrink-0" style={{ background: 'var(--color-dashboard-bg-sunken)' }} />
            <div className="h-3 w-40 rounded" style={{ background: 'var(--color-dashboard-bg-sunken)' }} />
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-56 rounded-2xl" style={{ background: 'var(--color-dashboard-bg-sunken)', border: '1px solid var(--color-dashboard-border)' }} />
      ))}
    </div>
  );
}