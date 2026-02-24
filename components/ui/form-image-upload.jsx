"use client";

import {
  AlertCircleIcon,
  ImageIcon,
  UploadIcon,
  XIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";

export function FormImageUpload({
  files,
  isDragging,
  errors,
  handlers
}) {
  const {
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
    openFileDialog,
    removeFile,
    getInputProps
  } = handlers;

  return (
    <div className="flex flex-col gap-2">
      <div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        data-dragging={isDragging || undefined}
        data-files={files.length > 0 || undefined}
        className="border-input data-[dragging=true]:bg-accent/50 has-[input:focus]:border-ring has-[input:focus]:ring-ring/50 relative flex min-h-52 flex-col items-center overflow-hidden rounded-xl border border-dashed p-4 transition-colors not-data-[files]:justify-center has-[input:focus]:ring-[3px]">

        <input {...getInputProps()} className="sr-only" />

        {files.length > 0 ? (
          <div className="flex w-full flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium">
                Uploaded Files ({files.length})
              </h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openFileDialog}>
                <UploadIcon className="size-3.5 opacity-60" />
                Add more
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {files.map((file) => (
                <div
                  key={file.id}
                  className="bg-accent relative aspect-square rounded-md border">
                  <img
                    src={file.preview}
                    alt=""
                    className="size-full object-cover rounded-[inherit]"
                  />
                  <Button
                    type="button"
                    size="icon"
                    className="absolute -top-2 -right-2 size-6 rounded-full"
                    onClick={() => removeFile(file.id)}>
                    <XIcon className="size-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center">
            <div className="mb-2 flex size-11 items-center justify-center rounded-full border">
              <ImageIcon className="size-4 opacity-60" />
            </div>
            <p className="text-sm font-medium">Drop your images here</p>
            <p className="text-xs text-muted-foreground">
              PNG or JPG (max. 5MB)
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-4"
              onClick={openFileDialog}>
              <UploadIcon className="opacity-60" />
              Select images
            </Button>
          </div>
        )}
      </div>

      {errors.length > 0 && (
        <div className="text-destructive flex items-center gap-1 text-xs">
          <AlertCircleIcon className="size-3" />
          {errors[0]}
        </div>
      )}
    </div>
  );
}
