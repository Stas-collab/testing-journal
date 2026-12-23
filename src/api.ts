import { Student, Test, Result, TestAnalysis, Recommendations } from "./types";

export interface Session {
  role: "student" | "teacher";
  userId: string | null;
  userName: string;
  token: string;
}

export interface AuthResponse {
  token: string;
  session: { role: "student" | "teacher"; userId: string; userName: string };
}

const SESSION_KEY = "test_app_session";

function getSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

function getHeaders(): HeadersInit {
  const headers: HeadersInit = { "Content-Type": "application/json" };
  const session = getSession();
  if (session?.token) {
    headers["Authorization"] = `Bearer ${session.token}`;
  }
  return headers;
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const hadSession = !!getSession();
  const response = await fetch(url, {
    ...options,
    headers: {
      ...getHeaders(),
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    // Токен недійсний або прострочений: повертаємо користувача на сторінку входу
    if (response.status === 401 && hadSession) {
      localStorage.removeItem(SESSION_KEY);
      window.location.reload();
    }

    let errMsg = "Помилка сервера";
    try {
      const errData = await response.json();
      errMsg = errData.message || errMsg;
    } catch {
      // ignore
    }
    throw new Error(errMsg);
  }

  return response.json() as Promise<T>;
}

export const api = {
  // Auth
  loginStudent: (email: string, password: string) =>
    request<AuthResponse>("/api/auth/student/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  loginTeacher: (password: string) =>
    request<AuthResponse>("/api/auth/teacher/login", {
      method: "POST",
      body: JSON.stringify({ password }),
    }),
  register: (data: {
    name: string;
    email: string;
    group: string;
    password: string;
  }) =>
    request<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Students
  getStudents: () => request<Student[]>("/api/students"),
  getStudentById: (id: string) => request<Student>(`/api/students/${id}`),
  createStudent: (data: { name: string; email: string; group: string }) =>
    request<Student>("/api/students", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateStudent: (
    id: string,
    data: { name: string; email: string; group: string },
  ) =>
    request<Student>(`/api/students/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteStudent: (id: string) =>
    request<{ message: string }>(`/api/students/${id}`, {
      method: "DELETE",
    }),

  // Tests
  getTests: () => request<Test[]>("/api/tests"),
  getTestById: (id: string) => request<Test>(`/api/tests/${id}`),
  createTest: (data: Omit<Test, "id" | "createdAt">) =>
    request<Test>("/api/tests", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateTest: (id: string, data: Omit<Test, "id" | "createdAt">) =>
    request<Test>(`/api/tests/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteTest: (id: string) =>
    request<{ message: string }>(`/api/tests/${id}`, {
      method: "DELETE",
    }),

  // Results
  getResults: () => request<Result[]>("/api/results"),
  getResultById: (id: string) => request<Result>(`/api/results/${id}`),
  getResultsByStudent: (studentId: string) =>
    request<Result[]>(`/api/results/student/${studentId}`),
  createResult: (data: {
    test: string;
    answers: { questionText: string; selectedAnswer: string }[];
  }) =>
    request<Result>("/api/results", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  deleteResult: (id: string) =>
    request<{ message: string }>(`/api/results/${id}`, {
      method: "DELETE",
    }),

  // Analytics
  getQuestionAnalytics: () =>
    request<TestAnalysis[]>("/api/analytics/questions"),
  getRecommendations: (studentId: string) =>
    request<Recommendations>(`/api/analytics/recommendations/${studentId}`),
};
