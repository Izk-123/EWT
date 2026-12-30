import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useContactMessages } from '../../context/ContactMessageContext';
import DashboardSidebar from './DashboardSidebar';

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const { getPendingCount, fetchMessages } = useContactMessages();
  const [search, setSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const pendingCount = getPendingCount();

  const displayName = user?.fullName || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'User';
  const initials = user?.firstName && user?.lastName
    ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()
    : user?.fullName
      ? user.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
      : 'U';

  const roleDisplay = user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Admin';
  const profilePicture = user?.profilePictureUrl || user?.profilePicture || null;

  return (
    <div className="flex" style={{ minHeight: '100vh', background: 'var(--color-slate-50)' }}>
      <DashboardSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-col flex-1 min-w-0">
        <header
          className="flex items-center gap-3 px-4 md:px-6 lg:px-8 shrink-0 sticky top-0 z-30"
          style={{ height: '72px', background: '#ffffff', borderBottom: '1px solid var(--color-border)' }}
        >
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 transition-colors shrink-0"
            aria-label="Open menu"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div className="relative w-full max-w-sm">
            <svg
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
              fill="none" stroke="currentColor" viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search anything"
              className="w-full pl-10 pr-12 py-2.5 text-sm rounded-xl outline-none transition-all duration-150"
              style={{ background: 'var(--color-slate-100)', color: 'var(--color-text-body)', border: '1.5px solid transparent' }}
              onFocus={(e) => { e.target.style.border = '1.5px solid var(--color-teal-400)'; e.target.style.background = '#fff'; }}
              onBlur={(e) => { e.target.style.border = '1.5px solid transparent'; e.target.style.background = 'var(--color-slate-100)'; }}
            />
            <span className="hidden sm:flex absolute right-2.5 top-1/2 -translate-y-1/2 items-center gap-0.5 text-[10px] font-semibold text-slate-400 bg-white border border-slate-200 rounded-md px-1.5 py-0.5">
              ⌘F
            </span>
          </div>

          <div className="flex-1" />

          {/* ── Inbox Envelope Icon ── */}
          <div className="relative shrink-0">
            <button
              onClick={() => setNotifOpen((o) => !o)}
              className="relative w-9 h-9 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
              aria-label="Inbox"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="M22 7l-8.97 5.7a1.94 1.94 0 01-2.06 0L2 7" />
              </svg>
              {pendingCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[9px] font-bold text-white rounded-full bg-red-500">
                  {pendingCount > 9 ? '9+' : pendingCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                <div
                  className="absolute right-0 top-11 z-50 w-72 rounded-xl bg-white shadow-lg py-2"
                  style={{ border: '1px solid var(--color-border)' }}
                >
                  <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-600">Messages</span>
                    <a href="/dashboard/inbox" className="text-xs text-teal-600 hover:underline">View all</a>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {pendingCount > 0 ? (
                      <div className="px-4 py-3 text-sm text-slate-600">
                        {pendingCount} unread message{pendingCount > 1 ? 's' : ''}
                      </div>
                    ) : (
                      <div className="px-4 py-3 text-sm text-slate-400">No unread messages</div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* ── User Avatar ── */}
          <div className="relative shrink-0">
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="flex items-center gap-2.5 pl-1.5 pr-1 py-1 rounded-full hover:bg-slate-100 transition-colors duration-150"
            >
              {profilePicture ? (
                <img
                  src={profilePicture}
                  alt={displayName}
                  className="w-8 h-8 rounded-full object-cover shrink-0"
                />
              ) : (
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                  style={{ background: 'var(--color-teal-600)' }}
                >
                  {initials}
                </div>
              )}
              <div className="hidden md:block text-left leading-tight">
                <p className="text-sm font-semibold text-slate-800">{displayName}</p>
                <p className="text-xs text-slate-400">{roleDisplay}</p>
              </div>
              <svg className="hidden md:block w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                <div
                  className="absolute right-0 top-12 z-50 w-44 rounded-xl bg-white shadow-lg py-1.5"
                  style={{ border: '1px solid var(--color-border)' }}
                >
                  <a href="/dashboard/profile" className="block px-4 py-2 text-sm text-slate-600 hover:bg-slate-50">Profile</a>
                  <button
                    onClick={logout}
                    className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
