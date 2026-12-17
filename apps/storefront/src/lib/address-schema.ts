import { z } from "zod";

export const addressSchema = z.object({
  label: z.string().trim().optional(),
  name: z.string().trim().min(1, "Name is required."),
  address1: z.string().trim().min(1, "Address line 1 is required."),
  address2: z.string().trim().optional(),
  city: z.string().trim().min(1, "City is required."),
  region: z.string().trim().optional(),
  postalCode: z.string().trim().optional(),
  country: z.string().trim().min(1, "Country is required."),
  phone: z.string().trim().optional(),
  isDefault: z.boolean().optional(),
});

export type AddressFormValues = z.infer<typeof addressSchema>;
