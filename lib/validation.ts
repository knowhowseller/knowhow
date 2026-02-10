import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8)
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const goalSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(["IN_PROGRESS", "COMPLETED", "ON_HOLD"]),
  startDate: dateString,
  endDate: dateString
});

export const planSchema = z.object({
  goalId: z.string().optional(),
  type: z.enum(["YEAR", "MONTH", "WEEK", "DAY"]),
  title: z.string().min(1),
  detail: z.string().optional(),
  dueDate: dateString,
  completed: z.boolean().optional()
});

export const habitSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  frequencyType: z.enum(["DAILY", "WEEKLY"]),
  targetCount: z.number().min(1).max(7)
});

export const habitLogSchema = z.object({
  habitId: z.string(),
  date: dateString,
  completed: z.boolean(),
  memo: z.string().optional()
});
