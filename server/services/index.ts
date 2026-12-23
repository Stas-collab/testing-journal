import { getRepositories } from "../repositories";
import { StudentService } from "./studentService";
import { TestService } from "./testService";
import { ResultService } from "./resultService";
import { AnalyticsService } from "./analyticsService";
import { AuthService } from "./authService";

export function getServices() {
  const r = getRepositories();
  const students = new StudentService(r.students, r.results);
  return {
    students,
    tests: new TestService(r.tests, r.results),
    results: new ResultService(r.results, r.students, r.tests),
    analytics: new AnalyticsService(r.results, r.tests, r.students),
    auth: new AuthService(r.students, students),
  };
}
