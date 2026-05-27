import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { User } from "../models/User.js";
import { AppError } from "../middleware/error.js";
import { Types } from "mongoose";
import type { ISkill } from "../models/User.js";

function findSkillById(skills: ISkill[], skillId: string): ISkill | undefined {
  return skills.find((s) => s._id.toString() === skillId);
}

export const addSkillSchema = z.object({
  name: z.string().min(1),
  level: z.enum(["Beginner", "Intermediate", "Advanced", "Expert"]).default("Intermediate"),
});

export const verifySkillSchema = z.object({
  score: z.number().min(0).max(100),
});

export async function getMySkills(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await User.findById(req.user!.id).select("skills").lean();
    if (!user) throw new AppError(404, "User not found");
    res.json({ success: true, data: user.skills });
  } catch (err) {
    next(err);
  }
}

export async function addSkill(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, level } = req.body as z.infer<typeof addSkillSchema>;
    const user = await User.findById(req.user!.id);
    if (!user) throw new AppError(404, "User not found");

    const already = user.skills.find((s) => s.name.toLowerCase() === name.toLowerCase());
    if (already) throw new AppError(409, "Skill already added");

    user.skills.push({ _id: new Types.ObjectId(), name, level, verified: false });
    await user.save();

    res.status(201).json({ success: true, data: user.skills });
  } catch (err) {
    next(err);
  }
}

export async function updateSkill(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { level } = req.body as { level?: string };
    const user = await User.findById(req.user!.id);
    if (!user) throw new AppError(404, "User not found");

    const skill = findSkillById(user.skills, req.params.skillId);
    if (!skill) throw new AppError(404, "Skill not found");
    if (level) skill.level = level as "Beginner" | "Intermediate" | "Advanced" | "Expert";
    await user.save();

    res.json({ success: true, data: user.skills });
  } catch (err) {
    next(err);
  }
}

export async function deleteSkill(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await User.findById(req.user!.id);
    if (!user) throw new AppError(404, "User not found");

    const idx = user.skills.findIndex((s) => s._id.toString() === req.params.skillId);
    if (idx === -1) throw new AppError(404, "Skill not found");
    user.skills.splice(idx, 1);
    await user.save();

    res.json({ success: true, data: user.skills });
  } catch (err) {
    next(err);
  }
}

export async function verifySkill(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { score } = req.body as z.infer<typeof verifySkillSchema>;
    if (score < 70) throw new AppError(400, "Score below passing threshold (7/10 correct required)");

    const user = await User.findById(req.user!.id);
    if (!user) throw new AppError(404, "User not found");

    const skill = findSkillById(user.skills, req.params.skillId);
    if (!skill) throw new AppError(404, "Skill not found");

    skill.verified = true;
    skill.score = score;
    skill.verifiedDate = new Date().toISOString().split("T")[0];
    await user.save();

    res.json({ success: true, data: user.skills });
  } catch (err) {
    next(err);
  }
}
