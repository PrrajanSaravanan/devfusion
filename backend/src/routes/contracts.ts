import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  getMyContracts, getContractById, createContract, createContractSchema,
  completeMilestone,
} from "../controllers/contracts.controller.js";

const router = Router();

router.use(authenticate);
router.get("/", getMyContracts);
router.get("/:id", getContractById);
router.post("/", validate(createContractSchema), createContract);
router.patch("/:id/milestone", completeMilestone);

export default router;
