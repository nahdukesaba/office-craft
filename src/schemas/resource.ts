import { z } from "zod";

export const resourceSchema = z.object({
  name: z.string().min(2),
  description: z.string().min(2),
  type: z.enum(["room", "car", "bike", "equipment"]),
  photoUrl: z.string().url().optional().or(z.literal("")),
  isAvailable: z.boolean(),
  color: z
    .string()
    .regex(/^#([0-9a-fA-F]{6})$/)
    .optional()
    .or(z.literal("")),
  location: z.string().optional(),
  capacity: z.coerce.number().int().min(1).optional(),
  licensePlate: z.string().optional(),
  fuelType: z.enum(["gasoline", "diesel", "electric", "hybrid"]).optional(),
  requiresLoanDocument: z.boolean().optional(),
  loanReturnRequired: z.boolean().optional(),
  stockGood: z.coerce.number().int().min(0).optional(),
  stockDamaged: z.coerce.number().int().min(0).optional(),
});
export type ResourceValues = z.infer<typeof resourceSchema>;
