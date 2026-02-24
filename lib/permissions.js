/**
 * Permission helpers: route -> module/action mapping and can(permissions, module, action).
 * Used by proxy (middleware) and by PermissionsContext.
 *
 * API permissions shape: [{ module, view, create, edit, delete }, ...]
 */

/** Route segment (URL) -> API module name */
export const ROUTE_MODULE_MAP = {
  users: "users",
  roles: "roles",
  agents: "agents",
  property: "properties",
  "email-templates": "settings",
  enquiries: "enquiries",
  contacts: "contacts",
  tasks: "tasks",
  notifications: "notifications",
  marketing: "marketing",
  reports: "reports",
  settings: "settings"
};

const ACTION_VIEW = "view";
const ACTION_CREATE = "create";
const ACTION_EDIT = "edit";

/**
 * Get module and action from a dashboard pathname.
 * @param {string} pathname - e.g. "/dashboard/property", "/dashboard/property/add", "/dashboard/property/123/view", "/dashboard/property/123/edit"
 * @returns {{ module: string, action: string } | null} - null if path is not a permission-protected route
 */
export function getModuleAndAction(pathname) {
  if (!pathname || !pathname.startsWith("/dashboard/")) return null;

  const segments = pathname.replace(/^\/dashboard\/?/, "").split("/").filter(Boolean);
  if (segments.length === 0) return null;

  const firstSegment = segments[0];
  const module = ROUTE_MODULE_MAP[firstSegment];
  if (!module) return null;

  if (segments.length === 1) return { module, action: ACTION_VIEW };
  if (segments[1] === "add") return { module, action: ACTION_CREATE };
  if (segments[segments.length - 1] === "edit") return { module, action: ACTION_EDIT };
  if (segments[segments.length - 1] === "view") return { module, action: ACTION_VIEW };
  if (firstSegment === "roles" && segments.length === 2) return { module, action: ACTION_EDIT };
  if (segments.length >= 2) return { module, action: ACTION_VIEW };

  return { module, action: ACTION_VIEW };
}

/**
 * Check if permissions array allows the given module + action.
 * @param {Array<{ module: string, view?: boolean, create?: boolean, edit?: boolean, delete?: boolean }>} permissions
 * @param {string} module
 * @param {string} action - "view" | "create" | "edit" | "delete"
 * @returns {boolean}
 */
export function can(permissions, module, action) {
  if (!Array.isArray(permissions) || !module || !action) return false;
  const entry = permissions.find((p) => String(p.module).toLowerCase() === String(module).toLowerCase());
  if (!entry) return false;
  const value = entry[action];
  return value === true || value === 1 || value === "1";
}

/**
 * Infer module from API delete URL (for API client interceptor).
 * Services can pass permissionModule in config to override (e.g. api.delete(url, { permissionModule: "agents" })).
 */
export function getModuleFromDeleteUrl(url) {
  if (!url || typeof url !== "string") return null;
  const path = url.replace(/^\//, "").toLowerCase();
  if (path.includes("deleteproperty") || path.includes("property")) return "properties";
  if (path.includes("deleteenquiry") || path.includes("enquiry")) return "enquiries";
  if (path.includes("contacts/")) return "contacts";
  if (path.includes("deleterole") || path.includes("role/delete")) return "roles";
  if (path.includes("deleteemailtemplate")) return "settings";
  if (path.includes("deleteuser")) return "users";
  return null;
}
