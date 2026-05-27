import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { Contract } from "../models/Contract.js";
import { Transaction } from "../models/Transaction.js";
import { AppError } from "../middleware/error.js";

export const createContractSchema = z.object({
  projectId: z.string().min(1),
  freelancerId: z.string().min(1),
  projectTitle: z.string().min(1),
  budget: z.string().min(1),
  milestones: z.number().min(1).default(1),
  deadline: z.string().default(""),
});

export async function getMyContracts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const uid = req.user!.id;
    const contracts = await Contract.find({
      $or: [{ client: uid }, { freelancer: uid }],
    })
      .populate("client", "name avatar")
      .populate("freelancer", "name avatar title")
      .populate("project", "title")
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: contracts });
  } catch (err) {
    next(err);
  }
}

export async function getContractById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const contract = await Contract.findById(req.params.id)
      .populate("client", "name avatar email")
      .populate("freelancer", "name avatar title rating")
      .populate("project", "title budget")
      .lean();
    if (!contract) throw new AppError(404, "Contract not found");

    const c = contract as Record<string, unknown>;
    const clientId = (c.client as { _id: { toString(): string } })?._id?.toString();
    const freelancerId = (c.freelancer as { _id: { toString(): string } })?._id?.toString();
    if (clientId !== req.user!.id && freelancerId !== req.user!.id) {
      throw new AppError(403, "Not authorised");
    }

    res.json({ success: true, data: contract });
  } catch (err) {
    next(err);
  }
}

export async function createContract(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { projectId, freelancerId, projectTitle, budget, milestones, deadline } =
      req.body as z.infer<typeof createContractSchema>;

    const contract = await Contract.create({
      project: projectId,
      client: req.user!.id,
      freelancer: freelancerId,
      projectTitle,
      budget,
      milestones,
      deadline,
    });
    res.status(201).json({ success: true, data: contract });
  } catch (err) {
    next(err);
  }
}

export async function completeMilestone(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const contract = await Contract.findById(req.params.id);
    if (!contract) throw new AppError(404, "Contract not found");
    if (contract.client.toString() !== req.user!.id) throw new AppError(403, "Not authorised");
    if (contract.completedMilestones >= contract.milestones) {
      throw new AppError(400, "All milestones already completed");
    }

    const { amount } = req.body as { amount?: number };
    contract.completedMilestones += 1;
    if (amount) contract.paid += amount;
    if (contract.completedMilestones === contract.milestones) {
      contract.status = "Completed";
    }
    await contract.save();

    if (amount) {
      const COMMISSION_RATE = 0.10;
      const commission = Math.round(amount * COMMISSION_RATE * 100) / 100;
      const freelancerNet = Math.round((amount - commission) * 100) / 100;

      await Transaction.create({
        user: contract.freelancer,
        type: "Payment",
        amount: freelancerNet,
        project: contract.projectTitle,
        description: `Milestone ${contract.completedMilestones}/${contract.milestones} — ${contract.projectTitle} (net after 10% platform fee)`,
        status: "Completed",
      });

      await Transaction.create({
        user: contract.client,
        type: "Commission",
        amount: commission,
        project: contract.projectTitle,
        description: `Platform fee (10%) — ${contract.projectTitle}`,
        status: "Completed",
      });
    }

    res.json({ success: true, data: contract });
  } catch (err) {
    next(err);
  }
}
