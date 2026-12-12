import { z } from "zod";

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(120, "Full name must be under 120 characters"),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .max(160, "Email must be under 160 characters")
    .transform((v) => v.toLowerCase()),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be under 128 characters")
    .refine(
      (val) => /[A-Za-z]/.test(val) && /\d/.test(val),
      "Password must contain at least one letter and one number"
    ),
  turnstileToken: z
    .string()
    .trim()
    .min(1, "Please complete the verification check")
    .max(2048),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .transform((v) => v.toLowerCase()),
  password: z.string().min(1, "Password is required").max(128),
  turnstileToken: z
    .string()
    .trim()
    .min(1, "Please complete the verification check")
    .max(2048),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const verifyEmailSchema = z.object({
  token: z.string().trim().min(16, "Invalid verification token").max(256),
});

export const resendVerificationSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .transform((v) => v.toLowerCase()),
});
