"use client";

/**
 * Permission guard for School Management - allows all authenticated users
 * Role-based restrictions can be added later
 */
export function PermissionGuard({ children }) {
  return <>{children}</>;
}
