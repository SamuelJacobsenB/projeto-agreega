export const AUTH_SESSION_INVALID_EVENT = "auth:session-invalid";

export function notifyAuthSessionInvalid() {
  window.dispatchEvent(new Event(AUTH_SESSION_INVALID_EVENT));
}
