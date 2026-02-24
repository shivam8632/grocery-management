# Authentication & Authorization Architecture Guide

## Overview

This project uses a **two-layer layout system** with NextAuth.js for authentication and role-based access control (RBAC).

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    Root Layout (app/layout.tsx)             │
│  • Wraps ALL pages (login, dashboard, public, etc.)        │
│  • Provides global providers:                              │
│    - AuthProvider (SessionProvider)                        │
│    - ThemeProvider                                         │
│    - ActiveThemeProvider                                   │
│  • Gets session at root level                              │
│  • Does NOT protect routes (just provides providers)       │
└─────────────────────────────────────────────────────────────┘
                            │
                ┌───────────┴───────────┐
                │                       │
    ┌───────────▼──────────┐   ┌────────▼──────────────┐
    │  Public Routes       │   │  Protected Routes     │
    │  /login              │   │  /dashboard/*         │
    │  /register           │   │                       │
    │  /forgot-password    │   │  Dashboard Layout     │
    │                      │   │  (auth)/layout.tsx    │
    │                      │   │  • Sidebar            │
    │                      │   │  • Header             │
    │                      │   │  • Session check      │
    └──────────────────────┘   └───────────────────────┘
```

## Two Layouts Explained

### 1. Root Layout (`app/layout.tsx`)

**Purpose**: Global application wrapper

**Responsibilities**:
- ✅ Provides global providers (Theme, Auth, etc.)
- ✅ Gets session at root level for all pages
- ✅ Handles global UI elements (Toaster, TopLoader)
- ❌ Does NOT protect routes
- ❌ Does NOT check authentication

**Code Location**: `app/layout.tsx`

```javascript
// This layout wraps EVERYTHING
export default async function RootLayout({ children }) {
  const session = await getServerSession(authOptions);
  
  return (
    <html>
      <body>
        <AuthProvider session={session}>
          {children} {/* All pages render here */}
        </AuthProvider>
      </body>
    </html>
  );
}
```

### 2. Dashboard Layout (`app/dashboard/(auth)/layout.tsx`)

**Purpose**: Protected dashboard wrapper

**Responsibilities**:
- ✅ Provides dashboard UI (Sidebar, Header)
- ✅ Checks authentication (server-side check)
- ✅ Can access session for role-based UI decisions
- ❌ Does NOT handle route protection (middleware does this)

**Code Location**: `app/dashboard/(auth)/layout.tsx`

```javascript
// This layout wraps ONLY dashboard routes
export default async function AuthLayout({ children }) {
  const session = await getServerSession(authOptions);
  
  // Safety check (middleware also does this)
  if (!session?.user) {
    redirect("/login");
  }
  
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <SiteHeader />
        {children} {/* Dashboard pages render here */}
      </SidebarInset>
    </SidebarProvider>
  );
}
```

## Route Protection Strategy

### Layer 1: Middleware (`middleware.js`)

**When it runs**: BEFORE page renders (first line of defense)

**Purpose**: Protect routes at the edge

**How it works**:
1. Checks if user is authenticated
2. Redirects to `/login` if not authenticated
3. Checks user roles for specific routes
4. Redirects to `/403` if user lacks required role

**Code Location**: `middleware.js` (root directory)

```javascript
export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const userRole = token.roleName || "";
    
    // Check role-based access
    const allowedRoles = getRequiredRoles(req.nextUrl.pathname);
    if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
      return NextResponse.redirect(new URL("/dashboard/pages/error/403", req.url));
    }
    
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Require auth for /dashboard routes
        if (req.nextUrl.pathname.startsWith("/dashboard")) {
          return !!token;
        }
        return true;
      },
    },
  }
);
```

### Layer 2: Layout Check (`app/dashboard/(auth)/layout.tsx`)

**When it runs**: During server-side rendering

**Purpose**: Server-side safety check (backup)

**How it works**:
1. Gets session on server
2. Redirects to `/login` if no session
3. Provides session to children components

### Layer 3: Component-Level Checks (Optional)

**When it runs**: During component render (client or server)

**Purpose**: Conditional UI rendering based on roles

**How it works**:
- Use `useSession()` hook on client
- Use `getServerSession()` on server
- Use utility functions from `lib/auth-utils.js`

## Role-Based Access Control (RBAC)

### Available Roles

- `user` - Regular user (default)
- `admin` - Administrator
- `super_admin` - Super Administrator

### How Roles Work

1. **Role Storage**: Roles are stored in the JWT token and session
   - `session.user["roles.name"]` - User's role name
   - `session.user["roles.access"]` - JSON object with permissions

2. **Role Assignment**: Roles come from your API (`auth/login` endpoint)
   ```javascript
   // In lib/auth.js - authorize function
   async authorize(credentials) {
     const { data } = await api.post('auth/login', credentials);
     return {
       ...data.data, // This should include role information
       id: data.data.id?.toString(),
     }
   }
   ```

3. **Role Checking**: Use utility functions from `lib/auth-utils.js`
   ```javascript
   import { hasRole, isAdmin, isSuperAdmin } from "@/lib/auth-utils";
   
   // In a component
   const { data: session } = useSession();
   
   if (isAdmin(session)) {
     // Show admin UI
   }
   ```

### Route Protection by Role

Configure in `middleware.js`:

```javascript
function getRequiredRoles(pathname) {
  // Super Admin or Admin only
  if (pathname.startsWith("/dashboard/pages/users") ||
      pathname.startsWith("/dashboard/pages/settings")) {
    return ["super_admin", "admin"];
  }

  // Admin only
  if (pathname.startsWith("/dashboard/pages/products/create")) {
    return ["admin", "super_admin"];
  }

  // All authenticated users (empty array)
  return [];
}
```

## Usage Examples

### Example 1: Protect a Route (Middleware)

Add route to `middleware.js`:

```javascript
function getRequiredRoles(pathname) {
  if (pathname.startsWith("/dashboard/pages/super-admin-only")) {
    return ["super_admin"];
  }
  return [];
}
```

### Example 2: Check Role in Component (Client-Side)

```javascript
"use client";

import { useSession } from "next-auth/react";
import { hasRole, isAdmin } from "@/lib/auth-utils";
import { Button } from "@/components/ui/button";

export default function MyComponent() {
  const { data: session } = useSession();
  
  return (
    <div>
      {isAdmin(session) && (
        <Button>Admin Only Button</Button>
      )}
      
      {hasRole(session, "super_admin") && (
        <Button>Super Admin Only Button</Button>
      )}
    </div>
  );
}
```

### Example 3: Check Role in Server Component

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

### Example 4: Hide Menu Items Based on Role

```javascript
// In your sidebar component
import { useSession } from "next-auth/react";
import { hasRole } from "@/lib/auth-utils";

const menuItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/dashboard/pages/users", label: "Users", roles: ["admin", "super_admin"] },
  { href: "/dashboard/pages/settings", label: "Settings", roles: ["super_admin"] },
];

export default function Sidebar() {
  const { data: session } = useSession();
  
  const visibleItems = menuItems.filter(item => {
    if (!item.roles) return true; // Show if no role requirement
    return hasRole(session, item.roles);
  });
  
  return (
    <nav>
      {visibleItems.map(item => (
        <Link key={item.href} href={item.href}>{item.label}</Link>
      ))}
    </nav>
  );
}
```

## Summary

### Layout Hierarchy

1. **Root Layout** (`app/layout.tsx`)
   - Wraps everything
   - Provides global providers
   - Does NOT protect routes

2. **Dashboard Layout** (`app/dashboard/(auth)/layout.tsx`)
   - Wraps dashboard routes only
   - Provides dashboard UI
   - Has session check (safety measure)

### Protection Layers

1. **Middleware** (`middleware.js`) - Primary protection
   - Runs before page render
   - Checks authentication
   - Checks roles
   - Redirects unauthorized users

2. **Layout Check** - Backup protection
   - Server-side check
   - Additional safety layer

3. **Component Checks** - UI-level protection
   - Conditional rendering
   - Show/hide based on roles

### Key Files

- `middleware.js` - Route protection & RBAC
- `lib/auth.js` - NextAuth configuration
- `lib/auth-utils.js` - Role checking utilities
- `app/layout.tsx` - Root layout (providers)
- `app/dashboard/(auth)/layout.tsx` - Dashboard layout (UI)

## Common Questions

**Q: Where should I add route protection?**
A: Add route protection in `middleware.js` using the `getRequiredRoles()` function.

**Q: How do I check user role in a component?**
A: Use `useSession()` hook (client) or `getServerSession()` (server) with utility functions from `lib/auth-utils.js`.

**Q: Why do we have two layouts?**
A: Root layout provides global providers for ALL pages. Dashboard layout provides dashboard-specific UI only.

**Q: Do I need to check authentication in both middleware and layout?**
A: Middleware is the primary check. Layout check is a safety backup. Both are recommended for security.
