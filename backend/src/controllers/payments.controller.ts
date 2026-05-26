import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { Transaction } from "../models/Transaction.js";
import { AppError } from "../middleware/error.js";

export const withdrawSchema = z.object({
  amount: z.number().positive(),
  description: z.string().default("Bank Transfer"),
});

export async function listPayments(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const txs = await Transaction.find({ user: req.user!.id })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: txs });
  } catch (err) {
    next(err);
  }
}

export async function withdraw(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { amount, description } = req.body as z.infer<typeof withdrawSchema>;

    // Basic balance check: sum completed payments - completed withdrawals
    const result = await Transaction.aggregate([
      { $match: { user: req.user!.id, status: "Completed" } },
      {
        $group: {
          _id: null,
          balance: {
            $sum: {
              $cond: [{ $eq: ["$type", "Payment"] }, "$amount", { $multiply: ["$amount", -1] }],
            },
          },
        },
      },
    ]);

    const balance: number = result[0]?.balance ?? 0;
    if (amount > balance) throw new AppError(400, `Insufficient balance. Available: $${balance}`);

    const tx = await Transaction.create({
      user: req.user!.id,
      type: "Withdrawal",
      amount,
      description,
      status: "Processing",
    });
    res.status(201).json({ success: true, data: tx });
  } catch (err) {
    next(err);
  }
}
