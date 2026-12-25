/**
 * Forced password change. A person who came in with the password of the old
 * system is marked `legacy_password` on the account; until a new password is
 * chosen every page except the ones below sends them to the password form.
 */

/** Page where the new password is chosen. */
export const PASSWORD_GATE_PAGE = '/auth/set-password';

/** Paths that stay reachable while a new password is still owed. */
const OPEN_PREFIXES = ['/auth/', '/stay', '/robots.txt', '/sitemap.xml'];

/** The part of an account this module looks at. */
export interface GateUser {
  app_metadata?: Record<string, unknown> | null;
}

/**
 * Tell whether the account still uses the password of the old system.
 * @param user signed-in user, or nothing
 * @returns true when a new password must be chosen first
 */
export function mustChangePassword(user: GateUser | null | undefined): boolean {
  return user?.app_metadata?.legacy_password === true;
}

/**
 * Tell whether a path stays open while a new password is owed: the password
 * form itself, signing out, and the pages anybody may see.
 * @param path path of the request
 * @returns true when the request may go on
 */
export function isGateFreePath(path: string): boolean {
  return OPEN_PREFIXES.some((prefix) => path === prefix || path.startsWith(prefix.endsWith('/') ? prefix : `${prefix}/`));
}

/**
 * Where to send a request, if anywhere, because of the forced change.
 * @param user signed-in user, or nothing
 * @param path path of the request
 * @returns the password form, or null to let the request through
 */
export function passwordGateRedirect(user: GateUser | null | undefined, path: string): string | null {
  return mustChangePassword(user) && !isGateFreePath(path) ? PASSWORD_GATE_PAGE : null;
}
