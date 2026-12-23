import jwt from "jsonwebtoken";
import { JWT_SECRET, TOKEN_TTL_SECONDS } from "../config/auth";

export interface TokenPayload {
  role: "student" | "teacher";
  userId: string;
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_TTL_SECONDS });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    if (
      (decoded.role === "student" || decoded.role === "teacher") &&
      typeof decoded.userId === "string"
    ) {
      return { role: decoded.role, userId: decoded.userId };
    }
    return null;
  } catch {
    return null;
  }
}
