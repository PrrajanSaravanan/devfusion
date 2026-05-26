import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { Review } from "../models/Review.js";
import { User } from "../models/User.js";
import { AppError } from "../middleware/error.js";

export const createReviewSchema = z.object({
  contractId: z.string().min(1),
  revieweeId: z.string().min(1),
  rating: z.number().min(1).max(5),
  comment: z.string().default(""),
  tags: z.array(z.string()).default([]),
});

export async function createReview(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { contractId, revieweeId, rating, comment, tags } =
      req.body as z.infer<typeof createReviewSchema>;

    const existing = await Review.findOne({ contract: contractId, reviewer: req.user!.id });
    if (existing) throw new AppError(409, "You already reviewed this contract");

    const review = await Review.create({
      contract:  contractId,
      reviewer:  req.user!.id,
      reviewee:  revieweeId,
      rating,
      comment,
      tags,
    });

    // Update reviewee's average rating
    const reviews = await Review.find({ reviewee: revieweeId });
    const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
    await User.findByIdAndUpdate(revieweeId, {
      rating: Math.round(avg * 10) / 10,
      reviews: reviews.length,
    });

    const populated = await Review.findById(review._id)
      .populate("reviewer", "name avatar")
      .lean();

    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
}

export async function getUserReviews(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const reviews = await Review.find({ reviewee: req.params.userId })
      .populate("reviewer", "name avatar")
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: reviews });
  } catch (err) {
    next(err);
  }
}

export async function getMyReviews(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const reviews = await Review.find({ reviewee: req.user!.id })
      .populate("reviewer", "name avatar")
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: reviews });
  } catch (err) {
    next(err);
  }
}
