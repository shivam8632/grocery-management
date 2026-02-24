"use client";

import { useRef } from "react";
import { Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/ui/product-image";
import { toast } from "sonner";

const ACCEPT = "image/jpeg,image/png,image/webp";
const MAX_SIZE_MB = 2;

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function ProductImageUpload({
  value,
  onChange,
  alt = "Product",
  disabled
}: {
  value?: string;
  onChange: (value: string) => void;
  alt?: string;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      toast.error(`Image must be under ${MAX_SIZE_MB}MB`);
      return;
    }
    try {
      const base64 = await fileToBase64(file);
      onChange(base64);
    } catch {
      toast.error("Failed to process image");
    }
    e.target.value = "";
  };

  const handleClear = () => {
    onChange("");
  };

  return (
    <div className="flex items-center gap-4">
      <div className="relative">
        <ProductImage src={value || undefined} alt={alt} size="lg" />
        {value && (
          <button
            type="button"
            onClick={handleClear}
            disabled={disabled}
            className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600 disabled:opacity-50">
            <X className="h-3 w-3" />
          </button>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          onChange={handleFileChange}
          disabled={disabled}
          className="hidden"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={disabled}>
          <Upload className="mr-2 h-4 w-4" />
          Upload Image
        </Button>
        <p className="text-muted-foreground text-xs">
          JPG, PNG, WEBP (max {MAX_SIZE_MB}MB)
        </p>
      </div>
    </div>
  );
}
