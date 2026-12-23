import crypto from "crypto";

function fromEnv(name: string, devFallback: () => string): string {
  const value = process.env[name];
  if (value) return value;
  if (process.env.NODE_ENV === "production") {
    throw new Error(`Не задано змінну середовища ${name}`);
  }
  console.warn(
    `[auth] ${name} не задано, використовується значення для розробки`,
  );
  return devFallback();
}

export const JWT_SECRET = fromEnv("JWT_SECRET", () =>
  crypto.randomBytes(32).toString("hex"),
);
export const TEACHER_PASSWORD = fromEnv("TEACHER_PASSWORD", () => "admin");
export const DEFAULT_STUDENT_PASSWORD =
  process.env.DEFAULT_STUDENT_PASSWORD || "student123";
export const TOKEN_TTL_SECONDS = 60 * 60 * 8;
