import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { Types } from "mongoose";
import { SkillChallenge } from "../models/SkillChallenge.js";
import { AppError } from "../middleware/error.js";

export const createChallengeSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  skill: z.string().min(1),
  endsAt: z.string().min(1),
});

export const submitEntrySchema = z.object({
  content: z.string().default(""),
  link: z.string().default(""),
});

// GET /api/challenges
export async function listChallenges(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { status } = req.query as { status?: string };

    // Auto-expire challenges whose endsAt has passed
    await SkillChallenge.updateMany(
      { status: "active", endsAt: { $lt: new Date() } },
      { $set: { status: "ended" } }
    );

    const filter: Record<string, unknown> = {};
    if (status === "active" || status === "ended") filter.status = status;

    const challenges = await SkillChallenge.find(filter)
      .populate("featuredWinner", "name avatar title")
      .select("-submissions")
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, data: challenges });
  } catch (err) {
    next(err);
  }
}

// GET /api/challenges/:id
export async function getChallengeById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const challenge = await SkillChallenge.findById(req.params.id)
      .populate("featuredWinner", "name avatar title")
      .populate("submissions.user", "name avatar title")
      .lean();
    if (!challenge) throw new AppError(404, "Challenge not found");
    res.json({ success: true, data: challenge });
  } catch (err) {
    next(err);
  }
}

// POST /api/challenges (admin-style — any authenticated user for hackathon)
export async function createChallenge(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { title, description, skill, endsAt } = req.body as z.infer<typeof createChallengeSchema>;
    const challenge = await SkillChallenge.create({
      title,
      description,
      skill,
      endsAt: new Date(endsAt),
    });
    res.status(201).json({ success: true, data: challenge });
  } catch (err) {
    next(err);
  }
}

// POST /api/challenges/:id/submit
export async function submitEntry(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { content, link } = req.body as z.infer<typeof submitEntrySchema>;
    const challenge = await SkillChallenge.findById(req.params.id);
    if (!challenge) throw new AppError(404, "Challenge not found");
    if (challenge.status === "ended") throw new AppError(400, "This challenge has ended");

    const uid = new Types.ObjectId(req.user!.id);
    const already = challenge.submissions.some((s) => s.user.equals(uid));
    if (already) throw new AppError(409, "You already submitted an entry");

    challenge.submissions.push({
      _id: new Types.ObjectId(),
      user: uid,
      content,
      link,
      featured: false,
      createdAt: new Date(),
    });
    await challenge.save();

    res.status(201).json({ success: true, data: challenge.submissions.at(-1) });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/challenges/:id/feature/:submissionId
export async function featureWinner(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const challenge = await SkillChallenge.findById(req.params.id);
    if (!challenge) throw new AppError(404, "Challenge not found");

    const sub = challenge.submissions.find(
      (s) => s._id.toString() === req.params.submissionId
    );
    if (!sub) throw new AppError(404, "Submission not found");

    // Clear previous featured
    challenge.submissions.forEach((s) => { s.featured = false; });
    sub.featured = true;
    challenge.featuredWinner = sub.user;
    challenge.status = "ended";
    await challenge.save();

    const populated = await SkillChallenge.findById(challenge._id)
      .populate("featuredWinner", "name avatar title");

    res.json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
}
