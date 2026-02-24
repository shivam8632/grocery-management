"use client";

import { useCallback, useRef, useState, useEffect } from "react";
import { useController } from "react-hook-form";
import { Camera, Trash2, Upload } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * FormProfilePhotoController - A circular avatar-based profile photo upload component
 *
 * @param {Object} props
 * @param {string} props.name - Field name for react-hook-form
 * @param {Object} props.form - React Hook Form instance
 * @param {string} props.label - Label text (optional)
 * @param {string} props.accept - Accepted file types (default: "image/png,image/jpeg,image/jpg")
 * @param {number} props.maxSize - Max file size in bytes (default: 5MB)
 * @param {string} props.initialValue - Initial image URL for edit mode
 * @param {Function} props.onChange - Callback when file changes
 * @param {string} props.fallbackText - Text to show in avatar fallback (e.g., user initials)
 * @param {string} props.className - Additional CSS classes
 * @param {boolean} props.disabled - Disable the upload
 */
// Special value to indicate photo removal
export const REMOVE_PHOTO_FLAG = "__REMOVE__";

const FormProfilePhotoController = ({
  name,
  form,
  label,
  accept = "image/png,image/jpeg,image/jpg",
  maxSize = 5 * 1024 * 1024, // 5MB
  initialValue = null,
  onChange,
  fallbackText = "",
  className,
  disabled = false
}) => {
  const inputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(initialValue);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const hadInitialValue = useRef(!!initialValue);

  const {
    field,
    fieldState: { error: fieldError }
  } = useController({
    name,
    control: form.control
  });

  // Update preview when initialValue changes (e.g., when editing user)
  useEffect(() => {
    if (initialValue && !field.value) {
      setPreviewUrl(initialValue);
    }
  }, [initialValue, field.value]);

  // Validate and process file
  const processFile = useCallback((file) => {
    setError("");

    if (!file) return;

    // Check file type
    const acceptedTypes = accept.split(",").map(t => t.trim());
    if (!acceptedTypes.includes(file.type)) {
      setError("Invalid file type. Please upload JPG or PNG.");
      return;
    }

    // Check file size
    if (file.size > maxSize) {
      const maxSizeMB = (maxSize / (1024 * 1024)).toFixed(0);
      setError(`File too large. Maximum size is ${maxSizeMB}MB.`);
      return;
    }

    // Create preview URL
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    // Update form field
    field.onChange(file);

    // Call external onChange if provided
    if (onChange) {
      onChange(file);
    }
  }, [accept, maxSize, field, onChange]);

  // Handle file input change
  const handleFileChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
    // Reset input value to allow selecting same file again
    e.target.value = "";
  }, [processFile]);

  // Handle drag events
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setIsDragging(true);
    }
  }, [disabled]);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (disabled) return;

    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  }, [disabled, processFile]);

  // Handle remove photo
  const handleRemove = useCallback((e) => {
    e.stopPropagation();
    setPreviewUrl(null);
    setError("");
    // If there was an initial value (existing photo), set flag to indicate removal
    // Otherwise just set to null
    const removeValue = hadInitialValue.current ? REMOVE_PHOTO_FLAG : null;
    field.onChange(removeValue);
    if (onChange) {
      onChange(removeValue);
    }
  }, [field, onChange]);

  // Trigger file input click
  const handleClick = useCallback(() => {
    if (!disabled) {
      inputRef.current?.click();
    }
  }, [disabled]);

  // Get initials for fallback
  const getInitials = (text) => {
    if (!text) return "";
    return text
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const displayError = error || fieldError?.message;

  return (
    <div className={cn("flex flex-col items-center space-y-4", className)}>
      {label && (
        <label className="text-sm font-medium text-foreground">{label}</label>
      )}

      {/* Avatar with upload overlay */}
      <div
        className={cn(
          "relative group cursor-pointer",
          disabled && "cursor-not-allowed opacity-60"
        )}
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <Avatar
          className={cn(
            "h-32 w-32 border-4 border-background shadow-lg transition-all duration-200",
            isDragging && "ring-4 ring-primary ring-offset-2",
            !disabled && "group-hover:opacity-80"
          )}
        >
          {previewUrl ? (
            <AvatarImage src={previewUrl} alt="Profile preview" className="object-cover" />
          ) : (
            <AvatarFallback className="text-2xl bg-primary/10 text-primary">
              {fallbackText ? getInitials(fallbackText) : <Camera className="h-8 w-8" />}
            </AvatarFallback>
          )}
        </Avatar>

        {/* Hover overlay */}
        {!disabled && (
          <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <div className="text-white text-center">
              <Camera className="h-6 w-6 mx-auto mb-1" />
              <span className="text-xs font-medium">
                {previewUrl ? "Change" : "Upload"}
              </span>
            </div>
          </div>
        )}

        {/* Hidden file input */}
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
          disabled={disabled}
        />
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleClick}
          disabled={disabled}
        >
          <Upload className="h-4 w-4 mr-2" />
          {previewUrl ? "Change Photo" : "Upload Photo"}
        </Button>

        {previewUrl && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleRemove}
            disabled={disabled}
            className="text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Remove
          </Button>
        )}
      </div>

      {/* Help text */}
      <p className="text-xs text-center text-muted-foreground">
        Allowed formats: JPG, PNG<br />
        Max size: {(maxSize / (1024 * 1024)).toFixed(0)}MB
      </p>

      {/* Error message */}
      {displayError && (
        <p className="text-sm text-destructive text-center">{displayError}</p>
      )}
    </div>
  );
};

export default FormProfilePhotoController;
