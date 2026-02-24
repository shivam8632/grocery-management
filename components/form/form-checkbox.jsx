"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { cn } from "@/lib/utils";

// const FormCheckboxController = ({
//   name,
//   form,
//   items = [],
//   label,
//   className,
//   defaultValue,
// }) => {
//   // Determine if this is a single checkbox (no items) or multiple checkboxes (items array)
//   const isMultiple = items && items.length > 0;

//   if (isMultiple) {
//     // Multiple checkboxes - field value should be an array
//     return (
//       <FormField
//         control={form.control}
//         name={name}
//         defaultValue={defaultValue || []}
//         render={({ field, fieldState }) => {
//           const selectedValues = field.value || [];

//           return (
//             <FormItem>
//               {label && (
//                 <div className="mb-2">
//                   <FormLabel className={cn("text-base", fieldState.error && "text-destructive")}>
//                     {label}
//                   </FormLabel>
//                 </div>
//               )}

//               <div className={className}>
//                 {items.map((item) => {
//                   const itemValue = item.value;
//                   const isChecked = selectedValues.includes(itemValue);

//                   return (
//                     <div
//                       key={item.id || itemValue}
//                       className="flex flex-row items-center space-x-3 space-y-0"
//                     >
//                       <label className="flex cursor-pointer flex-row items-center space-x-3">
//                         <FormControl>
//                           <Checkbox
//                             checked={isChecked}
//                             onCheckedChange={(checked) => {
//                               const current = selectedValues || [];
//                               const updated = checked
//                                 ? [...current, itemValue]
//                                 : current.filter((val) => val !== itemValue);

//                               field.onChange(updated);
//                             }}
//                           />
//                         </FormControl>
//                         <span className="text-sm font-normal">
//                           {item.label}
//                         </span>
//                       </label>
//                     </div>
//                   );
//                 })}
//               </div>

//               <FormMessage />
//             </FormItem>
//           );
//         }}
//       />
//     );
//   }

//   // Single checkbox - field value should be boolean
//   return (
//     <FormField
//       control={form?.control}
//       name={name}
//       defaultValue={defaultValue !== undefined ? defaultValue : false}
//       render={({ field, fieldState }) => (
//         <FormItem>
//           <div className="flex flex-row items-center space-x-3 space-y-0">
//             <FormControl>
//               <Checkbox
//                 checked={field.value || false}
//                 onCheckedChange={field.onChange}
//                 id={name}
//               />
//             </FormControl>
//             {label && (
//               <FormLabel
//                 htmlFor={name}
//                 className={cn(
//                   "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
//                   fieldState.error && "text-destructive"
//                 )}
//               >
//                 {label}
//               </FormLabel>
//             )}
//           </div>
//           <FormMessage />
//         </FormItem>
//       )}
//     />
//   );
// };

const FormCheckboxController = ({
  name,
  form,
  items = [],
  label,
  className,
  defaultValue,
  checked: controlledChecked,
  onCheckedChange: controlledOnChange,
  required
}) => {
  const isMultiple = items && items.length > 0;

  if (isMultiple) {
    return (
      <FormField
        control={form.control}
        name={name}
        defaultValue={defaultValue || []} // array of selected values
        render={({ field, fieldState }) => {
          const selectedValues = field.value || [];

          return (
            <FormItem>
              {label && (
                <div className="mb-2">
                  <FormLabel className={cn("text-base", fieldState.error && "text-destructive")}>
                    {label}
                    {required && <span className="text-destructive">*</span>}
                  </FormLabel>
                </div>
              )}

              <div className={className}>
                {items.map((item) => {
                  const itemValue = item.value;
                  const isChecked = selectedValues.includes(itemValue);
                  const isControlled = controlledChecked !== undefined;

                  return (
                    <div
                      key={item.id || itemValue}
                      className="flex flex-row items-center space-y-0 space-x-3">
                      <label className="flex cursor-pointer flex-row items-center space-x-3">
                        <FormControl>
                          <Checkbox
                            checked={isControlled ? controlledChecked : isChecked}
                            onCheckedChange={(checked) => {
                              if (isControlled && controlledOnChange) {
                                controlledOnChange(itemValue, checked);
                              } else {
                                const current = selectedValues || [];
                                const updated = checked
                                  ? [...current, itemValue]
                                  : current.filter((val) => val !== itemValue);

                                field.onChange(updated);
                              }
                            }}
                          />
                        </FormControl>
                        <span className="text-sm font-normal">{item.label}</span>
                      </label>
                    </div>
                  );
                })}
              </div>

              <FormMessage />
            </FormItem>
          );
        }}
      />
    );
  }

  return (
    <FormField
      control={form?.control}
      name={name}
      defaultValue={defaultValue !== undefined ? defaultValue : false}
      render={({ field, fieldState }) => {
        const isControlled = controlledChecked !== undefined;

        return (
          <FormItem>
            <div className="flex flex-row items-center space-y-0 space-x-3">
              <FormControl>
                <Checkbox
                  checked={isControlled ? controlledChecked : field.value || false}
                  onCheckedChange={(checked) => {
                    if (isControlled && controlledOnChange) {
                      controlledOnChange(checked);
                    } else {
                      field.onChange(checked);
                    }
                  }}
                  id={name}
                />
              </FormControl>

              {label && (
                <FormLabel
                  htmlFor={name}
                  className={cn(
                    "text-sm leading-none font-medium",
                    fieldState.error && "text-destructive"
                  )}>
                  {label}
                </FormLabel>
              )}
            </div>
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
};

export default FormCheckboxController;
