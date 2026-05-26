import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  getConversations, getConversation, sendMessage, sendMessageSchema, markRead,
} from "../controllers/messages.controller.js";

const router = Router();

router.use(authenticate);
router.get("/", getConversations);
router.get("/:userId", getConversation);
router.post("/", validate(sendMessageSchema), sendMessage);
router.patch("/:id/read", markRead);

export default router;
