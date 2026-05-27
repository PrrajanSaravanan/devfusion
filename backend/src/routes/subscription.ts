import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import {
  getSubscriptionStatus,
  subscribe,
  cancelSubscription,
} from "../controllers/subscription.controller.js";

const router = Router();

router.get("/", authenticate, getSubscriptionStatus);
router.post("/subscribe", authenticate, subscribe);
router.post("/cancel", authenticate, cancelSubscription);

export default router;
