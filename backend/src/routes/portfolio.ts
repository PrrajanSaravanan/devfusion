import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  getMyPortfolio, getUserPortfolio, createPortfolioItem, portfolioSchema,
  updatePortfolioItem, deletePortfolioItem,
} from "../controllers/portfolio.controller.js";

const router = Router();

router.get("/", authenticate, getMyPortfolio);
router.get("/user/:userId", getUserPortfolio);
router.post("/", authenticate, validate(portfolioSchema), createPortfolioItem);
router.put("/:id", authenticate, updatePortfolioItem);
router.delete("/:id", authenticate, deletePortfolioItem);

export default router;
