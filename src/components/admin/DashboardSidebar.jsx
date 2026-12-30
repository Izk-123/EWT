import { useState, useEffect } from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useContactMessages } from '../../context/ContactMessageContext';
import { useNotifications } from '../../context/NotificationContext';
import { ChevronDown, ChevronRight } from 'lucide-react';
import LogoIcon from '../../assets/images/LogoIcon.png';

const MENU_ITEMS = [
  {
    to: '/dashboard',
    end: true,
    label: 'Dashboard Summary',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
        d="M12 8c-1.11 0-2.08.402-2.599 1M12 8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M12 16c1.11 0 2.08-.402 2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    ),
  },
];

const NAV_GROUPS = [
  {
    key: 'billing',
    label: 'Billing',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
        d="M9 14H7m2-4H7m10 4h-6m6-4h-6M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z" />
    ),
    defaultOpen: true,
    items: [
      {
        to: '/dashboard/quotations',
        label: 'Quotations',
        icon: (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
            d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        ),
      },
      {
        to: '/dashboard/invoices',
        label: 'Invoices',
        icon: (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
            d="M9 14H7m2-4H7m10 4h-6m6-4h-6M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z" />
        ),
      },
      {
        to: '/dashboard/receipts',
        label: 'Receipts',
        icon: (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
            d="M5.5 2.5h13c.83 0 1.5.67 1.5 1.5v17c0 .83-.67 1.5-1.5 1.5h-13c-.83 0-1.5-.67-1.5-1.5V4c0-.83.67-1.5 1.5-1.5zM8.5 7.5h7M8.5 11.5h7M8.5 15.5h4" />
        ),
      },
      {
        to: '/dashboard/orders',
        label: 'Purchase Orders',
        icon: (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        ),
      },
    ],
  },
  {
    key: 'content',
    label: 'Content',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
        d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
    ),
    defaultOpen: false,
    items: [
      {
        to: '/dashboard/articles',
        label: 'Articles Mgmt',
        icon: (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
            d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
        ),
      },
      {
        to: '/dashboard/announcements',
        label: 'Announcements',
        icon: (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
            d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
        ),
      },
      {
        to: '/dashboard/milestones',
        label: 'Milestones',
        icon: (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        ),
      },
    ],
  },
  {
    key: 'careers',
    label: 'Careers',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
    ),
    defaultOpen: false,
    items: [
      {
        to: '/dashboard/jobs',
        label: 'Job Listings',
        icon: (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        ),
      },
      {
        to: '/dashboard/jobs/applications',
        label: 'Applications',
        icon: (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        ),
      },
    ],
  },
  {
    key: 'people',
    label: 'User Management',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
    ),
    defaultOpen: true,
    items: [
      {
        to: '/dashboard/users',
        label: 'Users',
        icon: (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zm-4 7a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        ),
      },
      {
        to: '/dashboard/translators',
        label: 'Translators',
        icon: (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
            d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
        ),
      },
    ],
  },
];

const PREFERENCE_ITEMS = [
  {
    to: '/dashboard/profile',
    label: 'Profile',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zm-4 7a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    ),
  },
];

const BOTTOM_MENU_ITEMS = [
  {
    to: '/dashboard/inbox',
    end: false,
    label: 'Inbox',
    icon: (
      <>
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="M22 7l-8.97 5.7a1.94 1.94 0 01-2.06 0L2 7" />
      </>
    ),
  },
  {
    to: '/dashboard/notifications',
    end: false,
    label: 'Notifications',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
        d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" />
    ),
  },
];

export default function DashboardSidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { getPendingCount, fetchMessages } = useContactMessages();
  const { unreadCount: notificationUnreadCount, refresh } = useNotifications();
  const [collapsed, setCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState(() =>
    NAV_GROUPS.reduce((acc, g) => ({ ...acc, [g.key]: !!g.defaultOpen }), {})
  );

  useEffect(() => {
    fetchMessages();
    refresh();
  }, [fetchMessages, refresh]);

  const inboxUnreadCount = getPendingCount();

  const handleLogout = () => {
    logout();
    navigate('/login');
    onClose?.();
  };

  const handleBackToHome = async () => {
    if (onClose) onClose();
    await logout();
    navigate('/', { replace: true });
  };

  const toggleGroup = (key) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const activeClass = 'bg-[var(--color-teal-900)] text-white font-semibold shadow-sm';
  const inactiveClass = 'text-slate-500 hover:bg-slate-100 hover:text-slate-800';

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl text-sm transition-all duration-150 ${
      collapsed ? 'justify-center px-0 py-2.5' : 'px-3 py-2.5'
    } ${isActive ? activeClass : inactiveClass}`;

  const subLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
      isActive ? 'bg-teal-50 text-teal-700' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
    }`;

  const renderItem = ({ to, end, label, icon }) => {
    const isInbox = to === '/dashboard/inbox';
    const isNotifications = to === '/dashboard/notifications';
    const count = isInbox ? inboxUnreadCount : isNotifications ? notificationUnreadCount : 0;
    const hasUnread = count > 0;

    return (
      <NavLink key={to} to={to} end={end} className={navLinkClass} onClick={onClose} title={collapsed ? label : undefined}>
        <div className="relative">
          <svg className="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8">
            {icon}
          </svg>
          {hasUnread && (
            <>
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              {!collapsed && (
                <span className="absolute -top-2 -right-4 text-[9px] font-bold text-red-500">
                  {count > 9 ? '9+' : count}
                </span>
              )}
            </>
          )}
        </div>
        {!collapsed && <span className="truncate">{label}</span>}
        {!collapsed && hasUnread && (
          <span className="ml-auto text-[10px] font-bold text-red-500 bg-red-50 px-1.5 py-0.5 rounded-full border border-red-200">
            {count > 9 ? '9+' : count}
          </span>
        )}
      </NavLink>
    );
  };

  const renderSubItem = ({ to, label, icon }) => (
    <NavLink key={to} to={to} className={subLinkClass} onClick={onClose}>
      <svg className="w-[16px] h-[16px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8">
        {icon}
      </svg>
      <span>{label}</span>
    </NavLink>
  );

  const renderGroup = (group) => {
    const isOpen = openGroups[group.key];

    if (collapsed) {
      const first = group.items[0];
      return (
        <NavLink
          key={group.key}
          to={first.to}
          className={navLinkClass}
          onClick={onClose}
          title={group.label}
        >
          <svg className="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8">
            {group.icon}
          </svg>
        </NavLink>
      );
    }

    return (
      <div key={group.key} className="mt-1">
        <button
          onClick={() => toggleGroup(group.key)}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-all duration-150 ${
            isOpen ? 'text-slate-800' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
          }`}
        >
          <span className="flex items-center gap-3">
            <svg className="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8">
              {group.icon}
            </svg>
            <span>{group.label}</span>
          </span>
          {isOpen ? (
            <ChevronDown className="w-4 h-4 text-slate-400" strokeWidth={2} />
          ) : (
            <ChevronRight className="w-4 h-4 text-slate-400" strokeWidth={2} />
          )}
        </button>

        {isOpen && (
          <div className="ml-4 mt-1 space-y-1 border-l-2 border-slate-200 pl-4">
            {group.items.map(renderSubItem)}
          </div>
        )}
      </div>
    );
  };

  const displayName = user?.fullName || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'User';
  const initials = user?.firstName && user?.lastName
    ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()
    : user?.fullName
      ? user.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
      : 'U';

  const sidebarContent = (
    <aside
      className="flex flex-col h-full py-6 overflow-y-auto transition-[width] duration-200"
      style={{
        width: collapsed ? '84px' : '260px',
        backgroundColor: '#ffffff',
        borderRight: '1px solid var(--color-border)',
        paddingInline: collapsed ? '0.75rem' : '1.25rem',
      }}
    >
      <div className={`flex items-center mb-9 ${collapsed ? 'justify-center' : 'justify-between'}`}>
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={LogoIcon}
            alt="Earthwide Translations Logo"
            className="w-9 h-9 rounded-xl shrink-0 object-cover"
          />
          {!collapsed && (
            <div className="min-w-0">
              <p className="font-display font-extrabold text-slate-900 text-sm leading-none truncate">Earthwide</p>
              <p className="text-[var(--color-teal-500)] text-[10px] tracking-widest uppercase mt-0.5">Translations</p>
            </div>
          )}
        </div>

        <button
          onClick={() => setCollapsed((c) => !c)}
          className="hidden lg:flex w-7 h-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors shrink-0"
          style={collapsed ? { position: 'absolute', top: '20px', right: '-12px', background: '#fff', border: '1px solid var(--color-border)' } : {}}
        >
          <svg className={`w-4 h-4 transition-transform duration-200 ${collapsed ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
          </svg>
        </button>

        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <div className="flex-1">
        {!collapsed && (
          <p className="text-xs font-semibold text-slate-400 px-3 mb-2">Menu</p>
        )}
        <nav className="flex flex-col gap-1">
          {MENU_ITEMS.map(renderItem)}
          {NAV_GROUPS.map(renderGroup)}
        </nav>
      </div>

      <div className="mt-6 pt-6" style={{ borderTop: '1px solid var(--color-border)' }}>
        {!collapsed && (
          <p className="text-xs font-semibold text-slate-400 px-3 mb-2">Communications</p>
        )}
        <nav className="flex flex-col gap-1">
          {BOTTOM_MENU_ITEMS.map(renderItem)}
        </nav>
      </div>

      <div className="pt-6" style={{ borderTop: '1px solid var(--color-border)' }}>
        {!collapsed && (
          <p className="text-xs font-semibold text-slate-400 px-3 mb-2">Preference</p>
        )}
        <nav className="flex flex-col gap-1">
          {PREFERENCE_ITEMS.map(renderItem)}
        </nav>

        <button
          onClick={handleBackToHome}
          title={collapsed ? 'Back to Home' : undefined}
          className={`mt-1 flex items-center gap-3 rounded-xl text-sm text-slate-600 transition-all duration-150 hover:bg-slate-100 w-full ${
            collapsed ? 'justify-center px-0 py-2.5' : 'px-3 py-2.5'
          }`}
        >
          <svg className="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8">
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
          </svg>
          {!collapsed && 'Back to Home'}
        </button>

        <button
          onClick={handleLogout}
          title={collapsed ? 'Logout' : undefined}
          className={`mt-1 flex items-center gap-3 rounded-xl text-sm text-red-500 transition-all duration-150 hover:bg-red-50 w-full ${
            collapsed ? 'justify-center px-0 py-2.5' : 'px-3 py-2.5'
          }`}
        >
          <svg className="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8">
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          {!collapsed && 'Logout'}
        </button>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:flex shrink-0 relative" style={{ minHeight: '100vh' }}>
        {sidebarContent}
      </div>

      <div
        className={`lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />
      <div
        className={`lg:hidden fixed top-0 left-0 z-50 h-full transition-transform duration-300 ease-in-out ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ width: '260px' }}
      >
        {sidebarContent}
      </div>
    </>
  );
}