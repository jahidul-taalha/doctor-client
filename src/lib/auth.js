export const ROLE_DASHBOARDS = Object.freeze({
  patient: "/patient/dashboard",
  doctor: "/doctor/dashboard",
  admin: "/admin/dashboard",
});

export const ROLE_LABELS = Object.freeze({
  patient: "Patient",
  doctor: "Doctor",
  admin: "Admin",
});

export const getDashboardPath = (role) => ROLE_DASHBOARDS[role] || "/login";

const ALLOWED_DESTINATIONS = [
  { prefix: "/dashboard", roles: ["patient", "doctor", "admin"] },
  { prefix: "/patient/dashboard", roles: ["patient"] },
  { prefix: "/patient/appointments", roles: ["patient"] },
  { prefix: "/doctor/dashboard", roles: ["doctor"] },
  { prefix: "/doctor/appointments", roles: ["doctor"] },
  { prefix: "/admin/dashboard", roles: ["admin"] },
  { prefix: "/doctors", roles: ["patient", "doctor", "admin"] },
];

/**
 * Only allow internal dashboard destinations that the backend-confirmed role may open.
 * Anything else falls back to the role's own dashboard.
 */
export function getAllowedRedirect(nextValue, role) {
  const fallback = getDashboardPath(role);

  if (typeof nextValue !== "string" || !nextValue.trim()) {
    return fallback;
  }

  let parsed;

  try {
    parsed = new URL(nextValue, "http://localhost");
  } catch {
    return fallback;
  }

  if (parsed.origin !== "http://localhost") {
    return fallback;
  }

  const path = parsed.pathname.replace(/\/+$/, "") || "/";
  const destination = `${path}${parsed.search}`;
  const isPermitted = ALLOWED_DESTINATIONS.some(
    ({ prefix, roles }) =>
      roles.includes(role) && (path === prefix || path.startsWith(`${prefix}/`))
  );

  return isPermitted ? destination : fallback;
}

export function buildLoginRedirect(pathname, search = "") {
  const next = `${pathname}${search}`;
  return `/login?next=${encodeURIComponent(next)}`;
}
