import { z } from "zod";

export const clientStatusSchema = z.enum(["LEAD", "ACTIVE", "INACTIVE"]);
export const taskPrioritySchema = z.enum(["LOW", "MEDIUM", "HIGH"]);
export const taskStatusSchema = z.enum(["TODO", "IN_PROGRESS", "COMPLETED"]);

export const clientFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(120, "Full name must be under 120 characters"),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .max(160, "Email must be under 160 characters"),
  phone: z
    .string()
    .trim()
    .max(40, "Phone number must be under 40 characters")
    .refine(
      (val) => val === "" || /^[+\d\s().-]{7,40}$/.test(val),
      "Enter a valid phone number"
    ),
  company: z
    .string()
    .trim()
    .max(120, "Company name must be under 120 characters"),
  jobTitle: z
    .string()
    .trim()
    .max(120, "Job title must be under 120 characters"),
  status: clientStatusSchema,
  source: z
    .string()
    .trim()
    .max(80, "Source must be under 80 characters"),
  notes: z
    .string()
    .trim()
    .max(2000, "Notes must be under 2000 characters"),
});

export type ClientFormValues = z.infer<typeof clientFormSchema>;

export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Task title must be at least 2 characters")
    .max(160, "Task title must be under 160 characters"),
  description: z
    .string()
    .trim()
    .max(1500, "Description must be under 1500 characters"),
  clientId: z.string().trim().min(1, "Please select a related client"),
  priority: taskPrioritySchema,
  status: taskStatusSchema,
  dueDate: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || !Number.isNaN(Date.parse(val)),
      "Enter a valid due date"
    ),
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;

export const noteFormSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Note cannot be empty")
    .max(2000, "Note must be under 2000 characters"),
});

export type NoteFormValues = z.infer<typeof noteFormSchema>;

export const userProfileFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(120, "Full name must be under 120 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  role: z
    .string()
    .trim()
    .min(2, "Role must be at least 2 characters")
    .max(80, "Role must be under 80 characters"),
  companyName: z
    .string()
    .trim()
    .max(120, "Company name must be under 120 characters"),
  dateFormat: z.enum(["MMM d, yyyy", "yyyy-MM-dd", "dd/MM/yyyy"]),
  defaultPageSize: z.union([z.literal(10), z.literal(20), z.literal(50)]),
});

export type UserProfileFormValues = z.infer<typeof userProfileFormSchema>;
