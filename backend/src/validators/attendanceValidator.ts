import { z } from "zod";

export const clockInSchema = z.object({
  body: z.object({
    shiftId: z.string().optional(),
    notes: z.string().trim().max(500).optional(),
  }),
});

export const clockOutSchema = z.object({
  body: z.object({
    notes: z.string().trim().max(500).optional(),
  }),
});

export const attendanceHistorySchema = z.object({
  query: z.object({
    userId: z.string().optional(),
    from: z.iso.datetime().optional(),
    to: z.iso.datetime().optional(),
    month: z.coerce.number().int().min(1).max(12).optional(),
    year: z.coerce.number().int().min(2000).max(2100).optional(),
  }),
});

export const attendanceIdSchema = z.object({
  params: z.object({
    id: z.string().min(1, "Attendance ID is required"),
  }),
});