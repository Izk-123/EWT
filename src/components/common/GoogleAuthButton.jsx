import { useEffect, useRef, useState, useCallback } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

/**
 * Reusable Google Authentication Button Component
 */
export function GoogleAuthButton({
  text = 'signup_with',
  role = 'translator',
  size = 'large',
  shape = 'pill',
  theme = 'outline',
  redirectPath = '/translator/complete-profile',
  onSuccess = null,
  onError = null,
  onLoading = null,
  className = '',
  disabled = false,
}) {
  const navigate = useNavigate();
  const { googleSignIn } = useAuth();
  const containerRef = useRef(null);
  const [buttonWidth, setButtonWidth] = useState(300);
  const [isMounted, setIsMounted] = useState(false);

  // Measure container width
  const measureWidth = useCallback(() => {
    if (containerRef.current) {
      // Use getBoundingClientRect for more accurate measurement
      const rect = containerRef.current.getBoundingClientRect();
      const width = rect.width;
      
      // GSI requires a minimum width of 120px and maximum of 400px
      // If width is 0 or invalid, use default
      if (width > 0 && !isNaN(width)) {
        // Clamp between 120 and 400
        const clampedWidth = Math.min(Math.max(Math.floor(width), 120), 400);
        setButtonWidth(clampedWidth);
        return clampedWidth;
      }
    }
    return 300; // fallback default
  }, []);

  // Initial measurement and resize handler
  useEffect(() => {
    setIsMounted(true);
    
    // Measure after a small delay to ensure DOM is ready
    const timeoutId = setTimeout(() => {
      measureWidth();
    }, 50);

    // Handle resize
    const handleResize = () => {
      measureWidth();
    };

    window.addEventListener('resize', handleResize);
    
    // Also measure when container might have changed
    const resizeObserver = new ResizeObserver(() => {
      measureWidth();
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
    };
  }, [measureWidth]);

  const handleSuccess = async (credentialResponse) => {
    console.log('[GoogleAuthButton] onSuccess fired:', credentialResponse);

    try {
      if (onLoading) onLoading(true);

      const result = await googleSignIn({
        credential: credentialResponse.credential,
        role: role,
      });

      console.log('[GoogleAuthButton] googleSignIn result:', result);

      if (result.success) {
        const user = result.user;
        const userId = user?.id || user?._id;

        navigate(redirectPath, {
          state: {
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            userId: userId,
            registrationSuccess: true,
            isGoogleSignIn: true,
          },
        });

        if (onSuccess) {
          onSuccess(result);
        }
      } else {
        if (onError) {
          onError(result.error || 'Google sign-in failed');
        }
        console.error('Google sign-in failed:', result.error);
      }
    } catch (error) {
      console.error('[GoogleAuthButton] handleSuccess threw an error:', error);
      if (onError) {
        onError(error.message || 'Google sign-in failed');
      }
    } finally {
      if (onLoading) onLoading(false);
    }
  };

  const handleError = () => {
    console.error('[GoogleAuthButton] onError fired - GSI reported failure');
    if (onError) {
      onError('Google sign-in failed. Please try again.');
    }
  };

  // Don't render the button until we have a valid width
  if (!isMounted) {
    return (
      <div ref={containerRef} className={`w-full min-h-[40px] ${className}`}>
        {/* Placeholder while measuring */}
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`w-full ${className}`}>
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={handleError}
        useOneTap={false}
        theme={theme}
        size={size}
        text={text}
        shape={shape}
        logo_alignment="center"
        width={buttonWidth} // Pass as number, not string
        disabled={disabled}
        type="standard"
      />
    </div>
  );
}

export default GoogleAuthButton;