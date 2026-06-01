import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
  rememberMe: z.boolean().optional(),
});

export const registerSchema = z.object({
  name: z.string().min(3, "Enter your full name."),
  email: z.string().email("Enter a valid email address."),
  phone: z.string().min(9, "Enter a valid phone number."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  modules: z.string().min(3, "Add at least one module (comma separated)."),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email address."),
});

export const resetPasswordSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters."),
  confirmPassword: z.string().min(8, "Confirm your password."),
}).refine((values) => values.password === values.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
});

export const contactSchema = z.object({
  name: z.string().min(3, "Enter your name."),
  email: z.string().email("Enter a valid email address."),
  subject: z.string().min(3, "Enter a subject."),
  message: z.string().min(20, "Write at least 20 characters."),
});
