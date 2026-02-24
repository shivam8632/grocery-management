/**
 * Minimal store so the API client (non-React) can read current permissions.
 * GlobalConstantsProvider syncs permissions here whenever they change.
 */
let currentPermissions = [];

export function setPermissionsStore(permissions) {
  currentPermissions = Array.isArray(permissions) ? permissions : [];
}

export function getPermissionsStore() {
  return currentPermissions;
}
