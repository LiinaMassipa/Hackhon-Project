// Small helpers for the login session (the token and user live in sessionStorage).

// True when the server says our login is missing or expired.
export function isAuthError(err) {
  return err?.status === 401 || err?.status === 403;
}

export function clearSession() {
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("user");
  window.dispatchEvent(new Event("auth-change"));
}
