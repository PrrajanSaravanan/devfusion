import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  submitProposal, submitProposalSchema,
  getMyProposals,
  getProposalById,
  updateProposalStatus,
} from "../controllers/proposals.controller.js";

const router = Router();

router.get("/", authenticate, getMyProposals);
router.get("/:id", authenticate, getProposalById);
router.post("/", authenticate, validate(submitProposalSchema), submitProposal);
router.patch("/:id/status", authenticate, updateProposalStatus);

export default router;
