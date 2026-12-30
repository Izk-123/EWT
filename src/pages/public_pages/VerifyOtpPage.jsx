import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import logoImage from '../../assets/images/logo.png';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function VerifyOtpPage() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendMsg, setResendMsg] = useState('');
  const [timeLeft, setTimeLeft] = useState(0);
  const [isFocused, setIsFocused] = useState(false);
  const inputRefs = useRef([]);
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser } = useAuth();
  const email = location.state?.email || '';

  // Redirect if no email
  useEffect(() => {
    if (!email) {
      navigate('/translator-register');
    }
  }, [email, navigate]);

  // Handle OTP input change
  const handleChange = (index, value) => {
    const newOtp = [...otp];
    // Only allow digits
    const digit = value.replace(/\D/g, '').slice(0, 1);
    newOtp[index] = digit;
    setOtp(newOtp);

    // Auto-advance to next input
    if (digit && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  // Handle keydown – backspace to previous
  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  // Handle paste
  const handlePaste = (e) => {
    e.preventDefault();
    const paste = e.clipboardData.getData('text').replace(/\D/g, '');
    if (paste.length === 6) {
      const digits = paste.split('');
      setOtp(digits);
      // Focus last input
      inputRefs.current[5].focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length !== 6) {
      setError('Please enter all 6 digits');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${API_URL}/auth/verify-otp`, { email, otp: code });
      const { accessToken, user } = response.data;

      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('user', JSON.stringify(user));
      axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      setUser(user);

      navigate('/translator/complete-profile', {
        state: {
          email,
          userId: user.id,
          registrationSuccess: true,
        },
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResendMsg('');
    setError('');
    setLoading(true);

    try {
      await axios.post(`${API_URL}/auth/resend-otp`, { email });
      setResendMsg('A new code has been sent to your email.');
      setTimeLeft(60);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend code.');
    } finally {
      setLoading(false);
    }
  };

  // Countdown timer
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft]);

  // Focus first input on mount
  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 sm:px-6 sm:py-12 relative overflow-hidden" style={{ background: 'var(--color-dashboard-bg-canvas)' }}>
      {/* ── Animated background ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-teal-500/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-teal-300/5 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-teal-500/10 rounded-full animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-teal-400/10 rounded-full animate-pulse" style={{ animationDuration: '6s', animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] border border-teal-300/20 rounded-full animate-pulse" style={{ animationDuration: '4s', animationDelay: '2s' }} />
      </div>

      <div className="w-full max-w-[460px] relative z-10">
        <div className="rounded-[28px] overflow-hidden sm:shadow-xl" style={{ background: '#ffffff', border: '1px solid var(--color-dashboard-border)' }}>
          <div className="px-6 pt-8 pb-8 sm:px-10 sm:pt-12 sm:pb-9">
            {/* Logo */}
            <div className="flex justify-center mb-6">
              <img src={logoImage} alt="Earthwide Translations" className="w-48 sm:w-72 h-auto object-contain" />
            </div>

            {/* Header */}
            <div className="text-center mb-7">
              <div className="flex items-center justify-center gap-3 mb-2">
                <span className="w-8 h-0.5 bg-teal-400/50" />
                <span className="text-teal-500 text-xs font-extrabold tracking-widest uppercase">Secure Access</span>
                <span className="w-8 h-0.5 bg-teal-400/50" />
              </div>
              <h1 className="font-display font-extrabold text-[22px] sm:text-[26px] text-slate-900 tracking-tight">
                Verify Your Identity
              </h1>
              <p className="text-[13px] sm:text-[14px] mt-1.5 text-slate-500">
                Enter the 6‑digit code sent to <strong className="text-teal-600">{email}</strong>
              </p>
            </div>

            {/* Error / Success messages */}
            {error && (
              <div className="p-3.5 mb-5 rounded-xl text-[13px] flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700">
                <span>{error}</span>
              </div>
            )}
            {resendMsg && (
              <div className="p-3.5 mb-5 rounded-xl text-[13px] flex items-start gap-2.5 bg-teal-50 border border-teal-200 text-teal-700">
                <span>{resendMsg}</span>
              </div>
            )}

            {/* OTP Inputs */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="flex justify-center gap-2 sm:gap-3">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    type="text"
                    maxLength="1"
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={handlePaste}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    className="w-12 h-14 sm:w-14 sm:h-16 text-center text-2xl font-bold font-display rounded-xl border-2 outline-none transition-all duration-200"
                    style={{
                      background: 'var(--color-dashboard-bg-sunken)',
                      color: 'var(--color-dashboard-text-primary)',
                      borderColor: digit ? 'var(--color-dashboard-accent)' : 'var(--color-dashboard-border)',
                      boxShadow: digit ? '0 0 0 3px rgba(42,159,164,0.15)' : 'none',
                    }}
                    autoFocus={index === 0}
                    required
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl font-display font-bold text-white transition-all disabled:opacity-60 disabled:cursor-not-allowed hover:shadow-lg relative overflow-hidden group"
                style={{
                  height: '52px',
                  fontSize: '0.8125rem',
                  letterSpacing: '0.03em',
                  textTransform: 'uppercase',
                  background: 'var(--color-dashboard-accent)',
                  boxShadow: '0 10px 22px rgba(42,159,164,0.28)',
                }}
              >
                <span className="relative z-10 flex items-center gap-2">
                  {loading ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Verifying...
                    </>
                  ) : (
                    <>
                      <span>Verify & Unlock</span>
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                    </>
                  )}
                </span>
                <span className="absolute inset-0 bg-white/10 group-hover:translate-x-full transition-transform duration-500" />
              </button>
            </form>

            {/* Resend & Timer */}
            <div className="text-center mt-5">
              <button
                onClick={handleResend}
                disabled={loading || timeLeft > 0}
                className="text-sm font-semibold transition-colors hover:underline disabled:opacity-50 disabled:hover:no-underline"
                style={{ color: 'var(--color-dashboard-accent-strong)' }}
              >
                {timeLeft > 0 ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-4 h-4 animate-spin-slow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeDasharray="60" strokeDashoffset="60" />
                    </svg>
                    Resend in {timeLeft}s
                  </span>
                ) : (
                  'Resend Code'
                )}
              </button>
            </div>

            {/* Login Link */}
            <p className="text-center text-[13.5px] mt-6 text-slate-500">
              <Link to="/login" className="font-semibold transition-colors hover:underline text-teal-600">
                Back to Login
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Additional utility styles */}
      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 2s linear infinite;
        }
        .animate-pulse {
          animation: pulse 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}