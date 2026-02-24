"use client";

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const FormSelectController = ({
  name,
  form,
  label,
  className,
  placeholder = "Select an option",
  options,
  disabled,
  onChange,
  defaultValue,
  required,
  dropdownClass
}) => {
  const capitalizeFirst = (text = "") => text.charAt(0).toUpperCase() + text.slice(1);

  return (
    <FormField
      control={form?.control}
      name={name}
      render={({ field, fieldState }) => (
        <FormItem className={`${dropdownClass}`}>
          {label && (
            <FormLabel>
              {label}
              {required && <span className="text-destructive">*</span>}
            </FormLabel>
          )}
          <Select
            value={field.value === "" ? undefined : field.value}
            onValueChange={(value) => {
              const finalValue = value === "" ? undefined : value;
              field.onChange(finalValue);
              onChange?.(finalValue);
            }}
            disabled={disabled}>
            <FormControl>
              <SelectTrigger
                className={cn(
                  "border-input h-12 w-full rounded bg-white !shadow-none",
                  fieldState.error ? "border-red-500" : "",
                  className
                )}>
                <SelectValue
                  placeholder={placeholder}
                  value={
                    field.value === "" || field.value === undefined ? placeholder : field.value
                  }
                />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {options
                ?.filter((option) => option.value !== "" && option.value != null)
                .map((option, index) => (
                  <SelectItem
                    key={`${option.value}-${index}`}
                    value={String(option.value)}
                    disabled={option.disabled}>
                    {option.icon ? (
                      <>
                        <option.icon className="mr-2 inline h-5 w-5" />
                        {capitalizeFirst(option.label)}
                      </>
                    ) : (
                      capitalizeFirst(option.label)
                    )}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default FormSelectController;
