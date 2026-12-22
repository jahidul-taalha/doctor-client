"use client";

import { useEffect, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { GOOGLE_CLIENT_ID, loadGoogleIdentityScript } from "@/lib/google";
import { AuthAlert } from "./AuthShell";

const BUTTON_COLORS = {
  blue: "#4285F4",
  red: "#EA4335",
  yellow: "#FBBC05",
  green: "#34A853",
};

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill={BUTTON_COLORS.blue} d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill={BUTTON_COLORS.green} d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill={BUTTON_COLORS.yellow} d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill={BUTTON_COLORS.red} d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

export default function GoogleSignInButton({ onCredential, busy = false }) {
  const containerRef = useRef(null);
  const onCredentialRef = useRef(onCredential);
  const [status, setStatus] = useState(GOOGLE_CLIENT_ID ? "loading" : "unconfigured");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    onCredentialRef.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) {
      return undefined;
    }

    let active = true;
    let google;
    let observer;

    const renderGoogleButton = () => {
      const container = containerRef.current;

      if (!container || !active) {
        return;
      }

      // GIS width is the minimum button width in pixels (max 400); keep it responsive.
      const width = Math.min(400, Math.max(200, Math.round(container.clientWidth)));
      container.innerHTML = "";

      google.accounts.id.renderButton(container, {
        theme: "outline",
        size: "large",
        shape: "rectangular",
        text: "continue_with",
        logo_alignment: "left",
        width,
      });
    };

    (async () => {
      try {
        google = await loadGoogleIdentityScript();

        if (!active) {
          return;
        }

        google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          ux_mode: "popup",
          callback: (response) => {
            if (typeof response?.credential === "string" && response.credential) {
              onCredentialRef.current?.(response.credential);
            }
          },
        });

        renderGoogleButton();
        setStatus("ready");

        if (typeof ResizeObserver !== "undefined" && containerRef.current) {
          observer = new ResizeObserver(renderGoogleButton);
          observer.observe(containerRef.current);
        }
      } catch (error) {
        if (active) {
          setLoadError(error.message || "Unable to load Google Sign-In");
          setStatus("error");
        }
      }
    })();

    return () => {
      active = false;
      observer?.disconnect();
    };
  }, []);

  return (
    <div className="space-y-2">
      <div className="relative" aria-busy={busy}>
        <div className={busy ? "pointer-events-none opacity-60" : undefined}>
          <div
            ref={containerRef}
            className={
              status === "ready"
                ? "flex min-h-11 w-full justify-center overflow-hidden"
                : "hidden"
            }
            aria-label="Sign in with Google"
          />

          {status !== "ready" ? (
            <button
              type="button"
              disabled
              className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 shadow-xs"
            >
              <GoogleIcon />
              {status === "loading" ? "Loading Google Sign-In..." : "Continue with Google"}
            </button>
          ) : null}
        </div>

        {busy ? (
          <div className="absolute inset-0 flex items-center justify-center gap-2 rounded-lg bg-white/85 text-sm font-medium text-slate-700">
            <LoaderCircle className="size-4 animate-spin text-teal-600" aria-hidden="true" />
            Connecting with Google...
          </div>
        ) : null}
      </div>

      {status === "unconfigured" ? (
        <p className="text-center text-xs text-slate-500">
          Google sign-in is not configured yet. Use email and password for now.
        </p>
      ) : null}

      {status === "error" ? (
        <AuthAlert>{loadError} Please try again later.</AuthAlert>
      ) : null}
    </div>
  );
}
