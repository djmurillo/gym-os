import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z
  .object({
    firstName: z
      .string()
      .min(1, "First name is required")
      .max(100, "First name is too long"),
    lastName: z
      .string()
      .min(1, "Last name is required")
      .max(100, "Last name is too long"),
    email: z.string().email("Please enter a valid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(72, "Password must be at most 72 characters"),
    confirmPassword: z.string(),
  })
  .check(
    (ctx) => {
      if (ctx.value.password !== ctx.value.confirmPassword) {
        ctx.issues.push({
          code: "custom",
          input: ctx.value.confirmPassword,
          path: ["confirmPassword"],
          message: "Passwords do not match",
        });
      }
    }
  );

export const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(72, "Password must be at most 72 characters"),
    confirmPassword: z.string(),
  })
  .check(
    (ctx) => {
      if (ctx.value.password !== ctx.value.confirmPassword) {
        ctx.issues.push({
          code: "custom",
          input: ctx.value.confirmPassword,
          path: ["confirmPassword"],
          message: "Passwords do not match",
        });
      }
    }
  );

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
