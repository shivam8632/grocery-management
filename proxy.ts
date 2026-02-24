import { NextResponse, type NextRequest } from "next/server";

/**
 * Proxy for protecting routes and role-based access control
 *
 * In Next.js 16, middleware.ts has been renamed to proxy.ts
 * This runs BEFORE the page renders, so it's the best place
 * to check authentication and authorization.
 *
 * Note: For Next.js to run this as middleware, the file must be
 * named middleware.ts (or middleware.js) and export default this function as "middleware".
 * If proxy.ts is not being invoked, rename it to middleware.ts and export: export default proxy;
 */
export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Handle root path redirect
  if (pathname === "/") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Auth check disabled: app uses SchoolAuthProvider (frontend-only), not NextAuth.
  // All routes allowed through.
  return NextResponse.next();
}

/**
 * Define required roles for specific routes
 * @param {string} pathname - The pathname to check
 * @returns {string[]} Array of allowed roles (empty array means all authenticated users)
 */
function getRequiredRoles(pathname: string): string[] {
  // Super Admin only routes
  if (
    pathname.startsWith("/dashboard/pages/users") ||
    pathname.startsWith("/dashboard/pages/settings")
  ) {
    return ["super_admin", "admin"];
  }

  // Admin only routes
  if (
    pathname.startsWith("/dashboard/pages/products/create") ||
    pathname.startsWith("/dashboard/pages/products/edit")
  ) {
    return ["admin", "super_admin"];
  }

  // No specific role required (all authenticated users can access)
  // Return empty array to allow all authenticated users
  return [];
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, etc.)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"
  ]
};
