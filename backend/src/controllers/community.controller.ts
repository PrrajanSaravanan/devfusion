import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { Types } from "mongoose";
import { CommunityPost } from "../models/CommunityPost.js";
import { AppError } from "../middleware/error.js";

export const createPostSchema = z.object({
  body: z.string().min(1),
  tags: z.array(z.string()).default([]),
});

export const addCommentSchema = z.object({
  body: z.string().min(1),
});

export async function listPosts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { tag } = req.query as { tag?: string };
    const filter: Record<string, unknown> = {};
    if (tag) filter.tags = tag;

    const posts = await CommunityPost.find(filter)
      .populate("user", "name avatar title")
      .select("-comments")
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, data: posts });
  } catch (err) {
    next(err);
  }
}

export async function createPost(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { body, tags } = req.body as z.infer<typeof createPostSchema>;
    const post = await CommunityPost.create({ user: req.user!.id, body, tags });
    const populated = await post.populate("user", "name avatar title");
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
}

export async function toggleLike(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const post = await CommunityPost.findById(req.params.id);
    if (!post) throw new AppError(404, "Post not found");

    const uid = new Types.ObjectId(req.user!.id);
    const alreadyLiked = post.likes.some((id) => id.equals(uid));

    if (alreadyLiked) {
      post.likes = post.likes.filter((id) => !id.equals(uid));
    } else {
      post.likes.push(uid);
    }
    await post.save();

    res.json({ success: true, data: { likes: post.likes.length, liked: !alreadyLiked } });
  } catch (err) {
    next(err);
  }
}

export async function getComments(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const post = await CommunityPost.findById(req.params.id)
      .select("comments")
      .populate("comments.user", "name avatar")
      .lean();
    if (!post) throw new AppError(404, "Post not found");
    res.json({ success: true, data: post.comments });
  } catch (err) {
    next(err);
  }
}

export async function addComment(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { body } = req.body as z.infer<typeof addCommentSchema>;
    const post = await CommunityPost.findById(req.params.id);
    if (!post) throw new AppError(404, "Post not found");

    post.comments.push({
      _id: new Types.ObjectId(),
      user: new Types.ObjectId(req.user!.id),
      body,
      createdAt: new Date(),
    });
    await post.save();

    const updated = await CommunityPost.findById(post._id)
      .select("comments")
      .populate("comments.user", "name avatar");

    res.status(201).json({ success: true, data: updated?.comments.at(-1) });
  } catch (err) {
    next(err);
  }
}
