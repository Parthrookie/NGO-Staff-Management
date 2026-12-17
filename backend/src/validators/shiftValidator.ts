import { z } from "zod";

export const createShiftSchema = z.object({
  body: z.object({
    userId: z.string().min(1, "Staff user ID is required"),
    templateId: z.string().optional(),
    startsAt: z.iso.datetime(),
    endsAt: z.iso.datetime(),
    breakMinutes: z.number().int().min(0).default(0),
  }).refine(
    (data) => new Date(data.endsAt) > new Date(data.startsAt),
    {
      message: "Shift end time must be after start time",
      path: ["endsAt"],
    }
  ),
});

export const updateShiftSchema = z.object({
  params: z.object({
    id: z.string().min(1, "Shift ID is required"),
  }),
  body: z.object({
    startsAt: z.iso.datetime().optional(),
    endsAt: z.iso.datetime().optional(),
    breakMinutes: z.number().int().min(0).optional(),
    status: z.enum(["SCHEDULED", "COMPLETED", "CANCELLED"]).optional(),
  }).refine(
    (data) => Object.keys(data).length > 0,
    { message: "At least one field must be provided" }
  ),
});

export const getShiftsSchema = z.object({
  query: z.object({
    userId: z.string().optional(),
    status: z.enum(["SCHEDULED", "COMPLETED", "CANCELLED"]).optional(),
    from: z.iso.datetime().optional(),
    to: z.iso.datetime().optional(),
  }),
});

export const shiftIdSchema = z.object({
  params: z.object({
    id: z.string().min(1, "Shift ID is required"),
  }),
});