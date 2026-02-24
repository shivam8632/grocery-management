# Global Constants Usage Guide

This document explains how to use the Global Constants system that fetches constants from the API once and makes them available throughout the application.

## Overview

The Global Constants system:
- ✅ Fetches constants **once** on app initialization
- ✅ Stores them in React Context (no redundant API calls)
- ✅ Provides easy access via hooks throughout the app
- ✅ Includes a `refreshConstants()` function to update when needed
- ✅ Handles loading and error states

## API Endpoint

The constants are fetched from:
```
GET https://appendix-crm-api.jurl.in/api/getGlobalConstant
```

## Available Constants

Based on the API response, the following constants are available:

- `userType`: Array of user types (e.g., `["superAdmin", "manager", "agent"]`)
- `userStatus`: Array of user statuses (e.g., `["Active", "InActive"]`)
- `listingType`: Array of listing types (e.g., `["Sale", "Rent"]`)
- `propertyStatus`: Array of property statuses (e.g., `["Upcoming", "Ready", "Completed"]`)
- `completionStatus`: Array of completion statuses (e.g., `["Completed", "Under Construction"]`)
- `propertyAmenitiesKeys`: Object with amenity keys
- `activityType`: Array of activity types

## Usage Examples

### Basic Usage

```jsx
import { useGlobalConstants } from "@/contexts/global-constants-provider";

function MyComponent() {
  const { constants, isLoading, error, refreshConstants } = useGlobalConstants();

  if (isLoading) {
    return <div>Loading constants...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div>
      <h2>User Types</h2>
      <ul>
        {constants.userType.map((type) => (
          <li key={type}>{type}</li>
        ))}
      </ul>
      
      <button onClick={refreshConstants}>Refresh Constants</button>
    </div>
  );
}
```

### Using the Helper Hook (Recommended)

```jsx
import { useGlobalConstantsHelpers } from "@/hooks/use-global-constants";

function MyComponent() {
  const { 
    userTypes, 
    userStatuses, 
    listingTypes,
    isLoading,
    refreshConstants 
  } = useGlobalConstantsHelpers();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <select>
        {userTypes.map((type) => (
          <option key={type} value={type}>
            {type}
          </option>
        ))}
      </select>
    </div>
  );
}
```

### Using in Forms (React Hook Form)

```jsx
import { useGlobalConstantsHelpers } from "@/hooks/use-global-constants";
import FormSelectController from "@/components/form/form-select";

function UserForm() {
  const { userTypes, userStatuses, isLoading } = useGlobalConstantsHelpers();

  if (isLoading) {
    return <div>Loading form options...</div>;
  }

  // Convert to select options format
  const userTypeOptions = userTypes.map((type) => ({
    value: type,
    label: type.charAt(0).toUpperCase() + type.slice(1) // Capitalize first letter
  }));

  const userStatusOptions = userStatuses.map((status) => ({
    value: status,
    label: status
  }));

  return (
    <form>
      <FormSelectController
        name="userType"
        label="User Type"
        options={userTypeOptions}
      />
      
      <FormSelectController
        name="status"
        label="Status"
        options={userStatusOptions}
      />
    </form>
  );
}
```

### Updating Constants After Changes

If you update constants on the server (e.g., add a new user type), you can refresh the constants:

```jsx
import { useGlobalConstants } from "@/contexts/global-constants-provider";

function SettingsPage() {
  const { refreshConstants, isRefreshing } = useGlobalConstants();

  const handleSaveNewConstant = async () => {
    // Save to API...
    await saveConstantToAPI();
    
    // Refresh constants to get latest data
    refreshConstants();
  };

  return (
    <button onClick={handleSaveNewConstant} disabled={isRefreshing}>
      {isRefreshing ? "Refreshing..." : "Save & Refresh"}
    </button>
  );
}
```

### Replacing Static Values

Instead of using hardcoded values in `components/static-values.jsx`, you can now use:

```jsx
// OLD WAY (static-values.jsx)
export const userTypes = [
  { value: "superAdmin", label: "Super Admin" },
  { value: "manager", label: "Manager" },
  { value: "agent", label: "Agent" }
];

// NEW WAY (using global constants)
import { useGlobalConstantsHelpers } from "@/hooks/use-global-constants";

function MyComponent() {
  const { userTypes } = useGlobalConstantsHelpers();
  
  // Convert to select options format
  const userTypeOptions = userTypes.map((type) => ({
    value: type,
    label: type.charAt(0).toUpperCase() + type.slice(1)
  }));
  
  // Use userTypeOptions in your form
}
```

## API Service

The constants are fetched using `ConstantsService`:

```javascript
import ConstantsService from "@/services/api/constants.service";

// Manually fetch (usually not needed, use the hook instead)
const response = await ConstantsService.getGlobalConstants();
```

## Provider Setup

The `GlobalConstantsProvider` is already integrated into `app/layout.tsx`, so constants are available throughout your app. No additional setup needed!

## Best Practices

1. **Use the helper hook** (`useGlobalConstantsHelpers`) for easier access
2. **Check loading state** before rendering components that depend on constants
3. **Call `refreshConstants()`** after any operation that modifies constants on the server
4. **Don't fetch constants manually** - use the hook instead
5. **Handle errors gracefully** - show user-friendly error messages

## Migration Guide

To migrate from static values to global constants:

1. Replace imports from `@/components/static-values` with `useGlobalConstantsHelpers()`
2. Convert array constants to select options format when needed
3. Update any hardcoded arrays to use the constants from the hook
4. Test that all forms and dropdowns work correctly

Example migration:

```jsx
// Before
import { userTypes } from "@/components/static-values";
const options = userTypes; // Already in correct format

// After
import { useGlobalConstantsHelpers } from "@/hooks/use-global-constants";
const { userTypes } = useGlobalConstantsHelpers();
const options = userTypes.map(type => ({
  value: type,
  label: type.charAt(0).toUpperCase() + type.slice(1)
}));
```
