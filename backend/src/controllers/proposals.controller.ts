import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { Proposal } from "../models/Proposal.js";
import { Project } from "../models/Project.js";
import { AppError } from "../middleware/error.js";
import { scoreProposal } from "../lib/ai.js";

export const submitProposalSchema = z.object({
  projectId: z.string().min(1),
  bid: z.string().min(1),
  timeline: z.string().min(1),
  coverLetter: z.string().default(""),
  deliverables: z.array(z.string()).default([]),
});

export async function submitProposal(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { projectId, bid, timeline, coverLetter, deliverables } = req.body as z.infer<typeof submitProposalSchema>;

    const project = await Project.findById(projectId);
    if (!project) throw new AppError(404, "Project not found");

    const already = await Proposal.findOne({ project: projectId, freelancer: req.user!.id });
    if (already) throw new AppError(409, "You already submitted a proposal for this project");

    // Score the proposal with AI
    const { overall, relevance, clarity, value } = scoreProposal(
      coverLetter,
      bid,
      project.skills,
      [], // freelancer skills resolved separately
      project.budget
    );

    const proposal = await Proposal.create({
      project: projectId,
      freelancer: req.user!.id,
      bid,
      timeline,
      coverLetter,
      deliverables,
      aiScore: overall,
      relevance,
      clarity,
      value,
    });

    await Project.findByIdAndUpdate(projectId, { $inc: { proposalsCount: 1 } });

    res.status(201).json({ success: true, data: proposal });
  } catch (err) {
    next(err);
  }
}

export async function getMyProposals(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const proposals = await Proposal.find({ freelancer: req.user!.id })
      .populate("project", "title budget deadline category postedBy")
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: proposals });
  } catch (err) {
    next(err);
  }
}

export async function getProposalById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const proposal = await Proposal.findById(req.params.id)
      .populate("freelancer", "name avatar title rating reviews hourlyRate isVerified topSkills")
      .populate("project", "title budget skills deadline category")
      .lean();
    if (!proposal) throw new AppError(404, "Proposal not found");
    res.json({ success: true, data: proposal });
  } catch (err) {
    next(err);
  }
}

export async function updateProposalStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { status } = req.body as { status?: string };
    if (!status || !["Accepted", "Rejected"].includes(status)) {
      throw new AppError(400, "status must be 'Accepted' or 'Rejected'");
    }

    const proposal = await Proposal.findById(req.params.id).populate<{
      project: { postedBy: { toString(): string } };
    }>("project", "postedBy");
    if (!proposal) throw new AppError(404, "Proposal not found");
    if (proposal.project.postedBy.toString() !== req.user!.id) {
      throw new AppError(403, "Not authorised");
    }

    proposal.status = status as "Accepted" | "Rejected";
    await proposal.save();
    res.json({ success: true, data: proposal });
  } catch (err) {
    next(err);
  }
}

export async function getProjectProposals(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) throw new AppError(404, "Project not found");
    if (project.postedBy.toString() !== req.user!.id) throw new AppError(403, "Not authorised");

    const proposals = await Proposal.find({ project: req.params.projectId })
      .populate("freelancer", "name avatar title rating reviews hourlyRate isVerified topSkills location completedProjects")
      .sort({ aiScore: -1 })
      .lean();

    res.json({ success: true, data: proposals });
  } catch (err) {
    next(err);
  }
}
