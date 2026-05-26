import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { Project } from "../models/Project.js";
import { AppError } from "../middleware/error.js";

export const createProjectSchema = z.object({
  title: z.string().min(3),
  budget: z.string().min(1),
  skills: z.array(z.string()).default([]),
  deadline: z.string().min(1),
  type: z.enum(["Fixed", "Hourly"]).default("Fixed"),
  description: z.string().default(""),
  category: z.string().default(""),
  complexity: z.enum(["Low", "Medium", "High"]).default("Medium"),
  featured: z.boolean().default(false),
});

export const updateProjectSchema = createProjectSchema.partial().extend({
  status: z.enum(["open", "in_progress", "completed", "cancelled"]).optional(),
});

export async function listProjects(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { category, type, complexity, status, search, featured } = req.query as Record<string, string>;
    const filter: Record<string, unknown> = {};
    if (category) filter.category = category;
    if (type) filter.type = type;
    if (complexity) filter.complexity = complexity;
    if (status) filter.status = status;
    else filter.status = { $ne: "cancelled" };
    if (featured === "true") filter.featured = true;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { skills: { $regex: search, $options: "i" } },
      ];
    }

    const projects = await Project.find(filter)
      .populate("postedBy", "name avatar")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    res.json({ success: true, data: projects });
  } catch (err) {
    next(err);
  }
}

export async function getProjectById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const project = await Project.findById(req.params.id)
      .populate("postedBy", "name avatar rating reviews")
      .lean();
    if (!project) throw new AppError(404, "Project not found");
    res.json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
}

export async function createProject(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = req.body as z.infer<typeof createProjectSchema>;
    const project = await Project.create({ ...data, postedBy: req.user!.id });
    res.status(201).json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
}

export async function updateProject(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) throw new AppError(404, "Project not found");
    if (project.postedBy.toString() !== req.user!.id) throw new AppError(403, "Not authorised");

    const updated = await Project.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).lean();

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteProject(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) throw new AppError(404, "Project not found");
    if (project.postedBy.toString() !== req.user!.id) throw new AppError(403, "Not authorised");

    await project.deleteOne();
    res.json({ success: true, message: "Project deleted" });
  } catch (err) {
    next(err);
  }
}

export async function getMyProjects(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const projects = await Project.find({ postedBy: req.user!.id })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: projects });
  } catch (err) {
    next(err);
  }
}
