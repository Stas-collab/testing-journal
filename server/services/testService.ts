import { Test } from "../config/db";
import { TestRepository, ResultRepository } from "../repositories/interfaces";
import { notFound } from "../errors/AppError";
import { testSchema, parseOrThrow } from "../validation/schemas";

export class TestService {
  constructor(
    private tests: TestRepository,
    private results: ResultRepository,
  ) {}

  /** Правильні відповіді бачить лише викладач. */
  private forRole(test: Test, role?: string): Test {
    if (role === "teacher") return test;
    return {
      ...test,
      questions: test.questions.map((q) => ({ ...q, correctAnswer: "" })),
    };
  }

  private async find(id: string) {
    const test = await this.tests.findById(id);
    if (!test) throw notFound("Тест");
    return test;
  }

  async list(role?: string) {
    return (await this.tests.findAll()).map((t) => this.forRole(t, role));
  }

  async getById(id: string, role?: string) {
    return this.forRole(await this.find(id), role);
  }

  private normalize(input: unknown) {
    const data = parseOrThrow(testSchema, input);
    return { ...data, maxScore: data.maxScore ?? data.questions.length };
  }

  create(input: unknown): Promise<Test> {
    return this.tests.create({
      id: `test-${Date.now()}`,
      ...this.normalize(input),
      createdAt: new Date().toISOString(),
    });
  }

  async update(id: string, input: unknown): Promise<Test> {
    const data = this.normalize(input);
    await this.find(id);
    return (await this.tests.update(id, data))!;
  }

  async remove(id: string): Promise<void> {
    await this.tests.delete(id);
    await this.results.deleteByTest(id);
  }
}
