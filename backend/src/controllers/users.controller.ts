import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { User } from "../models/User.js";
import { AppError } from "../middleware/error.js";
import { Portfolio } from "../models/Portfolio.js";

interface CompletenessSection {
  label: string;
  done: boolean;
  tip: string;
}

function computeCompleteness(user: Record<string, unknown>, portfolioCount: number): {
  score: number;
  sections: CompletenessSection[];
} {
  const sections: CompletenessSection[] = [
    { label: "Full name",       done: !!user.name,                          tip: "Add your full name" },
    { label: "Profile title",   done: !!(user.title as string)?.trim(),     tip: "Add a short professional title" },
    { label: "Bio",             done: !!(user.bio as string)?.trim(),       tip: "Write a bio (at least 1 sentence)" },
    { label: "Location",        done: !!(user.location as string)?.trim(),  tip: "Add your city or country" },
    { label: "Category",        done: !!(user.category as string)?.trim(),  tip: "Select your main service category" },
    { label: "Hourly rate",     done: (user.hourlyRate as number) > 0,      tip: "Set your hourly rate" },
    { label: "Top skills",      done: (user.topSkills as string[])?.length >= 3, tip: "Add at least 3 top skills" },
    { label: "Portfolio item",  done: portfolioCount > 0,                   tip: "Add at least one portfolio project" },
    { label: "Verified skill",  done: (user.skills as { verified: boolean }[])?.some((s) => s.verified), tip: "Complete a skill verification quiz" },
    { label: "Identity verify", done: (user.verificationStatus as string) === "verified", tip: "Submit identity verification" },
  ];

  const done = sections.filter((s) => s.done).length;
  const score = Math.round((done / sections.length) * 100);
  return { score, sections };
}

export const updateProfileSchema = z.object({
  name: z.string().min(1).optional(),
  title: z.string().optional(),
  bio: z.string().optional(),
  location: z.string().optional(),
  hourlyRate: z.number().min(0).optional(),
  available: z.boolean().optional(),
  category: z.string().optional(),
  responseTime: z.string().optional(),
  topSkills: z.array(z.string()).optional(),
});

export const updateRoleSchema = z.object({
  role: z.enum(["freelancer", "client", "both"]),
});

function publicUser(user: Record<string, unknown>) {
  const { passwordHash, refreshToken, ...rest } = user;
  void passwordHash; void refreshToken;
  return rest;
}

export async function getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await User.findById(req.user!.id).lean();
    if (!user) throw new AppError(404, "User not found");
    res.json({ success: true, data: publicUser(user as Record<string, unknown>) });
  } catch (err) {
    next(err);
  }
}

export async function updateMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const updates = req.body as z.infer<typeof updateProfileSchema>;
    const user = await User.findByIdAndUpdate(
      req.user!.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();
    if (!user) throw new AppError(404, "User not found");
    res.json({ success: true, data: publicUser(user as Record<string, unknown>) });
  } catch (err) {
    next(err);
  }
}

export async function updateRole(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { role } = req.body as z.infer<typeof updateRoleSchema>;
    const user = await User.findByIdAndUpdate(
      req.user!.id,
      { $set: { role } },
      { new: true }
    ).lean();
    if (!user) throw new AppError(404, "User not found");
    res.json({ success: true, data: publicUser(user as Record<string, unknown>) });
  } catch (err) {
    next(err);
  }
}

export async function getUserById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await User.findById(req.params.id).lean();
    if (!user) throw new AppError(404, "User not found");

    const portfolioCount = await Portfolio.countDocuments({ user: req.params.id });
    const { passwordHash, refreshToken, ...safe } = user as Record<string, unknown>;
    void passwordHash; void refreshToken;

    res.json({ success: true, data: { ...safe, portfolioCount } });
  } catch (err) {
    next(err);
  }
}

export async function requestVerification(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await User.findById(req.user!.id);
    if (!user) throw new AppError(404, "User not found");
    if (user.verificationStatus === "verified") throw new AppError(409, "Already verified");
    if (user.verificationStatus === "pending") throw new AppError(409, "Verification already submitted and under review");

    user.verificationStatus = "pending";
    await user.save();
    res.json({ success: true, data: { verificationStatus: "pending" } });
  } catch (err) {
    next(err);
  }
}

// GET /api/users/me/completeness
export async function getCompleteness(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await User.findById(req.user!.id).lean();
    if (!user) throw new AppError(404, "User not found");

    const portfolioCount = await Portfolio.countDocuments({ user: req.user!.id });
    const result = computeCompleteness(user as Record<string, unknown>, portfolioCount);

    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

// GET /api/freelancers — marketplace list
export async function listFreelancers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { category, skill, search, available } = req.query as Record<string, string>;
    const filter: Record<string, unknown> = {
      role: { $in: ["freelancer", "both"] },
    };
    if (category) filter.category = category;
    if (available === "true") filter.available = true;
    if (skill) filter.topSkills = { $in: [skill] };
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { title: { $regex: search, $options: "i" } },
        { topSkills: { $regex: search, $options: "i" } },
      ];
    }

    const freelancers = await User.find(filter)
      .select("-passwordHash -refreshToken -skills")
      .sort({ rating: -1, reviews: -1 })
      .limit(100)
      .lean();

    res.json({ success: true, data: freelancers });
  } catch (err) {
    next(err);
  }
}
