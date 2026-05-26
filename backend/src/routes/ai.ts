import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  matchFreelancers, matchSchema,
  scopeProject, scopeSchema,
  portfolioReview, portfolioReviewSchema,
  getSkillQuiz,
  scoreProposalEndpoint, scoreProposalSchema,
} from "../controllers/ai.controller.js";

const router = Router();

router.post("/match", authenticate, validate(matchSchema), matchFreelancers);
router.post("/scope", validate(scopeSchema), scopeProject);
router.post("/portfolio-review", authenticate, validate(portfolioReviewSchema), portfolioReview);
router.get("/quiz/:skillName", authenticate, getSkillQuiz);
router.post("/score-proposal", authenticate, validate(scoreProposalSchema), scoreProposalEndpoint);

export default router;
