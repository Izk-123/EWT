import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function SessionTimeoutWarning() {
  const { user, logout } = useAuth();
  const [showWarning, setShowWarning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  
  const warningTimerRef = useRef(null);
  const countdownRef = useRef(null);
  const logoutRef = useRef(logout);

  useEffect(() => {
    logoutRef.current = logout;
  }, [logout]);

  useEffect(() => {
    if (!user) {
      if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
      setShowWarning(false);
      return;
    }

    if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);

    warningTimerRef.current = setTimeout(() => {
      setShowWarning(true);
      setTimeLeft(60);

      if (countdownRef.current) clearInterval(countdownRef.current);
      countdownRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            if (countdownRef.current) {
              clearInterval(countdownRef.current);
              countdownRef.current = null;
            }
            logoutRef.current();
            setShowWarning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }, 29 * 60 * 1000);

    return () => {
      if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, [user]);

  const handleStayLoggedIn = () => {
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
    if (warningTimerRef.current) {
      clearTimeout(warningTimerRef.current);
      warningTimerRef.current = null;
    }

    setShowWarning(false);
    
    if (user) {
      warningTimerRef.current = setTimeout(() => {
        setShowWarning(true);
        setTimeLeft(60);
        
        countdownRef.current = setInterval(() => {
          setTimeLeft((prev) => {
            if (prev <= 1) {
              if (countdownRef.current) {
                clearInterval(countdownRef.current);
                countdownRef.current = null;
              }
              logoutRef.current();
              setShowWarning(false);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }, 29 * 60 * 1000);
    }
  };

  if (!showWarning) return null;

  return (
    <div 
      className="fixed bottom-4 right-4 z-50 p-4 rounded-lg shadow-xl max-w-sm" 
      style={{ background: 'var(--color-brand)', color: 'white' }}
      onClick={handleStayLoggedIn}
    >
      <h3 className="font-bold text-sm">⏰ Session Expiring Soon</h3>
      <p className="text-sm mt-1 opacity-90">
        Your session will expire in <strong>{timeLeft}</strong> seconds.
      </p>
      <p className="text-xs mt-0.5 opacity-75">
        Click anywhere to stay logged in.
      </p>
      <button
        onClick={(e) => {
          e.stopPropagation();
          handleStayLoggedIn();
        }}
        className="mt-3 px-4 py-1.5 rounded text-sm font-bold transition-colors hover:opacity-90"
        style={{ background: 'white', color: 'var(--color-brand)' }}
      >
        Stay Logged In
      </button>
    </div>
  );
}