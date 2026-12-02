import { z } from "zod";

const emptyToUndefined = (value: unknown) => {
  if (typeof value === "string" && value.trim() === "") return undefined;
  return value;
};

const phonePattern = /^[0-9+\-().\s]+$/;

export const studentBodySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter at least 2 characters.")
    .max(80, "Name must be 80 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(120, "Email must be 120 characters or fewer.")
    .transform((value) => value.toLowerCase()),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a phone number with at least 7 digits.")
    .max(30, "Phone must be 30 characters or fewer.")
    .regex(phonePattern, "Use digits, spaces, and + - ( ) only.")
    .refine((value) => value.replace(/\D/g, "").length >= 7, "Enter a phone number with at least 7 digits."),
  class: z
    .string()
    .trim()
    .min(1, "Enter a class.")
    .max(40, "Class must be 40 characters or fewer."),
  status: z.enum(["Active", "Inactive"], {
    errorMap: () => ({ message: "Status must be Active or Inactive." }),
  }),
});

export const listQuerySchema = z.object({
  search: z.preprocess(emptyToUndefined, z.string().trim().max(80).optional()),
  status: z.preprocess(emptyToUndefined, z.enum(["Active", "Inactive"]).optional()),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(8),
  sortBy: z.enum(["name", "createdAt"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export const idParamSchema = z.object({
  id: z.string().uuid("Student id must be a UUID."),
});

export type StudentBody = z.infer<typeof studentBodySchema>;
export type ListQuery = z.infer<typeof listQuerySchema>;
