import bcrypt from "bcryptjs";

export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, 10);
};

export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

export type StudentSession = {
  id: string;
  name: string;
  email: string;
  usn: string;
  section: string;
};

export type AdminSession = {
  id: string;
  email: string;
};

const STUDENT_KEY = "student_session";
const ADMIN_KEY = "admin_session";

export const setStudentSession = (s: StudentSession) =>
  localStorage.setItem(STUDENT_KEY, JSON.stringify(s));
export const getStudentSession = (): StudentSession | null => {
  const raw = localStorage.getItem(STUDENT_KEY);
  return raw ? JSON.parse(raw) : null;
};
export const clearStudentSession = () => localStorage.removeItem(STUDENT_KEY);

export const setAdminSession = (a: AdminSession) =>
  localStorage.setItem(ADMIN_KEY, JSON.stringify(a));
export const getAdminSession = (): AdminSession | null => {
  const raw = localStorage.getItem(ADMIN_KEY);
  return raw ? JSON.parse(raw) : null;
};
export const clearAdminSession = () => localStorage.removeItem(ADMIN_KEY);
