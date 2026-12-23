import bcrypt from "bcryptjs";
import {
  StudentRepository,
  ResultRepository,
} from "../repositories/interfaces";
import { badRequest, notFound } from "../errors/AppError";
import { studentSchema, parseOrThrow } from "../validation/schemas";
import { DEFAULT_STUDENT_PASSWORD } from "../config/auth";
import { publicStudent, PublicStudent } from "./sanitize";

export class StudentService {
  constructor(
    private students: StudentRepository,
    private results: ResultRepository,
  ) {}

  async list(): Promise<PublicStudent[]> {
    return (await this.students.findAll()).map(publicStudent);
  }

  async getById(id: string): Promise<PublicStudent> {
    const student = await this.students.findById(id);
    if (!student) throw notFound("Студента");
    return publicStudent(student);
  }

  async create(
    input: unknown,
    password: string = DEFAULT_STUDENT_PASSWORD,
  ): Promise<PublicStudent> {
    const data = parseOrThrow(studentSchema, input);
    if (await this.students.findByEmail(data.email)) {
      throw badRequest("Email вже використовується іншим студентом");
    }
    const created = await this.students.create({
      id: `std-${Date.now()}`,
      ...data,
      passwordHash: await bcrypt.hash(password, 10),
      createdAt: new Date().toISOString(),
    });
    return publicStudent(created);
  }

  async update(id: string, input: unknown): Promise<PublicStudent> {
    const data = parseOrThrow(studentSchema, input);
    await this.getById(id);

    const duplicate = await this.students.findByEmail(data.email);
    if (duplicate && duplicate.id !== id) {
      throw badRequest("Email вже використовується іншим студентом");
    }
    return publicStudent((await this.students.update(id, data))!);
  }

  async remove(id: string): Promise<void> {
    await this.students.delete(id);
    await this.results.deleteByStudent(id);
  }
}
