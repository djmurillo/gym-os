import { z } from "zod";

export const adminCheckInSchema = z.object({
  qrCode: z
    .string()
    .min(1, "QR code is required")
    .regex(/^GF-[a-f0-9]+-[a-z0-9]+$/, "Invalid QR code format"),
});

export type AdminCheckInInput = z.infer<typeof adminCheckInSchema>;

export const attendanceHistoryQuerySchema = z.object({
  search: z.string().optional().default(""),
  status: z
    .enum(["all", "checked_in", "checked_out", "auto_timeout"])
    .optional()
    .default("all"),
  dateFrom: z.string().optional().default(""),
  dateTo: z.string().optional().default(""),
  page: z
    .string()
    .optional()
    .default("1")
    .transform((val) => Math.max(1, parseInt(val, 10) || 1)),
  pageSize: z
    .string()
    .optional()
    .default("20")
    .transform((val) => Math.min(100, Math.max(1, parseInt(val, 10) || 20))),
});

export type AttendanceHistoryQuery = z.infer<
  typeof attendanceHistoryQuerySchema
>;
