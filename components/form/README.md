# Form Controllers

This folder contains form controller components that are **safe from shadcn CLI updates**.

## Why separate from `components/ui`?

The `components/ui` folder is managed by shadcn CLI. When you run `npx shadcn@latest add` or update commands, files in that folder may be overwritten. By keeping our custom form controllers in `components/form`, they remain safe from any CLI updates.

## Components

### FormInputController
Unified input controller that supports both text and number types. Simply pass the `type` prop to specify the input type.

```jsx
import { FormInputController } from "@/components/form";

// Text input
<FormInputController
  name="name"
  form={form}
  label="Name"
  placeholder="Enter name"
  required
  type="text"  // or "email", "tel", "url", "password", etc.
/>

// Number input
<FormInputController
  name="age"
  form={form}
  label="Age"
  placeholder="Enter age"
  type="number"
  min={18}
  max={120}
  required
/>
```

### FormSelectController
Select dropdown controller with support for icons.

```jsx
import { FormSelectController } from "@/components/form";

<FormSelectController
  name="category"
  form={form}
  label="Category"
  placeholder="Select category"
  options={[
    { value: "electronics", label: "Electronics" },
    { value: "clothing", label: "Clothing" }
  ]}
/>
```

### FormTextAreaController
Textarea controller for multi-line text input.

```jsx
import { FormTextAreaController } from "@/components/form";

<FormTextAreaController
  name="description"
  form={form}
  label="Description"
  placeholder="Enter description"
  rows={4}
/>
```

### FormCheckboxController
Unified checkbox controller that automatically handles both single (boolean) and multiple (array) checkboxes based on whether `items` prop is provided.

**Single Checkbox (Boolean):** When `items` prop is not provided or empty, treats the field as a boolean.

**Multiple Checkboxes (Array):** When `items` array is provided, automatically manages an array of selected values.

```jsx
import { FormCheckboxController } from "@/components/form";

// Single checkbox (boolean)
<FormCheckboxController
  name="active"
  form={form}
  label="Account is active"
/>

// Multiple checkboxes (array) - pass items prop
<FormCheckboxController
  name="permissions"
  form={form}
  label="Permissions"
  items={[
    { value: "read", label: "Read Access" },
    { value: "write", label: "Write Access" },
    { value: "delete", label: "Delete Access" }
  ]}
  className="space-y-3"
/>
```

### FormRadioController
Radio button group controller for single selection from multiple options.

```jsx
import { FormRadioController } from "@/components/form";

<FormRadioController
  name="payment_method"
  form={form}
  label="Payment Method"
  options={[
    { value: "credit_card", label: "Credit Card" },
    { value: "debit_card", label: "Debit Card" },
    { value: "paypal", label: "PayPal" }
  ]}
  required
/>
```

## Usage Example

```jsx
"use client";

import { useForm } from "react-hook-form";
import { Form } from "@/components/ui/form";
import {
  FormInputController,
  FormSelectController,
  FormTextAreaController,
  FormCheckboxController,
  FormRadioController
} from "@/components/form";

export default function MyForm() {
  const form = useForm({
    defaultValues: {
      name: "",
      category: "",
      description: "",
      active: false
    }
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FormInputController
          name="name"
          form={form}
          label="Name"
          required
        />
        
        <FormSelectController
          name="category"
          form={form}
          label="Category"
          options={[
            { value: "electronics", label: "Electronics" }
          ]}
        />
        
        <FormTextAreaController
          name="description"
          form={form}
          label="Description"
        />
        
        {/* Single checkbox - no items prop */}
        <FormCheckboxController
          name="active"
          form={form}
          label="Active"
        />
        
        {/* Multiple checkboxes - with items prop */}
        <FormCheckboxController
          name="permissions"
          form={form}
          label="Permissions"
          items={[
            { value: "read", label: "Read" },
            { value: "write", label: "Write" }
          ]}
        />
        
        {/* Radio buttons */}
        <FormRadioController
          name="payment_method"
          form={form}
          label="Payment Method"
          options={[
            { value: "credit", label: "Credit Card" },
            { value: "debit", label: "Debit Card" }
          ]}
        />
      </form>
    </Form>
  );
}
```

## Validation

All controllers support validation through **Zod schema** with react-hook-form. Each controller also has built-in validation props:

### Validation Options

- **Schema-Based Validation**: Use Zod schema with `zodResolver` (recommended)
- **HTML5 Validation Props**: `required`, `min`, `max`, `step`, `type`
- **Automatic Error Display**: All controllers show validation errors via `FormMessage`
- **Error Styling**: Error states are automatically applied (red borders)

### Validation Props by Controller

**FormInputController:**
- `required` - Shows * indicator and makes field required
- `type` - Input type (text, email, url, number, tel, password)
- `min`, `max`, `step` - For number type validation

**FormTextAreaController:**
- `required` - Shows * indicator

**FormSelectController:**
- `required` - Shows * indicator and prevents empty selection

**FormCheckboxController:**
- `defaultValue` - Default value (boolean for single, array for multiple)

**FormRadioController:**
- `required` - Shows * indicator

For detailed validation examples and patterns, see [VALIDATION.md](./VALIDATION.md)

## Notes

- All controllers use the `FormField` pattern from shadcn/ui
- They require a `form` prop from `useForm()` hook
- Error handling is built-in with `FormMessage`
- Validation is handled through Zod schema (recommended approach)
- HTML5 validation props are supported for client-side validation
