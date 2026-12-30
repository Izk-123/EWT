import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotificationDropdown from './NotificationDropdown';
import { FileCheck } from 'lucide-react';
import LogoIcon from '../../assets/images/LogoIcon.png';

export default function TranslatorPortalNavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white border-b" style={{ borderColor: 'var(--color-border)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-8">
            <Link to="/translator" className="flex items-center gap-2.5 font-bold text-lg" style={{ color: 'var(--color-brand)' }}>
              <img
                src={LogoIcon}
                alt="Earthwide Translations"
                className="w-9 h-9 rounded-xl object-cover shrink-0"
              />
              <span>Translator Portal</span>
            </Link>
            <div className="hidden sm:flex gap-6">
              <Link to="/translator" className="text-sm hover:underline" style={{ color: 'var(--color-text-body)' }}>
                Dashboard
              </Link>
              <Link to="/translator/jobs" className="text-sm hover:underline" style={{ color: 'var(--color-text-body)' }}>
                Available Jobs
              </Link>
              <Link to="/translator/my-jobs" className="text-sm hover:underline" style={{ color: 'var(--color-text-body)' }}>
                My Jobs
              </Link>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {/* Submit Profile Link - always visible */}
            <Link
              to="/translator/submit-profile"
              className="hidden sm:flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-full transition-colors"
              style={{
                color: 'var(--color-brand)',
                background: 'var(--color-teal-50)',
                border: '1px solid var(--color-brand)',
              }}
            >
              <FileCheck className="w-4 h-4" strokeWidth={2.2} />
              Submit Profile
            </Link>
            
            <NotificationDropdown />
            
            <span className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
              {user?.firstName} {user?.lastName}
            </span>
            
            <button
              onClick={handleLogout}
              className="text-sm px-4 py-2 rounded-lg transition-colors"
              style={{
                background: 'var(--color-dashboard-danger-bg)',
                color: 'var(--color-dashboard-danger)',
              }}
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}