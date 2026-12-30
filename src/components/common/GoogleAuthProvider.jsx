// GoogleAuthProvider.jsx
import { GoogleOAuthProvider } from '@react-oauth/google';
import { useMemo } from 'react';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID';

export function GoogleAuthProvider({ children }) {
  // Memoize the client ID to prevent re-initialization on re-renders
  const clientId = useMemo(() => {
    if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID === 'YOUR_GOOGLE_CLIENT_ID') {
      console.warn('Google Client ID not configured. Please add VITE_GOOGLE_CLIENT_ID to your .env file');
      return null;
    }
    return GOOGLE_CLIENT_ID;
  }, []);

  // Don't render provider if no client ID
  if (!clientId) {
    return <>{children}</>;
  }

  return (
    <GoogleOAuthProvider clientId={clientId}>
      {children}
    </GoogleOAuthProvider>
  );
}

export default GoogleAuthProvider;