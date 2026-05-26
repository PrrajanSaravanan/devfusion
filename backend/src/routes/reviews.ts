import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  createReview, createReviewSchema,
  getUserReviews, getMyReviews,
} from "../controllers/reviews.controller.js";

const router = Router();

router.post("/", authenticate, validate(createReviewSchema), createReview);
router.get("/me", authenticate, getMyReviews);
router.get("/user/:userId", getUserReviews);

export default router;
