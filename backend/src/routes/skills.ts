import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  getMySkills, addSkill, addSkillSchema,
  updateSkill, deleteSkill, verifySkill, verifySkillSchema,
} from "../controllers/skills.controller.js";

const router = Router();

router.use(authenticate);
router.get("/", getMySkills);
router.post("/", validate(addSkillSchema), addSkill);
router.patch("/:skillId", updateSkill);
router.delete("/:skillId", deleteSkill);
router.post("/:skillId/verify", validate(verifySkillSchema), verifySkill);

export default router;
