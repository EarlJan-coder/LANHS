import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string().min(1),
  CLERK_SECRET_KEY: z.string().min(1),
  CLERK_WEBHOOK_SECRET: z.string().min(1),
  RESEND_API_KEY: z.string().min(1),
  REGISTRAR_EMAIL: z.string().email(),
  UPSTASH_REDIS_REST_URL: z.string().url(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1),
});

const envParse = envSchema.safeParse(process.env);

if (!envParse.success) {
  const missingKeys = envParse.error.errors.map((err) => err.path.join(".")).join(", ");
  console.error("❌ Invalid or missing environment variables:", missingKeys);
  throw new Error("Invalid environment variables");
}

export const env = envParse.data;
