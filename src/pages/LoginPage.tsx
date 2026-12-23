import React, { useState } from "react";
import { motion } from "motion/react";
import {
  GraduationCap,
  ShieldAlert,
  User,
  LogIn,
  UserPlus,
} from "lucide-react";
import { api, AuthResponse, Session } from "../api";

interface LoginPageProps {
  onLogin: (session: Session) => void;
}

const inputCls =
  "w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all";

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [teacherPassword, setTeacherPassword] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [group, setGroup] = useState("");

  const run = async (action: () => Promise<AuthResponse>) => {
    setError("");
    setBusy(true);
    try {
      const res = await action();
      onLogin({ ...res.session, token: res.token });
    } catch (err: any) {
      setError(err.message || "Помилка входу");
    } finally {
      setBusy(false);
    }
  };

  const handleTeacherSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    run(() => api.loginTeacher(teacherPassword));
  };

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "login") {
      run(() => api.loginStudent(email, password));
    } else {
      run(() => api.register({ name, email, group, password }));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-200/40 rounded-full filter blur-3xl" />
      <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-emerald-100/50 rounded-full filter blur-3xl" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10 text-center">
        <div className="inline-flex p-3 bg-indigo-600 rounded-2xl text-white shadow-md shadow-indigo-200 mb-4">
          <GraduationCap className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight font-display">
          Журнал тестування
        </h2>
        <p className="mt-2 text-sm text-slate-500 max-w-xs mx-auto">
          Електронний кабінет контролю знань студентів. Оберіть свій кабінет
          нижче:
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl z-10 px-4">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-2xl shadow-xl border border-slate-100/80">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3.5 bg-rose-50 text-rose-700 text-xs font-medium rounded-xl border border-rose-100 flex items-center gap-2"
            >
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 divide-y md:divide-y-0 md:divide-x divide-slate-100">
            {/* TEACHER */}
            <form
              onSubmit={handleTeacherSubmit}
              className="pb-6 md:pb-0 md:pr-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="p-1.5 bg-amber-50 rounded-lg text-amber-600">
                    <User className="w-5 h-5" />
                  </span>
                  <h3 className="font-semibold text-slate-800 font-display">
                    Кабінет викладача
                  </h3>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">
                  Доступ до конструктора тестів, відомостей, списку студентів та
                  аналітики.
                </p>
                <label
                  htmlFor="teacher-password"
                  className="block text-xs font-semibold text-slate-500 mb-1.5"
                >
                  Пароль доступу
                </label>
                <input
                  id="teacher-password"
                  type="password"
                  placeholder="Пароль викладача"
                  value={teacherPassword}
                  onChange={(e) => setTeacherPassword(e.target.value)}
                  required
                  className={`${inputCls} font-mono`}
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full mt-6 py-2.5 px-4 rounded-xl bg-slate-900 text-white font-medium hover:bg-slate-800 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-sm text-sm"
              >
                <LogIn className="w-4 h-4" />
                Ввійти як викладач
              </button>
            </form>

            {/* STUDENT */}
            <form
              onSubmit={handleStudentSubmit}
              className="pt-6 md:pt-0 md:pl-6 space-y-3"
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="p-1.5 bg-indigo-50 rounded-lg text-indigo-600">
                  <GraduationCap className="w-5 h-5" />
                </span>
                <h3 className="font-semibold text-slate-800 font-display">
                  {mode === "login"
                    ? "Кабінет студента"
                    : "Реєстрація студента"}
                </h3>
              </div>

              {mode === "register" && (
                <>
                  <input
                    type="text"
                    placeholder="Повне ім'я (напр. Іван Бондар)"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className={inputCls}
                  />
                  <input
                    type="text"
                    placeholder="Академічна група (напр. КН-301)"
                    value={group}
                    onChange={(e) => setGroup(e.target.value)}
                    required
                    className={inputCls}
                  />
                </>
              )}

              <input
                type="email"
                placeholder="Електронна пошта"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={inputCls}
              />
              <input
                type="password"
                placeholder={
                  mode === "register" ? "Пароль (мінімум 6 символів)" : "Пароль"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className={inputCls}
              />

              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-sm text-sm"
              >
                {mode === "login" ? (
                  <>
                    <LogIn className="w-4 h-4" />
                    Ввійти як студент
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    Зареєструватися
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setError("");
                  setMode(mode === "login" ? "register" : "login");
                }}
                className="w-full text-xs text-indigo-600 font-semibold hover:text-indigo-800 text-center"
              >
                {mode === "login"
                  ? "Створити новий профіль"
                  : "Вже є профіль? Увійти"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
