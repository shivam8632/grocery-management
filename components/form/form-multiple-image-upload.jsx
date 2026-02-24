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
import { XIcon, UploadIcon, ImageIcon, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const FormMultipleImageUploadController = ({
  name,
  form,
  label,
  accept = "image/*",
  maxSize = 5 * 1024 * 1024, // 5MB default
  maxFiles = 10,
  className,
  required = false,
  placeholder = "Upload Images",
  uploadOption,
  typeOption,
  initialValues = [],
  onRemoveExistingFile,
}) => {
  const [removedFiles, setRemovedFiles] = React.useState([]);
  // Preserve last non-empty initial so we don't lose API-loaded media when form re-renders (e.g. after adding new file)
  const lastInitialRef = React.useRef([]);

  // Convert initialValues URLs to FileMetadata format if provided
  // Exclude files that have been removed
  // Supports both string URLs and object format { filePath, fileName, type, originalName }
  const initialFiles = React.useMemo(() => {
    const raw = initialValues && Array.isArray(initialValues) ? initialValues : [];
    const effective = raw.length > 0 ? raw : lastInitialRef.current;
    if (raw.length > 0) lastInitialRef.current = raw;

    if (!effective || effective.length === 0) {
      return [];
    }

    // Normalize items to get URL - handle both string and object formats (ignore File instances from form value)
    const normalizedItems = effective.map(item => {
      if (typeof item === 'string') {
        return { url: item, fileName: null, type: null };
      }
      if (item && typeof item === 'object' && !(item instanceof File) && item.filePath) {
        return {
          url: item.filePath,
          fileName: item.originalName || item.fileName,
          type: item.type,
          mediaId: item.id
        };
      }
      return null;
    }).filter(Boolean);

    // Filter out removed files
    const validItems = normalizedItems.filter(item => {
      return !removedFiles.includes(item.url);
    });

    return validItems.map((item, index) => {
      const url = item.url;
      const urlParts = url.split('/');
      const filename = item.fileName || urlParts[urlParts.length - 1] || `file-${index + 1}`;

      // Use provided type or detect from extension
      let type = item.type || '';
      if (!type) {
        const ext = (filename.split('.').pop() || '').toLowerCase();
        if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) type = 'image/' + ext;
        else if (['mp4', 'mov', 'webm', 'ogg'].includes(ext)) type = 'video/' + ext;
        else if (['pdf'].includes(ext)) type = 'application/pdf';
        else if (['doc', 'docx'].includes(ext)) type = 'application/msword';
        else type = 'application/octet-stream';
      }

      const stableId = `${filename.replace(/[^a-zA-Z0-9]/g, '-')}-${index}`;

      return {
        id: stableId,
        name: filename,
        url: url,
        size: 0, // unknown
        type,
        ...(item.mediaId != null && { mediaId: item.mediaId })
      };
    }).filter(Boolean);
  }, [initialValues, removedFiles]);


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
    multiple: true,
    maxFiles,
    initialFiles
  });


  const [previewImage, setPreviewImage] = React.useState(null);
  const [previewOpen, setPreviewOpen] = React.useState(false);

  const handlePreview = (preview) => {
    setPreviewImage(preview);
    setPreviewOpen(true);
  };

  const BASE_URL = "https://appendix-crm-api.jurl.in";


  return (
    <>
      <FormField
        control={form.control}
        name={name}
        render={({ field, fieldState }) => {
          // Sync files with form field
          // Only include actual File objects (new uploads), not FileMetadata (existing images)
          const currentFiles = React.useMemo(() => {
            return files
              .map(f => f.file)
              .filter(file => file instanceof File);
          }, [files]);

          const hasFiles = files.length > 0;

          // Track previous files to prevent infinite loops
          const prevFilesKeyRef = React.useRef('');
          const onChangeRef = React.useRef(field.onChange);

          // Update ref when onChange changes
          React.useEffect(() => {
            onChangeRef.current = field.onChange;
          }, [field.onChange]);

          // Update form field when files change
          React.useEffect(() => {
            // Create a stable identifier for current files
            const filesKey = files.map(f => f.id).sort().join(',');

            // Only update if files actually changed
            if (filesKey !== prevFilesKeyRef.current) {
              prevFilesKeyRef.current = filesKey;

              if (currentFiles.length > 0) {
                onChangeRef.current(currentFiles);
              } else {
                // If no new File objects, set form field to empty array
                onChangeRef.current([]);
              }
            }
          }, [files, currentFiles]);

          return (
            <FormItem>
              {label && (
                <FormLabel>
                  {label}
                  {required && <span className="text-destructive ml-1">*</span>}
                </FormLabel>
              )}
              <FormControl>
                <div className="space-y-3">
                  <input {...getInputProps()} className="sr-only" suppressHydrationWarning />

                  {/* Upload Area */}
                  <div
                    className={cn(
                      "flex items-center gap-2 border-2 border-dashed rounded-md bg-background p-4 min-h-[92px]",
                      "hover:bg-accent transition-colors cursor-pointer",
                      isDragging && "border-primary bg-accent/50",
                      fieldState.error && "border-destructive",
                      className
                    )}
                    onDragEnter={handleDragEnter}
                    onDragLeave={handleDragLeave}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    onClick={openFileDialog}
                  >
                    <UploadIcon className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">
                        {placeholder}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {uploadOption ?? "Drag and drop images here, or click to select"}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Max {maxFiles} {typeOption ? `${typeOption}s` : "images"}, {maxSize / (1024 * 1024)}MB per {typeOption || "image"}
                      </p>
                    </div>
                  </div>

                  {/* Image Grid */}
                  {hasFiles && (
                    <div className="flex flex-wrap gap-3">
                      {files.map((fileItem) => {
                        const preview = fileItem.preview || fileItem.url;
                        const fileName = fileItem.file ? fileItem.file.name : fileItem.name || "File";
                        // Determine type
                        const ext = (fileName.split(".").pop() || "").toLowerCase();
                        const isImage = fileItem.file?.type.startsWith("image") || ["jpg", "jpeg", "png", "gif", "webp"].includes(ext);
                        const isVideo = fileItem.file?.type.startsWith("video") || ["mp4", "mov", "webm", "ogg"].includes(ext);
                        const isDocument = fileItem.file?.type === "application/pdf" || ["pdf", "doc", "docx"].includes(ext);

                        return (
                          <div key={fileItem.id} className="relative group border rounded-md overflow-hidden bg-background w-[100px]">
                            {/* Preview */}
                            <div className="h-[80px] w-full relative bg-muted flex items-center justify-center">
                              {isImage ? (
                                <img
                                  src={preview}
                                  alt={fileName}
                                  className="w-full h-full object-cover rounded-t-md"
                                />
                              ) : isVideo ? (
                                <video
                                  src={preview}
                                  className="h-full w-full object-cover rounded-t-md"
                                />
                              ) : isDocument ? (
                                <div className="flex flex-col items-center justify-center text-xs text-muted-foreground">
                                  <p>Document</p>
                                  <p className="truncate">{fileName}</p>
                                </div>
                              ) : (
                                <div className="flex flex-col items-center justify-center text-xs text-muted-foreground">
                                  <p>File</p>
                                  <p className="truncate">{fileName}</p>
                                </div>
                              )}

                              {/* Overlay */}
                              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                                <Button
                                  type="button"
                                  variant="secondary"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={(e) => {
                                    e.stopPropagation();

                                    const ext = (fileName.split(".").pop() || "").toLowerCase();
                                    const isDocument = fileItem.file?.type === "application/pdf" || ["pdf", "doc", "docx"].includes(ext);

                                    if (isDocument) {
                                      window.open(preview, "_blank");
                                    } else {
                                      handlePreview({
                                        preview,
                                        type: fileItem.file?.type || fileItem.type || "",
                                        name: fileName
                                      });
                                    }
                                  }}
                                >
                                  <Eye className="h-3 w-3" />
                                </Button>


                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    removeFile(fileItem.id);
                                    if (!(fileItem.file instanceof File) && onRemoveExistingFile) {
                                      const fileUrl = fileItem.preview || fileItem.file?.url || fileItem.url;
                                      const mediaId = fileItem.file?.mediaId;

                                      if (fileUrl || mediaId != null) {
                                        if (fileUrl) {
                                          setRemovedFiles(prev => {
                                            if (!prev.includes(fileUrl)) {
                                              return [...prev, fileUrl];
                                            }
                                            return prev;
                                          });
                                        }
                                        // Pass media id when available (for delete payload), else legacy URL
                                        onRemoveExistingFile(mediaId != null ? mediaId : (fileUrl ? fileUrl.replace(BASE_URL, "") : undefined));
                                      }
                                    }
                                  }}
                                >
                                  <XIcon className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>

                            {/* File Info */}
                            <div className="p-1">
                              <p className="text-[10px] font-medium truncate" title={fileName}>
                                {fileName.length > 10 ? fileName.substring(0, 10) + "..." : fileName}
                              </p>
                              <p className="text-[10px] text-muted-foreground">
                                {isImage ? "Image" : isVideo ? "Video" : isDocument ? "Document" : "File"}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}


                  {/* Errors */}
                  {errors.length > 0 && (
                    <div className="space-y-1">
                      {errors.map((error, index) => (
                        <p key={index} className="text-xs text-destructive">
                          {error}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          );
        }}
      />

      {/* Preview Dialog */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Preview</DialogTitle>
          </DialogHeader>

          {previewImage && (
            <div className="flex items-center justify-center">
              {previewImage.type?.startsWith("image") ||
                /\.(jpg|jpeg|png|gif|webp)$/i.test(previewImage.name) ? (
                <img
                  src={previewImage.preview}
                  alt={previewImage.name}
                  className="max-w-full max-h-[80vh] object-contain rounded-md"
                />
              ) : previewImage.type?.startsWith("video") ||
                /\.(mp4|mov|webm|ogg)$/i.test(previewImage.name) ? (
                <video
                  src={previewImage.preview}
                  controls
                  className="max-w-full max-h-[80vh] rounded-md"
                />
              ) : previewImage.type === "application/pdf" ||
                /\.pdf$/i.test(previewImage.name) ? (
                <Button
                  variant="outline"
                  onClick={() => window.open(previewImage.preview, "_blank")}
                >
                  Open PDF in new tab
                </Button>
              ) : (
                <p>Cannot preview this file type</p>
              )}
            </div>
          )}

        </DialogContent>
      </Dialog>


    </>
  );
};

export default FormMultipleImageUploadController;
