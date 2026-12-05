let pending = 0;
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

export function beginAdminImageUpload() {
  pending += 1;
  notify();
}

export function endAdminImageUpload() {
  pending = Math.max(0, pending - 1);
  notify();
}

export function adminImageUploadPending() {
  return pending > 0;
}

export function subscribeAdminImageUpload(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
