"use client";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

const FormRadioController = ({
  name,
  form,
  label,
  options = [],
  className,
  defaultValue,
  required
}) => {
  return (
    <FormField
      control={form?.control}
      name={name}
      defaultValue={defaultValue || ""}
      render={({ field, fieldState }) => (
        <FormItem>
          {label && (
            <FormLabel className={fieldState.error ? "text-destructive" : ""}>
              {label}
              {required && <span className="text-destructive ml-1">*</span>}
            </FormLabel>
          )}
          <FormControl>
            <RadioGroup
              value={field.value || ""}
              onValueChange={(value) => {
                field.onChange(value);
                // Trigger validation after value change
                setTimeout(() => {
                  form.trigger(name);
                }, 0);
              }}
              className={className || "space-y-3"}
            >
              {options.map((option) => (
                <div key={option.value} className="flex items-center space-x-2">
                  <RadioGroupItem
                    value={option.value}
                    id={`${name}-${option.value}`}
                    disabled={option.disabled}
                  />
                  <Label
                    htmlFor={`${name}-${option.value}`}
                    className="text-sm font-normal cursor-pointer peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {option.icon ? (
                      <>
                        <option.icon className="mr-2 inline h-4 w-4" />
                        {option.label}
                      </>
                    ) : (
                      option.label
                    )}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default FormRadioController;
