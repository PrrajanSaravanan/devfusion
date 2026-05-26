import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { authenticate } from "../middleware/auth.js";
import {
  register, registerSchema,
  login, loginSchema,
  logout,
  refresh,
  forgotPassword,
} from "../controllers/auth.controller.js";

const router = Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.post("/logout", authenticate, logout);
router.post("/refresh", refresh);
router.post("/forgot-password", forgotPassword);

export default router;
