import z from "zod";

//* Password
export const controlledPasswordSchema = z
  .string()
  .min(12, { message: "Password must be at least 8 characters" })
  .max(128, { message: "Password must be at most 64 characters" })
  .regex(/[a-z]/, {
    message: "Password must contain at least one lowercase letter",
  })
  .regex(/[A-Z]/, {
    message: "Password must contain at least one uppercase letter",
  })
  .regex(/[0-9]/, { message: "Password must contain at least one number" })
  .regex(/[!@#$%^&*(),.?":{}|<>_\-]/, {
    message: "Password must contain at least one special character",
  })
  .refine((value) => !/\s/.test(value), {
    message: "Password must not contain spaces",
  });

export const passwordSchema = z
  .string()
  .min(8, { message: "Password must be at least 8 characters" });

export const registerSchema = z
  .object({
    email: z.email(),
    name: z.string().trim().toLowerCase().min(1),
    password: controlledPasswordSchema,
    confirmPassword: passwordSchema,
  })
  .refine((value) => value.password === value.confirmPassword, {
    error: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegisterSchema = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.email(),
  password: passwordSchema,
});

export type LoginSchema = z.infer<typeof loginSchema>;


