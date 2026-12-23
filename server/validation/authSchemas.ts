import { z } from "zod";
import { studentSchema } from "./schemas";

export const registerSchema = studentSchema.extend({
  password: z
    .string({ message: "Пароль обов'язковий" })
    .min(6, "Пароль має містити щонайменше 6 символів"),
});

export const studentLoginSchema = z.object({
  email: z
    .string({ message: "Email обов'язковий" })
    .trim()
    .toLowerCase()
    .min(1, "Email обов'язковий"),
  password: z
    .string({ message: "Пароль обов'язковий" })
    .min(1, "Пароль обов'язковий"),
});

export const teacherLoginSchema = z.object({
  password: z
    .string({ message: "Пароль обов'язковий" })
    .min(1, "Пароль обов'язковий"),
});
