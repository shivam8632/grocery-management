import { z } from "zod";

const isServer = typeof window === "undefined";

const clientEnvSchema = z.object({
  NEXT_PUBLIC_API_URL: z.string().optional().default(""),
  NEXT_PUBLIC_IS_PRODUCTION: z.string().default("false")
});

const serverEnvSchema = clientEnvSchema.extend({
  NEXTAUTH_SECRET: z.string().optional().default(""),
  NEXTAUTH_URL: z.string().optional()
});

const envSchema = isServer ? serverEnvSchema : clientEnvSchema;

const envValues = {
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_IS_PRODUCTION: process.env.NEXT_PUBLIC_IS_PRODUCTION,
  ...(isServer && {
    NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
    NEXTAUTH_URL: process.env.NEXTAUTH_URL
  })
};

const parsedEnv = envSchema.safeParse(envValues);

const env = parsedEnv.success
  ? parsedEnv.data
  : {
      NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || "",
      NEXT_PUBLIC_IS_PRODUCTION: process.env.NEXT_PUBLIC_IS_PRODUCTION || "false",
      ...(isServer && {
        NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET || "",
        NEXTAUTH_URL: process.env.NEXTAUTH_URL
      })
    };

export default env;
