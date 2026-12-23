import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../services/tokens";

export const extractUserRole = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const payload = token ? verifyToken(token) : null;

  req.userRole = payload?.role || "";
  req.userId = payload?.userId || "";
  next();
};

export const requireRole = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const userRole = req.userRole || "";
    if (!userRole) {
      return res.status(401).json({ message: "Потрібна авторизація" });
    }
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        message: `Доступ заборонено. Потрібна роль: ${allowedRoles.join(" або ")}`,
      });
    }
    next();
  };
};
