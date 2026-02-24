"use client";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const FormTextAreaController = ({
  name,
  form,
  placeholder,
  label,
  content,
  className,
  disabled = false,
  value,
  defaultValue,
  readOnly,
  onKeyDown,
  onChange,
  required,
  rows = 4
}) => {
  return (
    <FormField
      control={form?.control}
      name={name}
      render={({ field, fieldState }) => (
        <FormItem>
          {label && (
            <FormLabel className="pb-0.5">
              {label}
              {required && <span className="text-destructive ml-1">*</span>}
            </FormLabel>
          )}
          {content && <p className="text-sm text-gray-500">{content}</p>}
          <FormControl>
            <Textarea
              {...field}
              onKeyDown={onKeyDown}
              disabled={disabled}
              value={value !== undefined ? value : (field.value ?? "")}
              readOnly={readOnly && readOnly}
              defaultValue={defaultValue && defaultValue}
              className={cn(
                "resize-none bg-white border-input",
                fieldState.error
                  ? "border-destructive focus-visible:ring-destructive"
                  : "",
                className
              )}
              placeholder={placeholder}
              rows={rows}
              onChange={(e) => {
                field.onChange(e);
                onChange?.(e);
              }}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default FormTextAreaController;
