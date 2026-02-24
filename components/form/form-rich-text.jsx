"use client";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import { RichTextEditor } from "@/components/ui/custom/tiptap/rich-text-editor";
import { cn } from "@/lib/utils";

const FormRichTextController = ({
  name,
  form,
  placeholder,
  label,
  content,
  className,
  disabled = false,
  value,
  required,
  editorContentClassName,
  ...props
}) => {
  return (
    <FormField
      control={form?.control}
      name={name}
      render={({ field, fieldState }) => (
        <FormItem>
          {label && (
            <FormLabel>
              {label}
              {required && <span className="text-destructive ml-1">*</span>}
            </FormLabel>
          )}
          {content && <p className="text-sm text-gray-500">{content}</p>}
          <FormControl>
            <RichTextEditor
              value={value !== undefined ? value : (field.value ?? "")}
              onChange={(html) => {
                field.onChange(html);
              }}
              placeholder={placeholder}
              editable={!disabled}
              editorContentClassName={cn(
                "p-4",
                editorContentClassName
              )}
              className={cn(
                fieldState.error
                  ? "border-destructive focus-within:ring-2 focus-within:ring-destructive"
                  : "",
                disabled && "opacity-50 cursor-not-allowed",
                className
              )}
              {...props}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default FormRichTextController;
