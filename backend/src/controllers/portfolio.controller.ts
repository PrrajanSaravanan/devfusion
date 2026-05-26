import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { Portfolio } from "../models/Portfolio.js";
import { AppError } from "../middleware/error.js";

export const portfolioSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(""),
  image: z.string().default(""),
  tech: z.array(z.string()).default([]),
  category: z.string().default("Engineering"),
  liveUrl: z.string().optional(),
  githubUrl: z.string().optional(),
});

export async function getMyPortfolio(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const items = await Portfolio.find({ user: req.user!.id }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
}

export async function getUserPortfolio(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const items = await Portfolio.find({ user: req.params.userId }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
}

export async function createPortfolioItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = req.body as z.infer<typeof portfolioSchema>;
    const aiScore = Math.floor(Math.random() * 12 + 82);
    const item = await Portfolio.create({ ...data, user: req.user!.id, aiScore });
    res.status(201).json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
}

export async function updatePortfolioItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const item = await Portfolio.findById(req.params.id);
    if (!item) throw new AppError(404, "Portfolio item not found");
    if (item.user.toString() !== req.user!.id) throw new AppError(403, "Not authorised");

    const updated = await Portfolio.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).lean();
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deletePortfolioItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const item = await Portfolio.findById(req.params.id);
    if (!item) throw new AppError(404, "Portfolio item not found");
    if (item.user.toString() !== req.user!.id) throw new AppError(403, "Not authorised");

    await item.deleteOne();
    res.json({ success: true, message: "Portfolio item deleted" });
  } catch (err) {
    next(err);
  }
}
