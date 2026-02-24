"use client";

import { useState } from "react";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

const FormInputController = ({
  name,
  form,
  placeholder,
  label,
  disabled,
  type = "text",
  className,
  onClick,
  value,
  defaultValue,
  readOnly,
  onKeyDown,
  onChange,
  onBlur,
  required,
  min,
  max,
  step
}) => {
  const isNumberType = type === "number";
  const isPasswordType = type === "password";
  const [showPassword, setShowPassword] = useState(false);
  const effectiveMin = isNumberType ? (min !== undefined ? min : 0) : undefined;
  const blockNegativeInput = isNumberType && effectiveMin !== undefined && effectiveMin >= 0;

  const handleKeyDown = (e) => {
    if (blockNegativeInput) {
      if (e.key === "-" || e.key === "−") e.preventDefault();
    }
    onKeyDown?.(e);
  };

  return (
    <FormField
      control={form?.control}
      name={name}
      render={({ field, fieldState }) => (
        <FormItem>
          {label && (
            <FormLabel>
              {label}
              {required && <span className="text-destructive">*</span>}
            </FormLabel>
          )}
          <FormControl>
            <div className="relative">
              <Input
                {...field}
                onClick={onClick}
                onKeyDown={handleKeyDown}
                disabled={disabled}
                value={value !== undefined ? value : (field.value ?? "")}
                readOnly={readOnly && readOnly}
                defaultValue={defaultValue && defaultValue}
                className={cn(
                  isPasswordType && "pr-10",
                  fieldState.error && "input-error border-[var(--danger)]",
                  className
                )}
                placeholder={placeholder}
                type={isPasswordType ? (showPassword ? "text" : "password") : type}
                min={isNumberType ? (min !== undefined ? min : 0) : undefined}
                max={isNumberType ? (max !== undefined ? max : undefined) : undefined}
                step={isNumberType ? (step !== undefined ? step : "any") : undefined}
                onChange={(e) => {
                  const val = e.target.value;

                  if (isNumberType) {
                    const parsed = val === "" ? "" : Number(val);
                    let next = parsed;
                    if (
                      parsed !== "" &&
                      !Number.isNaN(parsed) &&
                      effectiveMin !== undefined &&
                      parsed < effectiveMin
                    ) {
                      next = effectiveMin;
                    }
                    if (
                      parsed !== "" &&
                      !Number.isNaN(parsed) &&
                      max !== undefined &&
                      parsed > max
                    ) {
                      next = max;
                    }
                    field.onChange(next);
                    onChange?.(next);
                    return;
                  }

                  field.onChange(val);
                  onChange?.(val);
                }}
                onBlur={(e) => {
                  field.onBlur(e);
                  onBlur?.(e);
                }}
              />
              {isPasswordType && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute top-0 right-0 h-full px-2 hover:bg-transparent"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowPassword(!showPassword);
                  }}
                  disabled={disabled}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? (
                    <EyeOff className="text-muted-foreground h-4 w-4" />
                  ) : (
                    <Eye className="text-muted-foreground h-4 w-4" />
                  )}
                </Button>
              )}
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default FormInputController;
