import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  listPosts, createPost, createPostSchema,
  toggleLike, getComments, addComment, addCommentSchema,
} from "../controllers/community.controller.js";

const router = Router();

router.get("/", listPosts);
router.post("/", authenticate, validate(createPostSchema), createPost);
router.post("/:id/like", authenticate, toggleLike);
router.get("/:id/comments", getComments);
router.post("/:id/comments", authenticate, validate(addCommentSchema), addComment);

export default router;
