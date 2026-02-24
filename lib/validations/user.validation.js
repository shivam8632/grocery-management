import { z } from "zod";

/**
 * Login form validation schema
 * Username can be email or username, but if it looks like email, validate as email
 * Auto-trims leading and trailing spaces
 */
export const loginSchema = z.object({
  username: z
    .string()
    .min(1, "Username is required.")
    .trim()
    .refine(
      (val) => {
        if (!val || val.length === 0) {
          return false;
        }
        if (val.includes("@")) {
          return z.string().email().safeParse(val).success;
        }
        return val.length > 0;
      },
      {
        message: "Please enter a valid email address."
      }
    ),
  password: z.string().min(1, "Password is required.")
});

/**
 * Forgot Password form validation schema
 * Auto-trims leading and trailing spaces
 * Validates email format only
 */
export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, "Email address is required.")
    .trim()
    .email("Please enter a valid email address.")
});

/**
 * Password validation schema with strong requirements
 */
export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters long.")
  .regex(/[A-Z]/, "Password must include at least 1 uppercase letter.")
  .regex(/[a-z]/, "Password must include at least 1 lowercase letter.")
  .regex(/[0-9]/, "Password must include at least 1 numeric digit.")
  .regex(/[^A-Za-z0-9]/, "Password must include at least 1 special character.")
  .refine((val) => !val.includes(" "), {
    message: "Password must not contain spaces."
  });

/**
 * Reset Password (from email link) form validation schema
 */
export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password.")
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"]
  });

/**
 * Base user form fields (shared between add and edit)
 */
const baseUserFields = {
  name: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional(),
  status: z.boolean().default(true),
  profilePhoto: z.any().optional()
};

/**
 * Create dynamic Add User schema with userTypes from API
 * @param {string[]} validUserTypes - Array of valid user type values from API
 */
export const createAddUserSchema = (validUserTypes = []) => {
  const userTypeSchema = validUserTypes.length > 0
    ? z.enum(validUserTypes, {
        required_error: "Please select user type"
      })
    : z.string().min(1, "Please select user type");

  return z
    .object({
      ...baseUserFields,
      password: passwordSchema,
      confirmPassword: z.string(),
      roleId: z.string().optional(),
      userType: userTypeSchema
    })
    .refine(
      (data) => {
        if (!data.password || !data.confirmPassword) {
          return true;
        }
        return data.password === data.confirmPassword;
      },
      {
        message: "Passwords do not match.",
        path: ["confirmPassword"]
      }
    );
};

/**
 * Create dynamic Edit User schema with userTypes from API
 * Password fields are optional for editing
 * @param {string[]} validUserTypes - Array of valid user type values from API
 */
export const createEditUserSchema = (validUserTypes = []) => {
  const userTypeSchema = validUserTypes.length > 0
    ? z.enum(validUserTypes, {
        required_error: "Please select user type"
      })
    : z.string().min(1, "Please select user type");

  return z
    .object({
      ...baseUserFields,
      password: passwordSchema.optional().or(z.literal("")),
      confirmPassword: z.string().optional().or(z.literal("")),
      roleId: z.string().min(1, "Please select a role"),
      userType: userTypeSchema
    })
    .refine(
      (data) => {
        if (!data.password || !data.confirmPassword) {
          return true;
        }
        return data.password === data.confirmPassword;
      },
      {
        message: "Passwords do not match.",
        path: ["confirmPassword"]
      }
    );
};

// Default schemas with fallback user types (for backward compatibility)
const DEFAULT_USER_TYPES = ["SuperAdmin", "Manager", "Agent"];

export const addUserSchema = createAddUserSchema(DEFAULT_USER_TYPES);
export const editUserSchema = createEditUserSchema(DEFAULT_USER_TYPES);
