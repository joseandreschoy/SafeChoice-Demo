import { z } from "zod";

const requiredText = (fieldName: string) =>
  z
    .string()
    .trim()
    .min(1, `${fieldName} is required.`);

export const loginSchema = z.object({
  email: z.string().email().transform((value) => value.trim().toLowerCase()),
  password: requiredText("Password"),
  role: z.enum(["dermatologist", "patient"]),
});

export const registerPatientSchema = z.object({
  name: requiredText("Name"),
  email: z.string().email().transform((value) => value.trim().toLowerCase()),
  password: z.string().min(6, "Password must be at least 6 characters long."),
});

export const createProductSchema = z.object({
  treatmentId: z.string().uuid(),
  name: requiredText("Product name"),
  description: requiredText("Product description"),
  link: z.string().url("Product link must be a valid URL."),
});

export const createTreatmentSchema = z.object({
  title: requiredText("Treatment title"),
  description: requiredText("Treatment description"),
  condition: requiredText("Condition"),
  skinType: requiredText("Skin type"),
  severity: requiredText("Severity"),
});

export const prescriptionMutationSchema = z.object({
  treatmentId: z.string().uuid(),
  action: z.enum(["save", "utilize"]),
});

export const basketMutationSchema = z.object({
  productId: z.string().uuid(),
  productType: z.enum(["treatment", "endorsed"]),
});
