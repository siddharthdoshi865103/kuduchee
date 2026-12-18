import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { siteService } from '../../services/siteService';
import toast from 'react-hot-toast';

declare global {
  interface Window {
    google: any;
  }
}

interface GoogleSignInButtonProps {
  onSuccess?: () => void;
  text?: 'signin_with' | 'signup_with' | 'continue_with';
}

const isValidGoogleClientId = (id?: string | null): id is string => {
  if (!id) return false;
  const trimmed = id.trim();
  return (
    trimmed.length > 15 &&
    !trimmed.includes('your-google-client-id') &&
    trimmed.endsWith('.apps.googleusercontent.com')
  );
};

export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  onSuccess,
  text = 'continue_with',
}) => {
  const { loginWithGoogle } = useAuth();
  const btnRef = useRef<HTMLDivElement>(null);
  const onSuccessRef = useRef(onSuccess);
  const loginRef = useRef(loginWithGoogle);
  const [clientId, setClientId] = useState<string>(() => {
    const envId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    return isValidGoogleClientId(envId) ? envId.trim() : '';
  });
  const [gsiReady, setGsiReady] = useState<boolean>(false);
  const [gsiFailed, setGsiFailed] = useState<boolean>(false);

  onSuccessRef.current = onSuccess;
  loginRef.current = loginWithGoogle;

  // Fetch dynamic Google Client ID from backend SiteSettings if env is placeholder
  useEffect(() => {
    if (clientId) return;
    let active = true;
    siteService
      .getSiteSettings()
      .then((s) => {
        if (active && isValidGoogleClientId(s.google_client_id)) {
          setClientId(s.google_client_id.trim());
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [clientId]);

  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;
    let attempts = 0;

    const renderGoogleButton = () => {
      if (cancelled || !window.google?.accounts?.id || !btnRef.current) return false;
      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response: { credential?: string }) => {
            if (!response?.credential) {
              toast.error('Google did not return a valid credential.');
              return;
            }
            try {
              await loginRef.current(response.credential);
              toast.success('Signed in with Google!');
              onSuccessRef.current?.();
            } catch (err: any) {
              toast.error(err.response?.data?.detail || 'Google authentication failed.');
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        });

        btnRef.current.innerHTML = '';
        const containerWidth = btnRef.current.parentElement?.clientWidth || 320;
        window.google.accounts.id.renderButton(btnRef.current, {
          theme: 'outline',
          size: 'large',
          width: Math.min(340, Math.max(220, containerWidth)),
          shape: 'rectangular',
          text,
          logo_alignment: 'left',
        });
        setGsiReady(true);
        return true;
      } catch {
        setGsiFailed(true);
        return true;
      }
    };

    if (!renderGoogleButton()) {
      const interval = setInterval(() => {
        attempts += 1;
        if (renderGoogleButton() || attempts >= 20) {
          clearInterval(interval);
          if (attempts >= 20 && !window.google?.accounts?.id) {
            setGsiFailed(true);
          }
        }
      }, 400);
      return () => {
        cancelled = true;
        clearInterval(interval);
      };
    }

    return () => {
      cancelled = true;
    };
  }, [clientId, text]);

  if (!clientId) {
    return (
      <div className="w-full max-w-[340px] mx-auto">
        <button
          type="button"
          onClick={() =>
            toast(
              'Google Sign-In needs a Google OAuth Client ID. Add it in Admin Settings -> Integrations or VITE_GOOGLE_CLIENT_ID.',
              { icon: '🔑', duration: 5000 }
            )
          }
          className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-xl border border-warm-gray/60 bg-white/70 hover:bg-white text-charcoal/70 text-xs font-medium transition-all shadow-2xs cursor-pointer"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
            <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
          </svg>
          <span>Continue with Google (Setup Required)</span>
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[340px] mx-auto flex flex-col items-center">
      {!gsiReady && !gsiFailed && (
        <div className="w-full h-10 rounded-xl bg-warm-gray/20 animate-pulse" />
      )}
      {gsiFailed && (
        <p className="text-[11px] text-mid-gray text-center">
          Google Sign-In could not load. Please check ad-blockers or use email sign-in.
        </p>
      )}
      <div
        ref={btnRef}
        className="w-full flex justify-center rounded-xl overflow-hidden transition-shadow hover:shadow-xs"
      />
    </div>
  );
};
