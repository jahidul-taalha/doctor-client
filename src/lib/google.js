export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

const GSI_SCRIPT_URL = "https://accounts.google.com/gsi/client";
let scriptPromise;

/**
 * Loads Google Identity Services once per browser session.
 * The official library renders the branded button and returns a Google ID credential.
 */
export function loadGoogleIdentityScript() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Sign-In requires a browser"));
  }

  if (window.google?.accounts?.id) {
    return Promise.resolve(window.google);
  }

  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${GSI_SCRIPT_URL}"]`);
      const script = existing || document.createElement("script");

      script.async = true;
      script.defer = true;
      script.onload = () => {
        if (window.google?.accounts?.id) {
          resolve(window.google);
        } else {
          scriptPromise = undefined;
          reject(new Error("Google Identity Services is unavailable"));
        }
      };
      script.onerror = () => {
        scriptPromise = undefined;
        reject(new Error("Unable to load Google Sign-In"));
      };

      if (!existing) {
        script.src = GSI_SCRIPT_URL;
        document.head.appendChild(script);
      }
    });
  }

  return scriptPromise;
}
