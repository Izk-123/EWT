import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Check,
  CheckCheck,
  X,
  Trash2,
  Loader2,
  RefreshCw,
  BellOff,
  Inbox,
  Mail,
  Megaphone,
  BadgeCheck,
  AlertCircle,
  MessageCircle,
  ArrowLeft,
} from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';

const TYPE_CONFIG = {
  approval: {
    icon: BadgeCheck,
    bg: 'bg-dashboard-success-bg',
    text: 'text-dashboard-success',
    border: 'border-dashboard-success-border',
    dot: 'bg-dashboard-success',
    label: 'Approved',
  },
  rejection: {
    icon: AlertCircle,
    bg: 'bg-dashboard-danger-bg',
    text: 'text-dashboard-danger',
    border: 'border-dashboard-danger-border',
    dot: 'bg-dashboard-danger',
    label: 'Rejected',
  },
  submission_confirmation: {
    icon: Check,
    bg: 'bg-dashboard-accent-light',
    text: 'text-dashboard-accent-strong',
    border: 'border-dashboard-accent-border',
    dot: 'bg-dashboard-accent',
    label: 'Submitted',
  },
  admin_message: {
    icon: Mail,
    bg: 'bg-dashboard-violet-bg',
    text: 'text-dashboard-violet',
    border: 'border-dashboard-violet-border',
    dot: 'bg-dashboard-violet',
    label: 'Admin',
  },
  bulk_announcement: {
    icon: Megaphone,
    bg: 'bg-dashboard-amber-bg',
    text: 'text-dashboard-amber',
    border: 'border-dashboard-amber-border',
    dot: 'bg-dashboard-amber',
    label: 'Announcement',
  },
  status_change: {
    icon: Bell,
    bg: 'bg-dashboard-sky-bg',
    text: 'text-dashboard-sky',
    border: 'border-dashboard-sky-border',
    dot: 'bg-dashboard-sky',
    label: 'Status',
  },
  job_application: {
    icon: Inbox,
    bg: 'bg-dashboard-success-bg',
    text: 'text-dashboard-success',
    border: 'border-dashboard-success-border',
    dot: 'bg-dashboard-success',
    label: 'Application',
  },
  job_status_update: {
    icon: Bell,
    bg: 'bg-dashboard-sky-bg',
    text: 'text-dashboard-sky',
    border: 'border-dashboard-sky-border',
    dot: 'bg-dashboard-sky',
    label: 'Job Update',
  },
  default: {
    icon: MessageCircle,
    bg: 'bg-dashboard-bg-sunken',
    text: 'text-dashboard-text-muted',
    border: 'border-dashboard-border',
    dot: 'bg-dashboard-text-faint',
    label: 'Update',
  },
};

function getTypeConfig(type) {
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
  if (d < 7) return `${d}d ago`;
  return new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function FilterPill({ active, onClick, children, count }) {
  return (
    <button
      onClick={onClick}
      className={`h-8 px-3.5 rounded-full text-[12.5px] font-bold transition-all inline-flex items-center gap-1.5 ${
        active
          ? 'bg-dashboard-accent text-white shadow-sm'
          : 'bg-dashboard-bg-sunken text-dashboard-text-muted hover:text-dashboard-text-secondary hover:bg-dashboard-border-soft'
      }`}
    >
      {children}
      {count !== undefined && count > 0 && (
        <span className={`text-[10px] ${active ? 'bg-white/20' : 'bg-dashboard-border-soft'} px-1.5 py-0.5 rounded-full`}>
          {count}
        </span>
      )}
    </button>
  );
}

function NotificationRow({ notification, onRead, onDelete, onClick }) {
  const cfg = getTypeConfig(notification.type);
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
      {unread && (
        <span className="absolute left-0 top-3 bottom-3 w-[3px] rounded-r-full bg-dashboard-accent" />
      )}

      <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
        <Icon className="w-[18px] h-[18px]" strokeWidth={2} />
      </span>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <h3 className={`text-[14px] leading-snug ${unread ? 'font-bold text-dashboard-text-primary' : 'font-semibold text-dashboard-text-secondary'}`}>
            {notification.title}
          </h3>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(notification.id); }}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-dashboard-text-faint hover:bg-dashboard-danger-bg hover:text-dashboard-danger transition-colors opacity-0 group-hover:opacity-100 shrink-0"
            aria-label="Delete notification"
          >
            <Trash2 className="w-3.5 h-3.5" strokeWidth={2.2} />
          </button>
        </div>

        <p className="text-[13px] text-dashboard-text-secondary mt-1 leading-relaxed whitespace-pre-wrap">
          {notification.message}
        </p>

        <div className="flex flex-wrap items-center gap-2 mt-2.5">
          <span className="font-mono text-[11px] text-dashboard-text-faint">{timeAgo(notification.createdAt)}</span>
          <span className={`inline-flex items-center gap-1 text-[10.5px] font-bold px-2 py-0.5 rounded-full border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
            {cfg.label}
          </span>
          {notification.link && (
            <span className="text-[11.5px] font-semibold text-dashboard-accent">View →</span>
          )}
        </div>
      </div>

      {unread && (
        <span className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1.5 ${cfg.dot}`} />
      )}
    </div>
  );
}

export default function AdminNotificationsPage() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications,
    refresh,
  } = useNotifications();

  useEffect(() => {
    refresh();
  }, []);

  const filtered = notifications.filter((n) => {
    if (filter === 'unread') return !n.isRead;
    if (filter === 'read') return n.isRead;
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

  const totalCount = notifications.length;

  return (
    <div className="max-w-3xl mx-auto">
      {/* ── Header ── */}
      <div className="mb-7">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-xl bg-dashboard-accent-light flex items-center justify-center shrink-0 relative">
              <Bell className="w-5 h-5 text-dashboard-accent-strong" strokeWidth={2} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center text-[9px] font-bold text-white rounded-full bg-red-500 px-1">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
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

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={refresh}
              aria-label="Refresh"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-dashboard-text-muted hover:bg-dashboard-bg-sunken hover:text-dashboard-text-secondary transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} strokeWidth={2.2} />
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
            {totalCount > 0 && (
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

      {/* ── Filters ── */}
      <div className="flex items-center gap-2 mb-5">
        <FilterPill active={filter === 'all'} onClick={() => setFilter('all')} count={totalCount}>
          All
        </FilterPill>
        <FilterPill active={filter === 'unread'} onClick={() => setFilter('unread')} count={unreadCount}>
          Unread
        </FilterPill>
        <FilterPill active={filter === 'read'} onClick={() => setFilter('read')} count={totalCount - unreadCount}>
          Read
        </FilterPill>
      </div>

      {/* ── List ── */}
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
              ? 'System notifications and admin messages will appear here.'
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

      {/* ── Footer ── */}
      {totalCount > 0 && (
        <p className="text-center text-xs text-dashboard-text-faint mt-5">
          Showing {filtered.length} of {totalCount} notifications
        </p>
      )}
    </div>
  );
}
