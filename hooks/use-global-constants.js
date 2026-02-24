/**
 * Helper hook for accessing specific global constants
 * This provides convenient accessors for commonly used constants
 * 
 * @example
 * const { userTypes, userStatuses, listingTypes } = useGlobalConstantsHelpers();
 */
import { useGlobalConstants } from "@/contexts/global-constants-provider";

export function useGlobalConstantsHelpers() {
  const { constants, isLoading, error, refreshConstants, isRefreshing } = useGlobalConstants();

  return {
    // Raw constants object
    constants,
    
    // Loading states
    isLoading,
    isRefreshing,
    error,
    
    // Refresh function
    refreshConstants,
    
    // Convenient accessors
    // Handle both old format (array of strings) and new format (array of objects)
    userTypes: constants?.userType || [],
    userStatuses: constants?.userStatus || [],
    listingTypes: constants?.listingType || [],
    propertyStatuses: constants?.propertyStatus || [],
    completionStatuses: constants?.completionStatus || [],
    propertyAmenitiesKeys: constants?.propertyAmenitiesKeys || {},
    activityTypes: constants?.activityType || [],
    nationalities: constants?.nationality || [],
    countries: constants?.country || [],
    states: constants?.state || [],
    cities: constants?.city || [],
    taskStatus: constants?.taskStatus || [],
    
    // Helper functions
    getUserTypeLabel: (value) => {
      const userTypes = constants?.userType || [];
      // Check if it's the new format (array of objects)
      if (userTypes.length > 0 && typeof userTypes[0] === 'object' && userTypes[0].value) {
        const userType = userTypes.find(type => 
          type.value?.toLowerCase() === value?.toLowerCase()
        );
        return userType?.label || value;
      }
      // Old format (array of strings)
      const userType = userTypes.find(type => 
        type.toLowerCase() === value?.toLowerCase()
      );
      return userType || value;
    },
    
    getUserStatusLabel: (value) => {
      const status = constants?.userStatus?.find(status => 
        status.toLowerCase() === value?.toLowerCase()
      );
      return status || value;
    },
    
    getListingTypeLabel: (value) => {
      const type = constants?.listingType?.find(type => 
        type.toLowerCase() === value?.toLowerCase()
      );
      return type || value;
    }
  };
}
