import { z } from "zod";

import { SERVICE_TYPES } from "@/lib/constants";
import { normalizePhone } from "@/lib/utils";

export const leadInputSchema = z.object({
  customerName: z.string().trim().min(2, "Customer name must be at least 2 characters long."),
  phone: z
    .string()
    .trim()
    .transform((value) => normalizePhone(value))
    .refine((value) => value.length >= 7, "Phone number must contain at least 7 digits."),
  city: z.string().trim().min(2, "City must be at least 2 characters long."),
  serviceType: z.enum(SERVICE_TYPES),
  description: z.string().trim().min(10, "Description must be at least 10 characters long.")
});

export const webhookSchema = z.object({
  eventId: z.string().trim().min(3, "eventId is required.")
});
