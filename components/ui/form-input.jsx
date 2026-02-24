"use client";

import React from "react";
import { Controller, useFormContext } from "react-hook-form";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { cn } from "@/lib/utils";
import { AlertController } from "./AlertController";
import { Label } from "./label";

const InputController = ({
  name,
  label,
  type = "text",
  placeholder,
  disabled,
  required,
  className,
  rows = 4,
  inputClassName,
  onValueChange, // ✅ NEW
  ...props
}) => {
  const methods = useFormContext();

  if (!methods) {
    throw new Error("InputController must be used inside FormProvider");
  }

  const { control, formState } = methods;
  const { errors, submitCount, isSubmitSuccessful } = formState;
  const errorMessage = errors?.[name]?.message;

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <div className={cn("space-y-2", className)}>
          {label && (
            <Label className={cn(error && "text-destructive")} htmlFor={name}>
              {label}
              {required && <span>*</span>}
            </Label>
          )}

          {type === "textarea" ? (
            <Textarea
              id={name}
              value={field.value ?? ""}
              onBlur={field.onBlur}
              disabled={disabled}
              placeholder={placeholder}
              rows={rows}
              className={cn(
                "bg-bgSurface resize-none",
                error && "border-destructive focus-visible:ring-destructive",
                inputClassName
              )}
              onChange={(e) => {
                field.onChange(e);
                onValueChange?.(e.target.value); // ✅ CALLBACK
              }}
              {...props}
            />
          ) : (
            <Input
              id={name}
              type={type}
              value={field.value ?? ""}
              onBlur={field.onBlur}
              disabled={disabled}
              placeholder={placeholder}
              autoFocus={false}
              className={cn(
                "bg-bgSurface",
                error && "border-destructive focus-visible:ring-destructive",
                inputClassName
              )}
              onChange={(e) => {
                field.onChange(e);
                onValueChange?.(e.target.value); // ✅ CALLBACK
              }}
              {...props}
            />
          )}

          <AlertController
            errorMessage={errorMessage}
            submitCount={submitCount}
            isSubmitSuccessful={isSubmitSuccessful}
            successMessage="Saved successfully!"
            showSuccessPerField={false}
          />
        </div>
      )}
    />
  );
};

export default InputController;
