import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  listChallenges,
  getChallengeById,
  createChallenge, createChallengeSchema,
  submitEntry, submitEntrySchema,
  featureWinner,
} from "../controllers/challenges.controller.js";

const router = Router();

router.get("/", listChallenges);
router.get("/:id", getChallengeById);
router.post("/", authenticate, validate(createChallengeSchema), createChallenge);
router.post("/:id/submit", authenticate, validate(submitEntrySchema), submitEntry);
router.patch("/:id/feature/:submissionId", authenticate, featureWinner);

export default router;
