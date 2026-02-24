"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import PropertiesServices from "@/services/api/properties.service";

const FavoritesContext = createContext({
  favoriteCount: 0,
  isLoading: true,
  refreshFavoriteCount: () => {},
});

export function FavoritesProvider({ children }) {
  const { data: session } = useSession();
  const userId = session?.user?.user?.id?.toString() || session?.user?.id?.toString() || "";
  
  const [favoriteCount, setFavoriteCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetchFavoriteCount = useCallback(async () => {
    if (!userId) {
      setIsLoading(false);
      return;
    }

    try {
      const response = await PropertiesServices.GetFavoriteCountById(userId);
      // Handle different response structures
      const count = response?.data?.data?.count 
        || response?.data?.count 
        || response?.data?.data 
        || response?.data 
        || 0;
      setFavoriteCount(Number(count));
    } catch (error) {
      console.log("Error fetching favorite count:", error);
      setFavoriteCount(0);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  // Fetch count on mount and when userId changes
  useEffect(() => {
    fetchFavoriteCount();
  }, [fetchFavoriteCount]);

  const refreshFavoriteCount = useCallback(() => {
    fetchFavoriteCount();
  }, [fetchFavoriteCount]);

  const value = {
    favoriteCount,
    isLoading,
    refreshFavoriteCount,
  };

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

/**
 * Custom hook to access favorites count
 * @returns {Object} { favoriteCount, isLoading, refreshFavoriteCount }
 */
export function useFavorites() {
  const context = useContext(FavoritesContext);
  
  if (context === undefined) {
    throw new Error("useFavorites must be used within a FavoritesProvider");
  }
  
  return context;
}
