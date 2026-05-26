import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { listPayments, withdraw, withdrawSchema } from "../controllers/payments.controller.js";

const router = Router();

router.use(authenticate);
router.get("/", listPayments);
router.post("/withdraw", validate(withdrawSchema), withdraw);

export default router;
