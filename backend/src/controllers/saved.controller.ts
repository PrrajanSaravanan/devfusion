import { Request, Response, NextFunction } from "express";
import { SavedFreelancer } from "../models/SavedFreelancer.js";
import { AppError } from "../middleware/error.js";

export async function listSaved(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const saved = await SavedFreelancer.find({ client: req.user!.id })
      .populate("freelancer", "name avatar title rating reviews hourlyRate isVerified available topSkills location")
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: saved });
  } catch (err) {
    next(err);
  }
}

export async function saveFreelancer(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { freelancerId } = req.params;
    const record = await SavedFreelancer.create({
      client: req.user!.id,
      freelancer: freelancerId,
    });
    res.status(201).json({ success: true, data: record });
  } catch (err) {
    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      (err as { code: number }).code === 11000
    ) {
      res.status(200).json({ success: true, message: "Already saved" });
      return;
    }
    next(err);
  }
}

export async function unsaveFreelancer(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { freelancerId } = req.params;
    const result = await SavedFreelancer.deleteOne({
      client: req.user!.id,
      freelancer: freelancerId,
    });
    if (result.deletedCount === 0) throw new AppError(404, "Not found in saved list");
    res.json({ success: true, message: "Removed from saved" });
  } catch (err) {
    next(err);
  }
}
