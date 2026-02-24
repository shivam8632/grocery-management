"use client";

import React from "react";
import { useFileUpload } from "@/hooks/use-file-upload";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { XIcon, UploadIcon, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const FormFileUploadController = ({
  name,
  form,
  label,
  accept = "image/*",
  maxSize = 5 * 1024 * 1024, // 5MB default
  multiple = false,
  maxFiles = 1,
  className,
  required = false,
  placeholder = "Choose file",
  initialValue = null // URL string for existing image
}) => {
  // Convert initialValue URL to FileMetadata format if provided
  const initialFiles = React.useMemo(() => {
    if (!initialValue || typeof initialValue !== 'string') {
      return [];
    }
    
    // Extract filename from URL or use a default
    const urlParts = initialValue.split('/');
    const filename = urlParts[urlParts.length - 1] || 'profile-photo.jpg';
    
    // Use a stable ID based on the URL to avoid hydration mismatches
    // Create a hash-like ID from the URL string
    const stableId = `existing-${initialValue.replace(/[^a-zA-Z0-9]/g, '-').substring(0, 50)}`;
    
    return [{
      id: stableId,
      name: filename,
      url: initialValue,
      size: 0, // Size unknown for existing images
      type: 'image/jpeg' // Default type, can be improved
    }];
  }, [initialValue]);

  const [
    { files, isDragging, errors },
    {
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
      openFileDialog,
      removeFile,
      getInputProps
    }
  ] = useFileUpload({
    accept,
    maxSize,
    multiple,
    maxFiles,
    initialFiles
  });

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field, fieldState }) => {
        // Sync files with form field
        // Only include actual File objects (new uploads), not FileMetadata (existing images)
        const currentFiles = files
          .map(f => f.file)
          .filter(file => file instanceof File);
        const hasFile = files.length > 0;
        
        // Update form field when files change
        React.useEffect(() => {
          if (currentFiles.length > 0) {
            // Only set new File objects in the form field
            field.onChange(multiple ? currentFiles : currentFiles[0] || null);
          } else {
            // If no new File objects, set form field to null
            // (existing FileMetadata previews are shown but don't go in form field)
            field.onChange(null);
          }
        }, [files.length, currentFiles.length, multiple, field]);
        
        return (
          <FormItem>
            {label && (
              <FormLabel>
                {label}
                {required && <span className="text-destructive ml-1">*</span>}
              </FormLabel>
            )}
            <FormControl>
              <div className="relative">
                <input {...getInputProps()} className="sr-only" suppressHydrationWarning />
                {hasFile ? (
                  <div className="flex items-center gap-3 border border-input rounded-md p-2 bg-background">
                    <div className="relative h-12 w-12 rounded-md border overflow-hidden flex-shrink-0">
                      <img
                        src={files[0].preview}
                        alt="Preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {files[0].file instanceof File 
                          ? files[0].file.name 
                          : files[0].file.name || 'Profile Photo'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {files[0].file instanceof File 
                          ? `${(files[0].file.size / 1024).toFixed(1)} KB`
                          : 'Existing photo'}
                      </p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          openFileDialog();
                        }}
                      >
                        <UploadIcon className="h-4 w-4 mr-1" />
                        Change
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          removeFile(files[0].id);
                        }}
                      >
                        <XIcon className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div
                    className={cn(
                      "flex items-center gap-2 border border-input rounded-md bg-background",
                      "hover:bg-accent transition-colors",
                      isDragging && "border-primary bg-accent/50",
                      fieldState.error && "border-destructive",
                      className
                    )}
                    onDragEnter={handleDragEnter}
                    onDragLeave={handleDragLeave}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="flex-shrink-0"
                      onClick={openFileDialog}
                    >
                      <ImageIcon className="h-4 w-4 mr-2" />
                      {placeholder}
                    </Button>
                    <span className="text-sm text-muted-foreground flex-1">
                      or drag and drop
                    </span>
                  </div>
                )}
                {errors.length > 0 && (
                  <p className="text-xs text-destructive mt-1">{errors[0]}</p>
                )}
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
};

export default FormFileUploadController;
