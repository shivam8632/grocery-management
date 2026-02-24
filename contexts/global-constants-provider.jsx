"use client";

import { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { useSession } from "next-auth/react";
import ConstantsService from "@/services/api/constants.service";
import { showErrorToast } from "@/lib/toast";
import { can as canPermission } from "@/lib/permissions";
import { setPermissionsStore } from "@/lib/permissions-store";

// Type definitions for global constants
export const GlobalConstantsType = {
  userType: [],
  userStatus: [],
  listingType: [],
  propertyStatus: [],
  completionStatus: [],
  propertyAmenitiesKeys: {},
  activityType: [],
  nationality: [],
  country: [],
  state: [],
  city: [],
  taskStatus: []
};

const defaultPermissions = [];

const GlobalConstantsContext = createContext({
  constants: GlobalConstantsType,
  permissions: defaultPermissions,
  can: () => false,
  isLoading: true,
  error: null,
  refreshConstants: () => {},
  isRefreshing: false
});

export function GlobalConstantsProvider({ children }) {
  const { data: session, status } = useSession();
  const [constants, setConstants] = useState(GlobalConstantsType);
  const [permissions, setPermissions] = useState(defaultPermissions);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const isAuthenticated = status === "authenticated" && !!session;

  /**
   * Fetch constants from API
   */
  const fetchConstants = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      const response = await ConstantsService.getGlobalConstants();
      
      if (response?.data?.status && response?.data?.data) {
        const data = response.data.data;
        setConstants(data);
        setPermissions(Array.isArray(data.permissions) ? data.permissions : defaultPermissions);
      } else {
        throw new Error(response?.data?.message || "Failed to fetch constants");
      }
    } catch (err) {
      console.log("Error fetching global constants:", err);
      const errorMessage = err?.message || "Failed to load global constants";
      setError(errorMessage);
      
      // Only show toast on initial load, not on refresh
      if (!isRefresh) {
        showErrorToast(errorMessage, "Error");
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  /**
   * Refresh constants manually (useful after updates).
   * Returns a promise so callers can await and then see updated permissions before navigating.
   */
  const refreshConstants = useCallback(() => {
    return fetchConstants(true);
  }, [fetchConstants]);

  const can = useMemo(
    () => (module, action) => canPermission(permissions, module, action),
    [permissions]
  );

  useEffect(() => {
    setPermissionsStore(permissions);
  }, [permissions]);

  // Fetch constants only when user is authenticated (skip on login/auth pages)
  useEffect(() => {
    if (!isAuthenticated) {
      setIsLoading(false);
      setError(null);
      return;
    }
    fetchConstants(false);
  }, [isAuthenticated, fetchConstants]);

  const value = {
    constants,
    permissions,
    can,
    isLoading,
    error,
    refreshConstants,
    isRefreshing,
  };

  return (
    <GlobalConstantsContext.Provider value={value}>
      {children}
    </GlobalConstantsContext.Provider>
  );
}

/**
 * Custom hook to access global constants and permissions
 * @returns {Object} { constants, permissions, can, isLoading, error, refreshConstants, isRefreshing }
 * @example const { constants, can } = useGlobalConstants(); if (can("properties", "delete")) ...
 */
export function useGlobalConstants() {
  const context = useContext(GlobalConstantsContext);

  if (context === undefined) {
    throw new Error("useGlobalConstants must be used within a GlobalConstantsProvider");
  }

  return context;
}

/** @returns {Object} { permissions, can } - for permission checks in UI */
export function usePermissions() {
  const { permissions, can } = useGlobalConstants();
  return { permissions, can };
}
