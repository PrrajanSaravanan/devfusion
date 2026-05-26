import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { cachePublic } from "../middleware/cache.js";
import { validate } from "../middleware/validate.js";
import {
  listProjects, getProjectById, createProject, createProjectSchema,
  updateProject, updateProjectSchema, deleteProject, getMyProjects,
} from "../controllers/projects.controller.js";
import {
  getProjectProposals,
} from "../controllers/proposals.controller.js";

const router = Router();

router.get("/", cachePublic(30), listProjects);
router.get("/mine", authenticate, getMyProjects);
router.get("/:id", getProjectById);
router.post("/", authenticate, validate(createProjectSchema), createProject);
router.put("/:id", authenticate, validate(updateProjectSchema), updateProject);
router.delete("/:id", authenticate, deleteProject);
router.get("/:projectId/proposals", authenticate, getProjectProposals);

export default router;
