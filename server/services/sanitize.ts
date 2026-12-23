import { Student } from "../config/db";

export type PublicStudent = Omit<Student, "passwordHash">;

export function publicStudent(student: Student): PublicStudent {
  const { passwordHash, ...rest } = student;
  return rest;
}
