import { z } from "zod";

export const updateLocationSchema = z.object({
  locationId: z.string().uuid("Invalid location ID"),
  name: z
    .string()
    .min(1, "Location name is required")
    .max(255, "Location name is too long"),
  address: z
    .string()
    .max(500, "Address is too long")
    .optional()
    .or(z.literal("")),
  city: z
    .string()
    .max(100, "City name is too long")
    .optional()
    .or(z.literal("")),
  capacity: z
    .string()
    .optional()
    .or(z.literal(""))
    .transform((val) => {
      if (!val || val.trim() === "") return undefined;
      const num = Number(val);
      return isNaN(num) ? undefined : num;
    })
    .pipe(
      z
        .number()
        .int("Capacity must be a whole number")
        .min(1, "Capacity must be at least 1")
        .max(100000, "Capacity is too large")
        .optional()
    ),
});

export type UpdateLocationInput = z.infer<typeof updateLocationSchema>;
