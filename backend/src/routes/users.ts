import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  getMe,
  updateMe, updateProfileSchema,
  updateRole, updateRoleSchema,
  getUserById,
  listFreelancers,
  requestVerification,
} from "../controllers/users.controller.js";

const router = Router();

router.get("/me", authenticate, getMe);
router.put("/me", authenticate, validate(updateProfileSchema), updateMe);
router.patch("/me/role", authenticate, validate(updateRoleSchema), updateRole);
router.post("/me/verify", authenticate, requestVerification);
router.get("/freelancers", listFreelancers);
router.get("/:id", getUserById);

export default router;
