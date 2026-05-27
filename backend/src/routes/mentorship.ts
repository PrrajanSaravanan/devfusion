import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  listSessions,
  mySessions,
  offerSession, offerSessionSchema,
  bookSession, bookSessionSchema,
  completeSession,
  cancelSession,
} from "../controllers/mentorship.controller.js";

const router = Router();

router.get("/", listSessions);
router.get("/mine", authenticate, mySessions);
router.post("/", authenticate, validate(offerSessionSchema), offerSession);
router.post("/:id/book", authenticate, validate(bookSessionSchema), bookSession);
router.patch("/:id/complete", authenticate, completeSession);
router.delete("/:id", authenticate, cancelSession);

export default router;
