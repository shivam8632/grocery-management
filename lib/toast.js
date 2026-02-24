/**
 * Toast Utility Functions
 * Standardized toast notifications for success and error messages
 */

import { toast } from "sonner";

/**
 * Extract success message from API response
 * @param {object} response - API response object
 * @param {string} defaultMessage - Default message if none found
 * @returns {string} Success message
 */
export const extractSuccessMessage = (response, defaultMessage = "Operation completed successfully") => {
  if (!response) return defaultMessage;
  
  const data = response.data || response;
  
  // Try various common API response structures
  return (
    data.message ||
    data.successMessage ||
    data.msg ||
    data.success ||
    (data.data && (data.data.message || data.data.msg)) ||
    defaultMessage
  );
};

/**
 * Extract error message from API error response
 * @param {object} error - Error object from API call
 * @param {string} defaultMessage - Default message if none found
 * @returns {string} Error message
 */
export const extractErrorMessage = (error, defaultMessage = "An error occurred. Please try again.") => {
  if (!error) return defaultMessage;
  
  // Check for axios error response structure
  if (error?.response?.data) {
    const errorData = error.response.data;
    
    // Handle validation errors object (e.g., { email: ["The email has already been taken."] })
    if (errorData.errors && typeof errorData.errors === "object" && !Array.isArray(errorData.errors)) {
      const validationErrors = [];
      for (const [field, messages] of Object.entries(errorData.errors)) {
        if (Array.isArray(messages)) {
          validationErrors.push(...messages);
        } else if (typeof messages === "string") {
          validationErrors.push(messages);
        }
      }
      if (validationErrors.length > 0) {
        return validationErrors.join(", ");
      }
    }
    
    // Try various common error response structures
    return (
      errorData.message ||
      errorData.error ||
      errorData.errorMessage ||
      errorData.msg ||
      (Array.isArray(errorData.errors) ? errorData.errors.join(", ") : null) ||
      (Array.isArray(errorData.error) ? errorData.error.join(", ") : null) ||
      (errorData.data && (errorData.data.message || errorData.data.error)) ||
      defaultMessage
    );
  }
  
  // Check for direct error response (not wrapped in axios response)
  if (error?.errors && typeof error.errors === "object" && !Array.isArray(error.errors)) {
    const validationErrors = [];
    for (const [field, messages] of Object.entries(error.errors)) {
      if (Array.isArray(messages)) {
        validationErrors.push(...messages);
      } else if (typeof messages === "string") {
        validationErrors.push(messages);
      }
    }
    if (validationErrors.length > 0) {
      return validationErrors.join(", ");
    }
  }
  
  // Check for direct error message
  if (error?.message) {
    return error.message;
  }
  
  return defaultMessage;
};

/**
 * Extract validation errors from API error response and set them on form
 * @param {object} error - Error object from API call
 * @param {object} form - React Hook Form form instance
 * @returns {boolean} True if validation errors were found and set
 */
export const setFormErrorsFromAPI = (error, form) => {
  if (!error || !form) return false;
  
  let errorData = null;
  
  // Check for axios error response structure
  if (error?.response?.data) {
    errorData = error.response.data;
  } else if (error?.errors) {
    // Direct error object
    errorData = error;
  }
  
  if (!errorData?.errors || typeof errorData.errors !== "object" || Array.isArray(errorData.errors)) {
    return false;
  }
  
  let hasErrors = false;
  
  // Loop through validation errors and set them on form fields
  for (const [field, messages] of Object.entries(errorData.errors)) {
    if (Array.isArray(messages) && messages.length > 0) {
      // Set the first error message for the field
      form.setError(field, {
        type: "server",
        message: messages[0]
      });
      hasErrors = true;
    } else if (typeof messages === "string") {
      form.setError(field, {
        type: "server",
        message: messages
      });
      hasErrors = true;
    }
  }
  
  return hasErrors;
};

/**
 * Show success toast notification
 * @param {string|object} messageOrResponse - Success message or API response object
 * @param {string} title - Optional title for the toast (default: "Success")
 */
export const showSuccessToast = (messageOrResponse, title = "Success") => {
  const message = typeof messageOrResponse === "string" 
    ? messageOrResponse 
    : extractSuccessMessage(messageOrResponse);
  
  return toast.success(title, {
    description: message,
    duration: 3000
  });
};

/**
 * Show error toast notification
 * @param {string|object} messageOrError - Error message or error object from API
 * @param {string} title - Optional title for the toast (default: "Error")
 */
export const showErrorToast = (messageOrError, title = "Error") => {
  const message = typeof messageOrError === "string" 
    ? messageOrError 
    : extractErrorMessage(messageOrError);
  
  return toast.error(title, {
    description: message,
    duration: 4000
  });
};

/**
 * Show info toast notification
 * @param {string} message - Info message
 * @param {string} title - Optional title for the toast (default: "Info")
 */
export const showInfoToast = (message, title = "Info") => {
  return toast.info(title, {
    description: message,
    duration: 3000
  });
};

/**
 * Show warning toast notification
 * @param {string} message - Warning message
 * @param {string} title - Optional title for the toast (default: "Warning")
 */
export const showWarningToast = (message, title = "Warning") => {
  return toast.warning(title, {
    description: message,
    duration: 3500
  });
};

// Export all functions as default object for convenience
export default {
  success: showSuccessToast,
  error: showErrorToast,
  info: showInfoToast,
  warning: showWarningToast,
  setFormErrorsFromAPI
};
