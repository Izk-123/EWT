/**
 * Earthwide Translations Ltd — Notifications
 * src/pages/TranslatorPortal/NotificationsPage.jsx
 *
 * Fully themed on DashboardTheme.css tokens.
 * No hardcoded hex values or raw Tailwind palette classes.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Bell, Check, CheckCheck, X, Trash2, Inbox,
  Loader2, RefreshCw, BellOff, BadgeCheck, AlertCircle,
  Megaphone, Mail, MessageCircle,
} from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';

/* ─── Per-type icon + accent config (all dashboard tokens) ─── */
const TYPE_CONFIG = {
  approval: {
    icon: BadgeCheck,
    chip: 'bg-dashboard-success-bg text-dashboard-success border-dashboard-success-border',
    dot:  'bg-dashboard-success',
    label: 'Approved',
  },
  rejection: {
    icon: AlertCircle,
    chip: 'bg-dashboard-danger-bg text-dashboard-danger border-dashboard-danger-border',
    dot:  'bg-dashboard-danger',
    label: 'Needs attention',
  },
  submission_confirmation: {
    icon: Check,
    chip: 'bg-dashboard-success-bg text-dashboard-success border-dashboard-success-border',
    dot:  'bg-dashboard-accent',
    label: 'Profile submitted',
  },
  admin_message: {
    icon: Mail,
    chip: 'bg-dashboard-violet-bg text-dashboard-violet border-dashboard-violet-border',
    dot:  'bg-dashboard-violet',
    label: 'Admin message',
  },
  bulk_announcement: {
    icon: Megaphone,
    chip: 'bg-dashboard-amber-bg text-dashboard-amber border-dashboard-amber-border',
    dot:  'bg-dashboard-amber',
    label: 'Announcement',
  },
  status_change: {
    icon: Bell,
    chip: 'bg-dashboard-sky-bg text-dashboard-sky border-dashboard-sky-border',
    dot:  'bg-dashboard-sky',
    label: 'Status update',
  },
  default: {
    icon: MessageCircle,
    chip: 'bg-dashboard-bg-sunken text-dashboard-text-muted border-dashboard-border',
    dot:  'bg-dashboard-text-faint',
    label: 'Update',
  },
};

function typeConfig(type) {
  return TYPE_CONFIG[type] || TYPE_CONFIG.default;
}

function timeAgo(date) {
  const diff = Date.now() - new Date(date);
  const m = Math.floor(diff / 60000);
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(diff / 86400000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m}m ago`;
  if (h < 24) return `${h}h ago`;
  if (d < 7)  return `${d}d ago`;
  return new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

/* ─── Filter pill ─── */
function FilterPill({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`h-8 px-3.5 rounded-full text-[12.5px] font-bold transition-all ${
        active
          ? 'bg-dashboard-accent text-white shadow-sm'
          : 'bg-dashboard-bg-sunken text-dashboard-text-muted hover:text-dashboard-text-secondary hover:bg-dashboard-border-soft'
      }`}
    >
      {children}
    </button>
  );
}

/* ─── Single notification row ─── */
function NotificationRow({ notification, onRead, onDelete, onClick }) {
  const cfg  = typeConfig(notification.type);
  const Icon = cfg.icon;
  const unread = !notification.isRead;

  return (
    <div
      onClick={() => onClick(notification)}
      className={`group relative flex items-start gap-4 p-4 lg:p-5 rounded-2xl border cursor-pointer transition-all hover:shadow-dashboard-card ${
        unread
          ? 'bg-dashboard-accent-light border-dashboard-accent-border'
          : 'bg-dashboard-bg border-dashboard-border hover:border-dashboard-accent-border'
      }`}
    >
      {/* Unread left accent strip */}
      {unread && (
        <span className="absolute left-0 top-3 bottom-3 w-[3px] rounded-r-full bg-dashboard-accent" />
      )}

      {/* Icon chip */}
      <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${cfg.chip}`}>
        <Icon className="w-[18px] h-[18px]" strokeWidth={2} />
      </span>

      <div className="flex-1 min-w-0">
        {/* Title row */}
        <div className="flex items-start justify-between gap-3">
          <h3 className={`text-[14px] leading-snug ${unread ? 'font-bold text-dashboard-text-primary' : 'font-semibold text-dashboard-text-secondary'}`}>
            {notification.title}
          </h3>
          {/* Delete — visible on hover */}
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(notification.id); }}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-dashboard-text-faint hover:bg-dashboard-danger-bg hover:text-dashboard-danger transition-colors opacity-0 group-hover:opacity-100 shrink-0"
            aria-label="Delete notification"
          >
            <Trash2 className="w-3.5 h-3.5" strokeWidth={2.2} />
          </button>
        </div>

        {/* Message */}
        <p className="text-[13px] text-dashboard-text-secondary mt-1 leading-relaxed whitespace-pre-wrap">
          {notification.message}
        </p>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-2 mt-2.5">
          <span className="font-mono text-[11px] text-dashboard-text-faint">{timeAgo(notification.createdAt)}</span>
          <span className={`inline-flex items-center gap-1 text-[10.5px] font-bold px-2 py-0.5 rounded-full border ${cfg.chip}`}>
            {cfg.label}
          </span>
          {notification.link && (
            <span className="text-[11.5px] font-semibold text-dashboard-accent">View →</span>
          )}
        </div>
      </div>

      {/* Unread dot */}
      {unread && (
        <span className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1.5 ${cfg.dot}`} />
      )}
    </div>
  );
}

/* ─── Main page ─── */
export default function NotificationsPage() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  const {
    notifications, unreadCount, loading,
    markAsRead, markAllAsRead, deleteNotification, deleteAllNotifications, refresh,
  } = useNotifications();

  const filtered = notifications.filter((n) => {
    if (filter === 'unread') return !n.isRead;
    if (filter === 'read')   return  n.isRead;
    return true;
  });

  const handleClick = (n) => {
    if (!n.isRead) markAsRead(n.id);
    if (n.link) navigate(n.link);
  };

  const handleDeleteAll = () => {
    if (confirmDeleteAll) {
      deleteAllNotifications();
      setConfirmDeleteAll(false);
    } else {
      setConfirmDeleteAll(true);
      setTimeout(() => setConfirmDeleteAll(false), 3000);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* ═══ HEADER ═══ */}
      <div className="mb-7">
        <button
          onClick={() => navigate('/translator')}
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-dashboard-text-muted hover:text-dashboard-accent-strong transition-colors mb-5"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2.4} />
          Back to dashboard
        </button>

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-xl bg-dashboard-accent-light flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5 text-dashboard-accent-strong" strokeWidth={2} />
            </span>
            <div>
              <h1 className="font-display font-extrabold text-[24px] lg:text-[28px] text-dashboard-text-primary tracking-tight leading-none">
                Notifications
              </h1>
              <p className="text-[13px] text-dashboard-text-muted mt-1">
                {unreadCount > 0
                  ? `${unreadCount} unread message${unreadCount > 1 ? 's' : ''}`
                  : 'All caught up'}
              </p>
            </div>
          </div>

          {/* Top actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={refresh}
              aria-label="Refresh"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-dashboard-text-muted hover:bg-dashboard-bg-sunken hover:text-dashboard-text-secondary transition-colors"
            >
              <RefreshCw className="w-4 h-4" strokeWidth={2.2} />
            </button>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-[12.5px] font-bold text-dashboard-accent-strong bg-dashboard-accent-light hover:bg-dashboard-accent-soft transition-colors"
              >
                <CheckCheck className="w-3.5 h-3.5" strokeWidth={2.4} />
                Mark all read
              </button>
            )}
            {notifications.length > 0 && (
              <button
                onClick={handleDeleteAll}
                className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-[12.5px] font-bold transition-colors ${
                  confirmDeleteAll
                    ? 'bg-dashboard-danger text-white'
                    : 'text-dashboard-danger bg-dashboard-danger-bg hover:bg-dashboard-danger/10'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={2.2} />
                {confirmDeleteAll ? 'Confirm delete all' : 'Delete all'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ═══ FILTER PILLS ═══ */}
      <div className="flex items-center gap-2 mb-5">
        <FilterPill active={filter === 'all'}    onClick={() => setFilter('all')}>
          All
          {notifications.length > 0 && (
            <span className="ml-1.5 font-mono text-[10px]">{notifications.length}</span>
          )}
        </FilterPill>
        <FilterPill active={filter === 'unread'} onClick={() => setFilter('unread')}>
          Unread
          {unreadCount > 0 && (
            <span className="ml-1.5 font-mono text-[10px]">{unreadCount}</span>
          )}
        </FilterPill>
        <FilterPill active={filter === 'read'}   onClick={() => setFilter('read')}>
          Read
        </FilterPill>
      </div>

      {/* ═══ LIST ═══ */}
      {loading && notifications.length === 0 ? (
        <div className="dashboard-card p-16 flex flex-col items-center justify-center">
          <Loader2 className="w-8 h-8 text-dashboard-accent animate-spin" strokeWidth={2.2} />
          <p className="text-[13.5px] font-semibold text-dashboard-text-secondary mt-4">Loading notifications…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="dashboard-card p-16 flex flex-col items-center justify-center text-center">
          <span className="w-14 h-14 rounded-2xl bg-dashboard-bg-sunken flex items-center justify-center mb-4">
            <BellOff className="w-6 h-6 text-dashboard-text-faint" strokeWidth={1.75} />
          </span>
          <p className="font-display font-bold text-[16px] text-dashboard-text-primary">
            {filter === 'unread' ? 'No unread notifications' : filter === 'read' ? 'No read notifications' : 'No notifications yet'}
          </p>
          <p className="text-[13px] text-dashboard-text-muted mt-1 max-w-xs leading-relaxed">
            {filter === 'all'
              ? "You'll see updates about your application, profile status, and messages from our team here."
              : 'Change the filter above to see other notifications.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((n) => (
            <NotificationRow
              key={n.id}
              notification={n}
              onRead={markAsRead}
              onDelete={deleteNotification}
              onClick={handleClick}
            />
          ))}
        </div>
      )}
    </div>
  );
}