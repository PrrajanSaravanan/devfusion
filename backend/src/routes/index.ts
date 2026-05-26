import { Router } from "express";
import authRoutes from "./auth.js";
import userRoutes from "./users.js";
import projectRoutes from "./projects.js";
import proposalRoutes from "./proposals.js";
import portfolioRoutes from "./portfolio.js";
import skillRoutes from "./skills.js";
import contractRoutes from "./contracts.js";
import earningRoutes from "./earnings.js";
import messageRoutes from "./messages.js";
import paymentRoutes from "./payments.js";
import savedRoutes from "./saved.js";
import communityRoutes from "./community.js";
import aiRoutes from "./ai.js";
import reviewRoutes from "./reviews.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/projects", projectRoutes);
router.use("/proposals", proposalRoutes);
router.use("/portfolio", portfolioRoutes);
router.use("/skills", skillRoutes);
router.use("/contracts", contractRoutes);
router.use("/earnings", earningRoutes);
router.use("/messages", messageRoutes);
router.use("/payments", paymentRoutes);
router.use("/saved", savedRoutes);
router.use("/community", communityRoutes);
router.use("/ai", aiRoutes);
router.use("/reviews", reviewRoutes);

export default router;
