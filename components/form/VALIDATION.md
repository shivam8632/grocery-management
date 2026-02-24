# Form Controllers - Validation Guide

All form controllers support validation through **Zod schema** with react-hook-form. Each controller also has built-in validation props for HTML5 validation and visual indicators.

## Validation Approach

### 1. Schema-Based Validation (Recommended)
Use **Zod** schema with `zodResolver` for comprehensive validation. This is the primary validation method.

### 2. HTML5 Validation Props
Controllers support HTML5 validation props for client-side validation.

### 3. Visual Indicators
All controllers automatically show:
- Required indicator (`*`) when `required` prop is true
- Error styling when validation fails
- Error messages via `FormMessage` component

---

## FormInputController

### HTML5 Validation Props
```jsx
<FormInputController
  name="name"
  form={form}
  label="Name"
  
  // HTML5 Validation Props
  required          // Shows * indicator and makes field required
  type="email"      // Validates email format (client-side)
  type="url"        // Validates URL format (client-side)
  type="number"     // Number input type
  min={18}          // Minimum value (for number type)
  max={120}         // Maximum value (for number type)
  step="0.01"       // Step value (for number type)
  
  // Other props
  placeholder="Enter name"
  disabled={false}
  readOnly={false}
/>
```

### Zod Schema Validation Example
```jsx
import { z } from "zod";

const schema = z.object({
  // Text validation
  name: z.string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be less than 50 characters"),
  
  // Email validation
  email: z.string()
    .email("Please enter a valid email address")
    .min(5, "Email must be at least 5 characters"),
  
  // URL validation
  website: z.string()
    .url("Please enter a valid URL")
    .optional()
    .or(z.literal("")),
  
  // Number validation
  age: z.coerce.number()
    .min(18, "Must be at least 18 years old")
    .max(120, "Must be less than 120 years old")
    .optional(),
  
  // Phone validation
  phone: z.string()
    .regex(/^\+?[1-9]\d{1,14}$/, "Please enter a valid phone number")
    .optional(),
  
  // Password validation
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
});
```

---

## FormTextAreaController

### HTML5 Validation Props
```jsx
<FormTextAreaController
  name="description"
  form={form}
  label="Description"
  
  // Validation Props
  required          // Shows * indicator
  rows={4}          // Number of rows
  
  // Other props
  placeholder="Enter description"
  disabled={false}
  readOnly={false}
/>
```

### Zod Schema Validation Example
```jsx
const schema = z.object({
  description: z.string()
    .min(10, "Description must be at least 10 characters")
    .max(500, "Description must be less than 500 characters")
    .optional(),
  
  notes: z.string()
    .max(1000, "Notes must be less than 1000 characters")
    .optional()
});
```

---

## FormSelectController

### HTML5 Validation Props
```jsx
<FormSelectController
  name="category"
  form={form}
  label="Category"
  
  // Validation Props
  required          // Shows * indicator and prevents empty selection
  
  // Options
  options={[
    { value: "electronics", label: "Electronics" },
    { value: "clothing", label: "Clothing" },
    { value: "books", label: "Books", disabled: true } // Disabled option
  ]}
  
  // Other props
  placeholder="Select category"
  disabled={false}
/>
```

### Zod Schema Validation Example
```jsx
const schema = z.object({
  category: z.string()
    .min(1, "Please select a category")
    .refine((val) => val !== "", {
      message: "Category is required"
    }),
  
  country: z.enum(["us", "uk", "ca", "au"], {
    errorMap: () => ({ message: "Please select a valid country" })
  })
});
```

---

## FormCheckboxController

### HTML5 Validation Props
```jsx
// Single Checkbox (Boolean)
<FormCheckboxController
  name="terms"
  form={form}
  label="I accept the terms and conditions"
  defaultValue={false}
/>

// Multiple Checkboxes (Array)
<FormCheckboxController
  name="permissions"
  form={form}
  label="Permissions"
  items={[
    { value: "read", label: "Read Access" },
    { value: "write", label: "Write Access" },
    { value: "delete", label: "Delete Access" }
  ]}
  defaultValue={[]}
/>
```

### Zod Schema Validation Example
```jsx
const schema = z.object({
  // Single checkbox (boolean)
  terms: z.boolean()
    .refine((val) => val === true, {
      message: "You must accept the terms and conditions"
    }),
  
  active: z.boolean()
    .default(false),
  
  // Multiple checkboxes (array)
  permissions: z.array(z.string())
    .min(1, "Please select at least one permission")
    .max(5, "You can select up to 5 permissions")
    .optional(),
  
  notifications: z.array(z.enum(["email", "sms", "push"]))
    .optional()
});
```

---

## FormRadioController

### HTML5 Validation Props
```jsx
<FormRadioController
  name="payment_method"
  form={form}
  label="Payment Method"
  
  // Validation Props
  required          // Shows * indicator
  
  // Options
  options={[
    { value: "credit_card", label: "Credit Card" },
    { value: "debit_card", label: "Debit Card" },
    { value: "paypal", label: "PayPal" },
    { value: "bank_transfer", label: "Bank Transfer", disabled: true }
  ]}
  
  // Other props
  defaultValue=""
/>
```

### Zod Schema Validation Example
```jsx
const schema = z.object({
  payment_method: z.enum(
    ["credit_card", "debit_card", "paypal", "bank_transfer"],
    {
      required_error: "Please select a payment method",
      invalid_type_error: "Invalid payment method"
    }
  ),
  
  priority: z.string()
    .min(1, "Please select a priority level")
    .optional()
});
```

---

## Complete Validation Example

```jsx
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form } from "@/components/ui/form";
import {
  FormInputController,
  FormTextAreaController,
  FormSelectController,
  FormCheckboxController,
  FormRadioController
} from "@/components/form";

// Complete validation schema
const formSchema = z.object({
  // Text inputs
  name: z.string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be less than 50 characters"),
  
  email: z.string()
    .email("Please enter a valid email address"),
  
  age: z.coerce.number()
    .min(18, "Must be at least 18 years old")
    .max(120, "Must be less than 120 years old")
    .optional(),
  
  // Textarea
  description: z.string()
    .min(10, "Description must be at least 10 characters")
    .max(500, "Description must be less than 500 characters")
    .optional(),
  
  // Select
  category: z.string()
    .min(1, "Please select a category"),
  
  // Checkboxes
  terms: z.boolean()
    .refine((val) => val === true, {
      message: "You must accept the terms and conditions"
    }),
  
  permissions: z.array(z.string())
    .min(1, "Please select at least one permission")
    .optional(),
  
  // Radio
  payment_method: z.enum(
    ["credit_card", "debit_card", "paypal"],
    {
      required_error: "Please select a payment method"
    }
  )
});

export default function MyForm() {
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      age: undefined,
      description: "",
      category: "",
      terms: false,
      permissions: [],
      payment_method: ""
    }
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        {/* With validation props */}
        <FormInputController
          name="name"
          form={form}
          label="Name"
          required
          type="text"
        />
        
        <FormInputController
          name="email"
          form={form}
          label="Email"
          required
          type="email"
        />
        
        <FormInputController
          name="age"
          form={form}
          label="Age"
          type="number"
          min={18}
          max={120}
        />
        
        <FormTextAreaController
          name="description"
          form={form}
          label="Description"
          required
          rows={4}
        />
        
        <FormSelectController
          name="category"
          form={form}
          label="Category"
          required
          options={[...]}
        />
        
        <FormCheckboxController
          name="terms"
          form={form}
          label="I accept the terms"
        />
        
        <FormCheckboxController
          name="permissions"
          form={form}
          label="Permissions"
          items={[...]}
        />
        
        <FormRadioController
          name="payment_method"
          form={form}
          label="Payment Method"
          required
          options={[...]}
        />
      </form>
    </Form>
  );
}
```

---

## Validation Features

### Automatic Features
✅ **Error Display**: All controllers automatically show validation errors via `FormMessage`  
✅ **Error Styling**: Error states are automatically applied (red borders)  
✅ **Required Indicator**: Shows `*` when `required` prop is true  
✅ **Real-time Validation**: Validates on blur and submit  
✅ **Custom Error Messages**: Zod allows custom error messages for each rule  

### Best Practices
1. **Use Zod schema** for all validation logic
2. **Use `required` prop** for visual indicators only
3. **Define validation in schema**, not in components
4. **Provide helpful error messages** in Zod schema
5. **Use appropriate input types** (`email`, `url`, `number`) for HTML5 validation

---

## Common Validation Patterns

### Email Validation
```jsx
email: z.string().email("Invalid email format")
```

### URL Validation
```jsx
website: z.string().url("Invalid URL format").optional()
```

### Phone Validation
```jsx
phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number")
```

### Password Strength
```jsx
password: z.string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Must contain uppercase letter")
  .regex(/[a-z]/, "Must contain lowercase letter")
  .regex(/[0-9]/, "Must contain number")
  .regex(/[^A-Za-z0-9]/, "Must contain special character")
```

### Date Validation
```jsx
birthdate: z.date()
  .max(new Date(), "Birthdate cannot be in the future")
  .refine((date) => {
    const age = new Date().getFullYear() - date.getFullYear();
    return age >= 18;
  }, "Must be at least 18 years old")
```

### Array Minimum/Maximum
```jsx
tags: z.array(z.string())
  .min(1, "Select at least one tag")
  .max(5, "Select up to 5 tags")
```
