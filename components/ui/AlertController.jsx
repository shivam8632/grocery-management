"use client";

import React from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, CheckCircle2 } from "lucide-react";

export const AlertController = ({
  errorMessage,
  successMessage = "Saved successfully!",
  submitCount,
  isSubmitSuccessful,
  showSuccessPerField = false,
}) => {
  const hasError = !!errorMessage;
  const showSuccess = isSubmitSuccessful && submitCount > 0 && !hasError;

  // Show success only if explicitly allowed per field, or never per field
  if (showSuccess && showSuccessPerField) {
    return (
      <Alert
        variant="default"
        className="border-green-600 bg-green-50 text-green-800 py-2"
      >
        <CheckCircle2 className="h-4 w-4" />
        <AlertDescription className="font-medium">
          {successMessage}
        </AlertDescription>
      </Alert>
    );
  }

  if (hasError) {
    return (
      <Alert variant="destructive" className="py-2">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{errorMessage}</AlertDescription>
      </Alert>
    );
  }

  // Return nothing if no message
  return null;
};
