/**
 * Authentication and Authorization Utilities
 * 
 * Helper functions for checking user roles and permissions
 */

/**
 * Check if user has a specific role
 * @param {Object} session - NextAuth session object
 * @param {string|string[]} roles - Role(s) to check (e.g., "admin" or ["admin", "super_admin"])
 * @returns {boolean} - True if user has the required role(s)
 */
export function hasRole(session, roles) {
  if (!session?.user) return false;

  const userRole = session.user["roles.name"] || session.user.roleName || "";
  const roleArray = Array.isArray(roles) ? roles : [roles];

  return roleArray.includes(userRole);
}

/**
 * Check if user is admin
 * @param {Object} session - NextAuth session object
 * @returns {boolean} - True if user is admin or super_admin
 */
export function isAdmin(session) {
  return hasRole(session, ["admin", "super_admin"]);
}

/**
 * Check if user is super admin
 * @param {Object} session - NextAuth session object
 * @returns {boolean} - True if user is super_admin
 */
export function isSuperAdmin(session) {
  return hasRole(session, "super_admin");
}

/**
 * Check if user has permission (from roleAccess)
 * @param {Object} session - NextAuth session object
 * @param {string} permission - Permission to check (e.g., "users.create")
 * @returns {boolean} - True if user has the permission
 */
export function hasPermission(session, permission) {
  if (!session?.user) return false;

  try {
    const roleAccess = session.user["roles.access"] || session.user.roleAccess || "{}";
    const access = typeof roleAccess === "string" ? JSON.parse(roleAccess) : roleAccess;

    // Check if permission exists in access object
    return access[permission] === true;
  } catch {
    return false;
  }
}

/**
 * Get user role
 * @param {Object} session - NextAuth session object
 * @returns {string} - User role (e.g., "admin", "user", "super_admin")
 */
export function getUserRole(session) {
  return session?.user?.["roles.name"] || session?.user?.roleName || "";
}
