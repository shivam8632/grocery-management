import { z } from "zod";

export const contactSchema = z.object({
  salutation: z.string().optional(),
  name: z.string().min(2, "Full name must be at least 2 characters"),
  contactType: z.enum(["Individual", "Company"], {
    required_error: "Please select contact type"
  }),
  phone: z.string().optional(),
  alternatePhone: z.string().optional(),
  email: z.string().email("Please enter a valid email address").optional().or(z.literal("")),
  source: z.string().optional(),
  dob: z.string().optional().or(z.date().optional()),
  assignedAgentId: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
  profilePhoto: z.any().optional()
});

export const addContactSchema = contactSchema;
export const editContactSchema = contactSchema;
