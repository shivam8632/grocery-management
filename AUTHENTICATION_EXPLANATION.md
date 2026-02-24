# Authentication & Authorization Architecture - Simple Explanation

## Your Question: How do 2 layouts manage authentication?

You have **2 layouts** and want to understand how authentication and role-based access control (admin, super_admin) work together.

## The Two Layouts

### 1. Root Layout (`app/layout.tsx`)

**What it does:**
- ✅ Wraps **ALL pages** (login, dashboard, public pages, etc.)
- ✅ Provides **global providers** (Auth, Theme, etc.)
- ✅ Gets session at root level for all pages
- ❌ **Does NOT protect routes** - it just provides the providers

**Think of it as:** The "shell" of your entire application

**Code:**
```javascript
// app/layout.tsx
export default async function RootLayout({ children }) {
  const session = await getServerSession(authOptions);
  
  return (
    <html>
      <body>
        <AuthProvider session={session}>
          {children} {/* ALL pages render here */}
        </AuthProvider>
      </body>
    </html>
  );
}
```

### 2. Dashboard Layout (`app/dashboard/(auth)/layout.tsx`)

**What it does:**
- ✅ Wraps **ONLY dashboard routes** (`/dashboard/*`)
- ✅ Provides **dashboard UI** (Sidebar, Header)
- ✅ Checks authentication (server-side check - backup safety)
- ❌ **Does NOT handle route protection** (middleware does this)

**Think of it as:** The "dashboard wrapper" that adds sidebar/header to dashboard pages

**Code:**
```javascript
// app/dashboard/(auth)/layout.tsx
export default async function AuthLayout({ children }) {
  const session = await getServerSession(authOptions);
  
  // Safety check (middleware also does this)
  if (!session) {
    redirect("/login");
  }
  
  return (
    <SidebarProvider>
      <AppSidebar />
      <SiteHeader />
      {children} {/* Dashboard pages render here */}
    </SidebarProvider>
  );
}
```

## How Authentication Works (3 Layers)

### Layer 1: Middleware (`middleware.js`) - **PRIMARY PROTECTION**

**When:** Runs BEFORE page renders (first line of defense)

**What it does:**
1. ✅ Checks if user is authenticated
2. ✅ Redirects to `/login` if not authenticated
3. ✅ Checks user roles (admin, super_admin, etc.)
4. ✅ Redirects to `/403` if user lacks required role

**Code Location:** `middleware.js` (root directory)

**Example:**
```javascript
// middleware.js
export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const userRole = token.roleName || "";
    
    // Check if user has required role for this route
    const allowedRoles = getRequiredRoles(req.nextUrl.pathname);
    if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
      return NextResponse.redirect(new URL("/dashboard/pages/error/403", req.url));
    }
    
    return NextResponse.next();
  }
);
```

### Layer 2: Dashboard Layout - **BACKUP CHECK**

**When:** During server-side rendering

**What it does:**
- Gets session on server
- Redirects to `/login` if no session (backup safety)

### Layer 3: Component Checks - **UI-LEVEL PROTECTION**

**When:** During component render

**What it does:**
- Conditional rendering based on roles
- Show/hide UI elements based on user role

**Example:**
```javascript
"use client";
import { useSession } from "next-auth/react";
import { isAdmin } from "@/lib/auth-utils";

export default function MyComponent() {
  const { data: session } = useSession();
  
  return (
    <div>
      {isAdmin(session) && (
        <Button>Admin Only Button</Button>
      )}
    </div>
  );
}
```

## Role-Based Access Control (RBAC)

### Available Roles

- `user` - Regular user (default)
- `admin` - Administrator  
- `super_admin` - Super Administrator

### How to Protect Routes by Role

**Step 1:** Edit `middleware.js` - Add route to `getRequiredRoles()` function:

```javascript
function getRequiredRoles(pathname) {
  // Super Admin only
  if (pathname.startsWith("/dashboard/pages/users")) {
    return ["super_admin", "admin"];
  }
  
  // Admin only
  if (pathname.startsWith("/dashboard/pages/products/create")) {
    return ["admin", "super_admin"];
  }
  
  // All authenticated users (empty = everyone can access)
  return [];
}
```

**Step 2:** Test it!
- Try accessing `/dashboard/pages/users` as a regular user → Should redirect to `/403`
- Try accessing as admin → Should work

### How to Check Roles in Components

**Use utility functions from `lib/auth-utils.js`:**

```javascript
import { hasRole, isAdmin, isSuperAdmin } from "@/lib/auth-utils";

// Client component
const { data: session } = useSession();

if (isAdmin(session)) {
  // Show admin UI
}

if (hasRole(session, "super_admin")) {
  // Show super admin UI
}
```

## Visual Flow

```
User requests /dashboard/pages/users
        ↓
┌─────────────────────────────────────┐
│  1. Middleware (middleware.js)      │
│  • Checks: Is user logged in?       │
│  • Checks: Does user have role?     │
│  • If no → Redirect to /login       │
│  • If wrong role → Redirect to /403 │
└─────────────────────────────────────┘
        ↓ (if authenticated & authorized)
┌─────────────────────────────────────┐
│  2. Root Layout (app/layout.tsx)    │
│  • Provides AuthProvider            │
│  • Provides ThemeProvider           │
│  • Does NOT protect routes          │
└─────────────────────────────────────┘
        ↓
┌─────────────────────────────────────┐
│  3. Dashboard Layout                │
│  (app/dashboard/(auth)/layout.tsx)  │
│  • Checks session (backup check)    │
│  • Provides Sidebar & Header        │
└─────────────────────────────────────┘
        ↓
┌─────────────────────────────────────┐
│  4. Page Component                  │
│  • Renders page content             │
│  • Can check roles for UI           │
└─────────────────────────────────────┘
```

## Key Files

| File | Purpose |
|------|---------|
| `middleware.js` | **Route protection & RBAC** - Main security layer |
| `app/layout.tsx` | **Global providers** - Wraps all pages |
| `app/dashboard/(auth)/layout.tsx` | **Dashboard UI** - Sidebar/Header wrapper |
| `lib/auth.js` | **NextAuth config** - Authentication setup |
| `lib/auth-utils.js` | **Role utilities** - Helper functions for role checks |

## Quick Examples

### Example 1: Make a route admin-only

**Edit `middleware.js`:**
```javascript
function getRequiredRoles(pathname) {
  if (pathname.startsWith("/dashboard/pages/settings")) {
    return ["admin", "super_admin"]; // Admin or Super Admin only
  }
  return [];
}
```

### Example 2: Hide menu item based on role

**In sidebar component:**
```javascript
import { useSession } from "next-auth/react";
import { isAdmin } from "@/lib/auth-utils";

const { data: session } = useSession();

{isAdmin(session) && (
  <MenuItem href="/dashboard/pages/settings">Settings</MenuItem>
)}
```

### Example 3: Protect a server component

```javascript
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isAdmin } from "@/lib/auth-utils";
import { redirect } from "next/navigation";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  
  if (!isAdmin(session)) {
    redirect("/dashboard/pages/error/403");
  }
  
  return <div>Admin Content</div>;
}
```

## Summary

1. **Root Layout** (`app/layout.tsx`)
   - Wraps everything
   - Provides global providers
   - Does NOT protect routes

2. **Dashboard Layout** (`app/dashboard/(auth)/layout.tsx`)
   - Wraps dashboard routes only
   - Provides dashboard UI (Sidebar/Header)
   - Has session check (backup)

3. **Middleware** (`middleware.js`)
   - **Primary protection layer**
   - Checks authentication
   - Checks roles
   - Redirects unauthorized users

4. **Role-Based Access**
   - Configure in `middleware.js` → `getRequiredRoles()`
   - Use `lib/auth-utils.js` for component checks

**Bottom line:** Middleware protects routes, layouts provide UI structure and providers.
