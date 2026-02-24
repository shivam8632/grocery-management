# Permissions (view / create / edit)

Permission checks use the shape: `{ module, view, create, edit, delete }` per module. **View** = list + detail. **Create** = add page. **Edit** = edit page.

## 1. Client-side guard (`PermissionGuard`)

- **Dashboard layout** wraps content with `PermissionGuard`, which uses permissions from **getGlobalConstant** (global API).
- When permissions are loaded, it checks the current path (view/create/edit) and redirects to `/dashboard/pages/error/403` if the user has no permission.
- This works even when the login API does **not** return permissions (permissions come from getGlobalConstant after app load).

## 2. Proxy (`proxy.ts`)

- Permission check runs **inside your existing proxy.ts** (runs before the page loads).
- Protects **view** (list + detail), **create** (add), **edit** (edit) routes.
- If the user has no permission for that action on that module → redirect to `/dashboard/pages/error/403`.
- **Requirement:** The **login API** must return a `permissions` array on the user object so the proxy can enforce. If `permissions` is missing or empty, the proxy allows the request; the client **PermissionGuard** will still enforce once permissions load from getGlobalConstant.

## 3. Route → module (`lib/permissions.js`)

- Maps URL segments to API module names (e.g. `property` → `properties`, `enquiries` → `inquiries`).
- `getModuleAndAction(pathname)` returns `{ module, action }` for view/create/edit.

## 4. Client (UI)

- **getGlobalConstant:** If the response includes `data.permissions`, they are stored in `GlobalConstantsProvider` and exposed as `permissions` and `can(module, action)`.
- **Hooks:** `useGlobalConstants()` → `{ constants, permissions, can, ... }`. `usePermissions()` → `{ permissions, can }`.
- Use `can("properties", "delete")` etc. when you add permission-based components (e.g. delete button) later.

## Summary

| Source              | Used for                    |
|---------------------|-----------------------------|
| Login response      | Session/JWT → **proxy**     |
| getGlobalConstant   | Client context → **UI** `can()` |

For the proxy to enforce permissions, the **login API must return `permissions`** on the user. For UI `can()` to work, **getGlobalConstant** should return `permissions` in `data` (same shape).
