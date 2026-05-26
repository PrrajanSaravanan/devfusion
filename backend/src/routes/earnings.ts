import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { getEarnings, getTransactions } from "../controllers/earnings.controller.js";

const router = Router();

router.use(authenticate);
router.get("/", getEarnings);
router.get("/transactions", getTransactions);

export default router;
