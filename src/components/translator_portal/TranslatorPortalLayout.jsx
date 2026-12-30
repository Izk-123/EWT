/**
 * Earthwide Translations Ltd — Translator Portal Shell
 * src/layouts/TranslatorLayout.jsx
 *
 * Notification bell lives in two places:
 *   Desktop: a NavLink row in the sidebar Overview section, styled to
 *            match all other nav rows, with an unread badge.
 *   Mobile:  a bell icon button in the top bar right-slot (replacing
 *            the plain avatar) so it's always one tap away.
 *
 * The dropdown is a lightweight inline panel that pops below the bell
 * button. Full notification management lives at /translator/notifications.
 */
import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, User, GraduationCap, Languages, Briefcase,
  FileText, Link2, MessageSquareText, LogOut, Menu, X,
  Check, Bell, CheckCheck, Trash2, BellOff, Loader2,
  BadgeCheck, AlertCircle, Megaphone, Mail, MessageCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTranslatorPortal } from '../../context/TranslatorPortalContext';
import { useNotifications } from '../../context/NotificationContext';
import { TRANSLATOR_PROFILE_SECTIONS, getSectionCompletion } from '../../config/translatorProfileSections';
import logoImage from '../../assets/images/LogoIcon.png'; 

const SECTION_ICONS = { User, GraduationCap, Languages, Briefcase, FileText, Link2, MessageSquareText };

/* ─── Notification type config (all dashboard tokens) ─── */
const NOTIF_TYPE = {
  approval:                { Icon: BadgeCheck,     dot: 'bg-dashboard-success',  chip: 'bg-dashboard-success-bg text-dashboard-success' },
  rejection:               { Icon: AlertCircle,    dot: 'bg-dashboard-danger',   chip: 'bg-dashboard-danger-bg text-dashboard-danger'   },
  submission_confirmation: { Icon: Check,          dot: 'bg-dashboard-accent',   chip: 'bg-dashboard-accent-light text-dashboard-accent-strong' },
  admin_message:           { Icon: Mail,           dot: 'bg-dashboard-violet',   chip: 'bg-dashboard-violet-bg text-dashboard-violet'   },
  bulk_announcement:       { Icon: Megaphone,      dot: 'bg-dashboard-amber',    chip: 'bg-dashboard-amber-bg text-dashboard-amber'     },
  status_change:           { Icon: Bell,           dot: 'bg-dashboard-sky',      chip: 'bg-dashboard-sky-bg text-dashboard-sky'         },
  default:                 { Icon: MessageCircle,  dot: 'bg-dashboard-text-faint', chip: 'bg-dashboard-bg-sunken text-dashboard-text-muted' },
};
const notifType = (type) => NOTIF_TYPE[type] || NOTIF_TYPE.default;

function timeAgo(date) {
  const diff = Date.now() - new Date(date);
  const m = Math.floor(diff / 60000);
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(diff / 86400000);
  if (m < 1)  return 'Just now';
  if (m < 60) return `${m}m ago`;
  if (h < 24) return `${h}h ago`;
  if (d < 7)  return `${d}d ago`;
  return new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

/* ─── Bell button + dropdown panel ─── */
function BellButton({ compact = false }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead, deleteNotification, refresh } = useNotifications();

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleNotifClick = (n) => {
    if (!n.isRead) markAsRead(n.id);
    if (n.link) navigate(n.link);
    setOpen(false);
  };

  const preview = notifications.slice(0, 6);

  return (
    <div className="relative" ref={ref}>
      {/* Trigger */}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
        className={`relative flex items-center justify-center rounded-lg transition-colors ${
          compact
            ? 'w-9 h-9 text-dashboard-text-secondary hover:bg-dashboard-bg-hover'
            : 'w-full pl-2.5 pr-3 h-10 gap-3 border-l-2 border-transparent text-[13.5px] font-semibold text-dashboard-text-secondary hover:bg-dashboard-bg-hover'
        }`}
      >
        <Bell className="w-[18px] h-[18px] shrink-0" strokeWidth={2} />
        {!compact && <span className="flex-1 text-left">Notifications</span>}
        {unreadCount > 0 && (
          <span className={`flex items-center justify-center rounded-full bg-dashboard-danger text-white font-bold tabular-nums ${
            compact
              ? 'absolute -top-1 -right-1 min-w-[18px] h-[18px] text-[9px] px-1'
              : 'min-w-[18px] h-[18px] text-[9px] px-1 shrink-0'
          }`}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div
          className={`absolute z-[var(--z-dropdown)] w-[340px] sm:w-[380px] dashboard-card flex flex-col overflow-hidden ${
            compact
              ? 'top-11 right-0'         // mobile top bar: drops down-right
              : 'left-full top-0 ml-2'   // desktop sidebar: flies out to the right
          }`}
          style={{ maxHeight: '480px' }}
        >
          {/* Panel header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-dashboard-border-soft shrink-0">
            <div className="flex items-center gap-2">
              <h3 className="font-display font-bold text-[13.5px] text-dashboard-text-primary">Notifications</h3>
              {loading && <Loader2 className="w-3.5 h-3.5 text-dashboard-text-faint animate-spin" strokeWidth={2.2} />}
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={refresh}
                aria-label="Refresh"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-dashboard-text-faint hover:bg-dashboard-bg-sunken transition-colors"
              >
                <Bell className="w-3.5 h-3.5" strokeWidth={2.2} />
              </button>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="inline-flex items-center gap-1 text-[11.5px] font-bold text-dashboard-accent-strong hover:text-dashboard-accent px-2 py-1 rounded-lg hover:bg-dashboard-accent-light transition-colors"
                >
                  <CheckCheck className="w-3.5 h-3.5" strokeWidth={2.4} />
                  Mark all read
                </button>
              )}
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto">
            {loading && notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <Loader2 className="w-7 h-7 text-dashboard-accent animate-spin mb-3" strokeWidth={2.2} />
                <p className="text-[12.5px] text-dashboard-text-muted">Loading…</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center px-6">
                <BellOff className="w-8 h-8 text-dashboard-text-faint mb-3" strokeWidth={1.75} />
                <p className="font-display font-bold text-[13px] text-dashboard-text-secondary">All caught up</p>
                <p className="text-[11.5px] text-dashboard-text-muted mt-1">No notifications yet</p>
              </div>
            ) : (
              preview.map((n) => {
                const { Icon, dot, chip } = notifType(n.type);
                const unread = !n.isRead;
                return (
                  <div
                    key={n.id}
                    onClick={() => handleNotifClick(n)}
                    className={`group relative flex items-start gap-3 px-4 py-3 cursor-pointer border-b border-dashboard-border-soft last:border-0 transition-colors hover:bg-dashboard-bg-hover ${
                      unread ? 'bg-dashboard-accent-light/50' : ''
                    }`}
                  >
                    {unread && <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-dashboard-accent" />}
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${chip}`}>
                      <Icon className="w-3.5 h-3.5" strokeWidth={2} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className={`text-[12.5px] leading-snug truncate ${unread ? 'font-bold text-dashboard-text-primary' : 'font-semibold text-dashboard-text-secondary'}`}>
                        {n.title}
                      </p>
                      <p className="text-[11.5px] text-dashboard-text-muted mt-0.5 line-clamp-2 leading-relaxed">
                        {n.message}
                      </p>
                      <span className="font-mono text-[10px] text-dashboard-text-faint mt-1 block">{timeAgo(n.createdAt)}</span>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      {unread && <span className={`w-2 h-2 rounded-full ${dot}`} />}
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteNotification(n.id); }}
                        className="w-6 h-6 rounded-lg flex items-center justify-center text-dashboard-text-faint hover:bg-dashboard-danger-bg hover:text-dashboard-danger transition-colors opacity-0 group-hover:opacity-100"
                        aria-label="Delete"
                      >
                        <Trash2 className="w-3 h-3" strokeWidth={2.2} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer: view all */}
          {notifications.length > 0 && (
            <div className="px-4 py-2.5 border-t border-dashboard-border-soft shrink-0">
              <button
                onClick={() => { navigate('/translator/notifications'); setOpen(false); }}
                className="w-full h-9 rounded-lg text-[12.5px] font-bold text-dashboard-accent-strong hover:bg-dashboard-accent-light transition-colors"
              >
                View all notifications {notifications.length > 6 && `(${notifications.length})`}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── Sidebar content (shared desktop + drawer) ─── */
function SidebarContent({ onNavigate }) {
  const { user, logout, getFullName, getUserInitials } = useAuth();
  const { translatorProfile } = useTranslatorPortal();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="flex flex-col h-full">
      {/* Brand with actual logo */}
      <div className="flex items-center gap-2.5 h-[var(--dashboard-topbar-height)] px-5 border-b border-dashboard-border-soft shrink-0">
        <img 
          src={logoImage} 
          alt="Earthwide Translations" 
          className="h-8 w-auto object-contain shrink-0"
        />
        <div className="leading-tight">
          <p className="font-display font-extrabold text-[13px] tracking-tight text-dashboard-text-primary">Earthwide</p>
          <p className="font-mono text-[9.5px] font-semibold tracking-widest text-dashboard-text-muted uppercase">Translator Portal</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-5 px-3 space-y-6">
        {/* Overview */}
        <div>
          <p className="font-mono px-3 mb-2 text-[10px] font-bold tracking-widest text-dashboard-text-faint uppercase">Overview</p>
          <NavLink
            to="/translator"
            end
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 pl-2.5 pr-3 h-10 border-l-2 text-[13.5px] font-semibold transition-colors ${
                isActive
                  ? 'border-teal-500 text-dashboard-accent-strong bg-dashboard-accent-light'
                  : 'border-transparent text-dashboard-text-secondary hover:bg-dashboard-bg-hover'
              }`
            }
          >
            <LayoutDashboard className="w-[18px] h-[18px]" strokeWidth={2} />
            Dashboard
          </NavLink>

          {/* Notifications */}
          <NavLink
            to="/translator/notifications"
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 pl-2.5 pr-3 h-10 border-l-2 text-[13.5px] font-semibold transition-colors mt-0.5 ${
                isActive
                  ? 'border-teal-500 text-dashboard-accent-strong bg-dashboard-accent-light'
                  : 'border-transparent text-dashboard-text-secondary hover:bg-dashboard-bg-hover'
              }`
            }
          >
            <Bell className="w-[18px] h-[18px] shrink-0" strokeWidth={2} />
            <span className="flex-1">Notifications</span>
            {unreadCount > 0 && (
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-dashboard-danger text-white font-bold text-[9px] tabular-nums flex items-center justify-center shrink-0">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </NavLink>
        </div>

        {/* Profile sections */}
        <div>
          <p className="font-mono px-3 mb-2 text-[10px] font-bold tracking-widest text-dashboard-text-faint uppercase">Profile sections</p>
          <div className="space-y-0.5">
            {TRANSLATOR_PROFILE_SECTIONS.map((section) => {
              const Icon = SECTION_ICONS[section.icon];
              const completion = getSectionCompletion(section, translatorProfile);
              const done = completion.percentage === 100;
              return (
                <NavLink
                  key={section.id}
                  to={section.route}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `flex items-center gap-3 pl-2.5 pr-3 h-10 border-l-2 text-[13.5px] font-semibold transition-colors ${
                      isActive
                        ? 'border-teal-500 text-dashboard-accent-strong bg-dashboard-accent-light'
                        : 'border-transparent text-dashboard-text-secondary hover:bg-dashboard-bg-hover'
                    }`
                  }
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={2} />
                  <span className="flex-1 truncate">{section.title}</span>
                  {done ? (
                    <Check className="w-3.5 h-3.5 text-dashboard-success shrink-0" strokeWidth={2.75} />
                  ) : (
                    <span className="font-mono text-[10.5px] font-bold text-dashboard-text-faint tabular-nums shrink-0">
                      {completion.percentage}%
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>
        </div>

        {/* Actions - Submit Profile */}
        <div>
          <p className="font-mono px-3 mb-2 text-[10px] font-bold tracking-widest text-dashboard-text-faint uppercase">Actions</p>
          <NavLink
            to="/translator/submit-profile"
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 pl-2.5 pr-3 h-10 border-l-2 text-[13.5px] font-semibold transition-colors ${
                isActive
                  ? 'border-teal-500 text-dashboard-accent-strong bg-dashboard-accent-light'
                  : 'border-transparent text-dashboard-text-secondary hover:bg-dashboard-bg-hover'
              }`
            }
          >
            <FileText className="w-[18px] h-[18px] shrink-0" strokeWidth={2} />
            <span className="flex-1">Submit Profile</span>
            <span className="text-[10px] font-bold text-dashboard-accent bg-dashboard-accent-light px-2 py-0.5 rounded-full">
              Review
            </span>
          </NavLink>
        </div>
      </nav>

      {/* User card */}
      <div className="border-t border-dashboard-border-soft p-3 shrink-0">
        <div className="flex items-center gap-3 rounded-xl bg-dashboard-bg-sunken p-2.5">
          {user?.profilePictureUrl ? (
            <img src={user.profilePictureUrl} alt="" className="w-9 h-9 rounded-full object-cover shrink-0" />
          ) : (
            <div className="w-9 h-9 rounded-full bg-teal-600 flex items-center justify-center text-white text-[12px] font-bold shrink-0">
              {getUserInitials()}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-bold text-dashboard-text-primary truncate">{getFullName()}</p>
            <p className="text-[11px] text-dashboard-text-muted truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            aria-label="Log out"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-dashboard-text-muted hover:bg-dashboard-danger-bg hover:text-dashboard-danger transition-colors shrink-0"
          >
            <LogOut className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Shell ─── */
export default function TranslatorLayout() {
  const { user, getUserInitials } = useAuth();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => { setDrawerOpen(false); }, [location.pathname]);
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [drawerOpen]);

  return (
    <div className="min-h-screen bg-dashboard-bg-canvas">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-[224px] border-r border-dashboard-border bg-dashboard-bg z-[var(--z-sticky)]">
        <SidebarContent />
      </aside>

      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-[var(--z-sticky)] flex items-center justify-between h-14 px-4 bg-dashboard-bg border-b border-dashboard-border">
        <button
          onClick={() => setDrawerOpen(true)}
          aria-label="Open menu"
          className="w-9 h-9 -ml-1.5 rounded-lg flex items-center justify-center text-dashboard-text-secondary hover:bg-dashboard-bg-hover transition-colors"
        >
          <Menu className="w-5 h-5" strokeWidth={2.25} />
        </button>

        <div className="flex items-center gap-2">
          <img 
            src={logoImage} 
            alt="Earthwide Translations" 
            className="h-7 w-auto object-contain"
          />
          <span className="font-display font-extrabold text-[13px] text-dashboard-text-primary">Earthwide</span>
        </div>

        {/* Bell in mobile top bar — compact mode, dropdown flies down */}
        <BellButton compact />
      </header>

      {/* Mobile drawer backdrop */}
      <div
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
        className={`lg:hidden fixed inset-0 bg-slate-900/40 z-[var(--z-overlay)] transition-opacity duration-300 ${
          drawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Mobile drawer panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className={`lg:hidden fixed inset-y-0 left-0 w-[276px] max-w-[78vw] bg-dashboard-bg z-[var(--z-modal)] shadow-xl transition-transform duration-300 ease-out ${
          drawerOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <button
          onClick={() => setDrawerOpen(false)}
          aria-label="Close menu"
          className="absolute top-3 right-3 w-8 h-8 rounded-lg flex items-center justify-center text-dashboard-text-muted hover:bg-dashboard-bg-hover transition-colors z-10"
        >
          <X className="w-4.5 h-4.5" strokeWidth={2.25} />
        </button>
        <SidebarContent onNavigate={() => setDrawerOpen(false)} />
      </aside>

      {/* Main content */}
      <main className="lg:pl-[224px]">
        <div className="max-w-[var(--dashboard-content-max-width)] mx-auto px-4 py-6 lg:px-10 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}