"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGroceryAuth } from "@/contexts/grocery-auth-provider";
import { Loader2 } from "lucide-react";

/**
 * Protects dashboard routes - redirects to /login if not authenticated
 */
export function DashboardAuthGuard({ children }) {
  const router = useRouter();
  const { isAuthenticated, hasHydrated } = useGroceryAuth();

  useEffect(() => {
    if (!hasHydrated) return;
    if (!isAuthenticated) {
      router.replace("/login");
    }
  }, [hasHydrated, isAuthenticated, router]);

  if (!hasHydrated) {
    return (
      <div className="bg-background flex min-h-screen items-center justify-center">
        <Loader2 className="text-primary h-8 w-8 animate-spin" aria-label="Loading" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="bg-background flex min-h-screen items-center justify-center">
        <Loader2 className="text-primary h-8 w-8 animate-spin" aria-label="Redirecting to login" />
      </div>
    );
  }

  return children;
}
