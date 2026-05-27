import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { User } from "../models/User.js";
import { Portfolio } from "../models/Portfolio.js";
import { computeMatches, generateScopingResult, analyzePortfolio, getQuiz, scoreProposal } from "../lib/ai.js";
import { AppError } from "../middleware/error.js";

export const matchSchema = z.object({
  skills: z.string().min(1),
  budget: z.string().optional(),
});

export const scopeSchema = z.object({
  title: z.string().default(""),
  description: z.string().min(1),
  skills: z.string().default(""),
});

export const portfolioReviewSchema = z.object({
  userId: z.string().optional(),
});

export const scoreProposalSchema = z.object({
  coverLetter: z.string().default(""),
  bid: z.string().default(""),
  projectSkills: z.array(z.string()).default([]),
  freelancerSkills: z.array(z.string()).default([]),
  budgetRange: z.string().default(""),
});

// POST /api/ai/match
export async function matchFreelancers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { skills } = req.body as z.infer<typeof matchSchema>;

    const freelancers = await User.find({ role: { $in: ["freelancer", "both"] } })
      .select("name avatar title rating reviews hourlyRate match isVerified available location topSkills completedProjects responseTime category isPro")
      .lean();

    const results = computeMatches(
      freelancers as Parameters<typeof computeMatches>[0],
      skills
    );

    res.json({ success: true, data: results });
  } catch (err) {
    next(err);
  }
}

// POST /api/ai/scope
export async function scopeProject(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { title, description, skills } = req.body as z.infer<typeof scopeSchema>;
    const result = generateScopingResult(title, description, skills);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

// POST /api/ai/portfolio-review
export async function portfolioReview(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const uid = (req.body as z.infer<typeof portfolioReviewSchema>).userId ?? req.user?.id;
    if (!uid) throw new AppError(400, "userId required");

    const items = await Portfolio.find({ user: uid })
      .select("title description liveUrl githubUrl")
      .lean();

    if (items.length === 0) {
      res.json({ success: true, data: [] });
      return;
    }

    const suggestions = analyzePortfolio(items);
    res.json({ success: true, data: suggestions });
  } catch (err) {
    next(err);
  }
}

// GET /api/ai/quiz/:skillName
export async function getSkillQuiz(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { skillName } = req.params;
    if (!skillName) throw new AppError(400, "skillName required");
    const questions = getQuiz(skillName);
    res.json({ success: true, data: questions });
  } catch (err) {
    next(err);
  }
}

// POST /api/ai/score-proposal
export async function scoreProposalEndpoint(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { coverLetter, bid, projectSkills, freelancerSkills, budgetRange } =
      req.body as z.infer<typeof scoreProposalSchema>;

    const scores = scoreProposal(coverLetter, bid, projectSkills, freelancerSkills, budgetRange);
    res.json({ success: true, data: scores });
  } catch (err) {
    next(err);
  }
}
