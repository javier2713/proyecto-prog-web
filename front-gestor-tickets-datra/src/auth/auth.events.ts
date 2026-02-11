let logoutHandler: (() => void) | null = null;

/**
 * Registra el handler real de logout (AuthProvider)
 */
export function registerLogoutHandler(fn: () => void) {
  logoutHandler = fn;
}

/**
 * Ejecuta logout global (desde axios, etc.)
 */
export function triggerGlobalLogout() {
  if (logoutHandler) {
    logoutHandler();
  }
}
