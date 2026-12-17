import { z } from "zod";

export const overtimeQuerySchema = z.object({
  query: z.object({
    userId: z.string().min(1).optional(),
    from: z.iso.datetime(),
    to: z.iso.datetime(),
  }).refine(
    (data) => new Date(data.to) > new Date(data.from),
    {
      message: "End date must be after start date",
      path: ["to"],
    }
  ),
});