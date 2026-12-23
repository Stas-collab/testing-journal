import crypto from "crypto";
import bcrypt from "bcryptjs";
import { StudentRepository } from "../repositories/interfaces";
import { StudentService } from "./studentService";
import { AppError } from "../errors/AppError";
import { parseOrThrow } from "../validation/schemas";
import {
  registerSchema,
  studentLoginSchema,
  teacherLoginSchema,
} from "../validation/authSchemas";
import { signToken } from "./tokens";
import { TEACHER_PASSWORD, DEFAULT_STUDENT_PASSWORD } from "../config/auth";

const digest = (value: string) =>
  crypto.createHash("sha256").update(value).digest();

export class AuthService {
  constructor(
    private students: StudentRepository,
    private studentService: StudentService,
  ) {}

  private studentSession(student: { id: string; name: string; group: string }) {
    return {
      token: signToken({ role: "student", userId: student.id }),
      session: {
        role: "student" as const,
        userId: student.id,
        userName: `${student.name} (${student.group})`,
      },
    };
  }

  async loginStudent(input: unknown) {
    const { email, password } = parseOrThrow(studentLoginSchema, input);
    const student = await this.students.findByEmail(email);
    const valid = student?.passwordHash
      ? await bcrypt.compare(password, student.passwordHash)
      : false;
    if (!student || !valid)
      throw new AppError(401, "Невірний email або пароль");
    return this.studentSession(student);
  }

  async loginTeacher(input: unknown) {
    const { password } = parseOrThrow(teacherLoginSchema, input);
    if (!crypto.timingSafeEqual(digest(password), digest(TEACHER_PASSWORD))) {
      throw new AppError(401, "Невірний пароль викладача");
    }
    return {
      token: signToken({ role: "teacher", userId: "teacher-admin" }),
      session: {
        role: "teacher" as const,
        userId: "teacher-admin",
        userName: "Проф. Іван Петрович",
      },
    };
  }

  async register(input: unknown) {
    const { password, ...profile } = parseOrThrow(registerSchema, input);
    const student = await this.studentService.create(profile, password);
    return this.studentSession(student);
  }

  /** Студентам без пароля (seed, старі дані) ставить пароль за замовчуванням. */
  async ensureStudentPasswords() {
    const all = await this.students.findAll();
    const missing = all.filter((s) => !s.passwordHash);
    if (missing.length === 0) return;
    const hash = await bcrypt.hash(DEFAULT_STUDENT_PASSWORD, 10);
    for (const s of missing) {
      await this.students.update(s.id, { passwordHash: hash });
    }
  }
}
