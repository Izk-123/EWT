import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { GoogleAuthButton } from '../../components/common/GoogleAuthButton';
import logoImage from '../../assets/images/logo.png';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await login(email, password);
    if (result.success) {
      navigate(result.redirectPath || '/');
    }
    setLoading(false);
  };

  const inputBase =
    'w-full px-3.5 py-2.5 rounded-xl border font-body text-[14px] outline-none transition-all duration-200 placeholder:text-dashboard-text-faint disabled:opacity-60 focus:ring-4';

  return (
    <>
      {/* Home link - fixed top left with a small left padding */}
      <div className="fixed top-0 left-0 z-50 w-full bg-white shadow-sm">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 py-3 pl-3 pr-4 text-sm font-medium transition-colors hover:text-teal-600 underline underline-offset-2"
          style={{ color: 'var(--color-dashboard-text-muted)' }}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
          </svg>
          Home
        </Link>
      </div>

      <div
        className="min-h-screen flex items-center justify-center px-4 py-10 sm:px-6 sm:py-12"
        style={{
          background: 'var(--color-dashboard-bg-canvas)',
          paddingTop: '80px',
        }}
      >
        <div className="w-full max-w-[420px]">
          <div
            className="rounded-[12px] overflow-hidden sm:shadow-xl transition-shadow duration-300"
            style={{
              background: '#ffffff',
              border: '1px solid var(--color-dashboard-border)',
              boxShadow: '0 20px 50px rgba(15,52,56,0.10), 0 2px 8px rgba(15,52,56,0.04)',
            }}
          >
            <div className="px-6 pt-8 pb-8 sm:px-10 sm:pt-12 sm:pb-9">
              <div className="flex justify-center mb-6">
                <img src={logoImage} alt="Earthwide Translations" className="w-48 sm:w-64 h-auto object-contain" />
              </div>

              <div className="text-center mb-7">
                <h1 className="font-display font-extrabold text-[20px] sm:text-[22px] text-dashboard-text-primary tracking-tight">
                  Welcome Back
                </h1>
                <p className="text-[13px] sm:text-[13.5px] mt-1.5" style={{ color: 'var(--color-dashboard-text-muted)' }}>
                  Sign in to your account
                </p>
              </div>

              {error && (
                <div
                  className="p-3.5 mb-5 rounded-xl text-[13px] flex items-start gap-2.5"
                  style={{
                    background: 'var(--color-dashboard-danger-bg)',
                    border: '1px solid var(--color-dashboard-danger-border)',
                    color: 'var(--color-dashboard-danger)',
                  }}
                >
                  <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                  </svg>
                  <span>{error}</span>
                </div>
              )}

              <div className="mb-5">
                <GoogleAuthButton
                  text="signin_with"
                  role="translator"
                  redirectPath="/translator"
                  disabled={loading || googleLoading}
                  onLoading={setGoogleLoading}
                />
              </div>

              <div className="flex items-center gap-3 mb-5">
                <span className="flex-1 h-px" style={{ background: 'var(--color-dashboard-border)' }} />
                <span className="text-[11.5px] font-semibold uppercase tracking-wider" style={{ color: 'var(--color-dashboard-text-faint)' }}>
                  Or
                </span>
                <span className="flex-1 h-px" style={{ background: 'var(--color-dashboard-border)' }} />
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="email"
                    className="text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: 'var(--color-dashboard-text-secondary)' }}
                  >
                    Email Address <span style={{ color: 'var(--color-dashboard-danger)' }}>*</span>
                  </label>
                  <div
                    className="flex items-center rounded-xl transition-all duration-200 focus-within:ring-4"
                    style={{
                      border: '1.5px solid var(--color-dashboard-border)',
                      background: 'var(--color-dashboard-bg-sunken)',
                      '--tw-ring-color': 'rgba(42,159,164,0.25)',
                    }}
                  >
                    <span className="pl-3.5 text-dashboard-text-faint">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                      </svg>
                    </span>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      disabled={loading}
                      className="w-full px-3 py-2.5 bg-transparent font-body text-[14px] outline-none placeholder:text-dashboard-text-faint disabled:opacity-60"
                      style={{ color: 'var(--color-dashboard-text-primary)' }}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="password"
                      className="text-[11px] font-bold uppercase tracking-wider"
                      style={{ color: 'var(--color-dashboard-text-secondary)' }}
                    >
                      Password <span style={{ color: 'var(--color-dashboard-danger)' }}>*</span>
                    </label>
                  </div>
                  <div
                    className="flex items-center rounded-xl transition-all duration-200 focus-within:ring-4"
                    style={{
                      border: '1.5px solid var(--color-dashboard-border)',
                      background: 'var(--color-dashboard-bg-sunken)',
                      '--tw-ring-color': 'rgba(42,159,164,0.25)',
                    }}
                  >
                    <span className="pl-3.5 text-dashboard-text-faint">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                      </svg>
                    </span>
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      required
                      disabled={loading}
                      className="w-full px-3 py-2.5 bg-transparent font-body text-[14px] outline-none placeholder:text-dashboard-text-faint disabled:opacity-60"
                      style={{ color: 'var(--color-dashboard-text-primary)' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="pr-3.5 text-dashboard-text-faint hover:text-dashboard-text-secondary transition-colors"
                      tabIndex="-1"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8">
                        {showPassword ? (
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                        ) : (
                          <>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          </>
                        )}
                      </svg>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl font-display font-bold text-white transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed hover:shadow-xl active:scale-[0.98]"
                  style={{
                    height: '50px',
                    fontSize: '0.8125rem',
                    letterSpacing: '0.03em',
                    textTransform: 'uppercase',
                    background: 'var(--color-dashboard-accent)',
                    boxShadow: '0 10px 22px rgba(42,159,164,0.28)',
                  }}
                  onMouseEnter={(e) => { if (!loading) e.currentTarget.style.background = 'var(--color-dashboard-accent-hover)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--color-dashboard-accent)'; }}
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Signing in…
                    </>
                  ) : (
                    'Sign In'
                  )}
                </button>
              </form>

              <p className="text-center text-[13.5px] mt-6" style={{ color: 'var(--color-dashboard-text-muted)' }}>
                Don't have an account?{' '}
                <Link
                  to="/translator/register"
                  className="font-semibold transition-colors hover:underline"
                  style={{ color: 'var(--color-dashboard-accent-strong)' }}
                >
                  Register as a Translator
                </Link>
              </p>
            </div>
          </div>

          <div className="hidden sm:flex mt-6 flex-wrap items-center justify-center gap-3 text-[12px]" style={{ color: 'var(--color-dashboard-text-faint)' }}>
            <span className="flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
              Secure login
            </span>
            <span className="w-px h-3" style={{ background: 'var(--color-dashboard-border)' }} />
            <span className="flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              24/7 support
            </span>
          </div>
        </div>
      </div>
    </>
  );
}