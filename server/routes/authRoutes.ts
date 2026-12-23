import { Router } from "express";
import {
  loginStudent,
  loginTeacher,
  register,
} from "../controllers/authController";

const router = Router();

router.post("/student/login", loginStudent);
router.post("/teacher/login", loginTeacher);
router.post("/register", register);

export default router;
