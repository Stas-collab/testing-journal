import { asyncHandler } from "../middleware/asyncHandler";
import { getServices } from "../services";

export const loginStudent = asyncHandler(async (req, res) => {
  res.json(await getServices().auth.loginStudent(req.body));
});

export const loginTeacher = asyncHandler(async (req, res) => {
  res.json(await getServices().auth.loginTeacher(req.body));
});

export const register = asyncHandler(async (req, res) => {
  res.status(201).json(await getServices().auth.register(req.body));
});
