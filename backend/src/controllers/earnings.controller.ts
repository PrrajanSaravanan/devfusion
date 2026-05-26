import { Request, Response, NextFunction } from "express";
import { Transaction } from "../models/Transaction.js";
import { Contract } from "../models/Contract.js";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export async function getEarnings(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const uid = req.user!.id;
    const transactions = await Transaction.find({ user: uid, type: "Payment" }).lean();

    // Build monthly series for current year
    const year = new Date().getFullYear();
    const series: Record<string, number> = {};
    MONTH_LABELS.forEach((m) => (series[m] = 0));

    let total = 0;
    for (const tx of transactions) {
      const d = new Date(tx.createdAt);
      if (d.getFullYear() === year) {
        series[MONTH_LABELS[d.getMonth()]] += tx.amount;
      }
      total += tx.amount;
    }

    const pending = await Transaction.aggregate([
      { $match: { user: uid, status: "Processing" } },
      { $group: { _id: null, sum: { $sum: "$amount" } } },
    ]);

    const contracts = await Contract.countDocuments({ freelancer: uid, status: "Active" });

    res.json({
      success: true,
      data: {
        total,
        pending: pending[0]?.sum ?? 0,
        activeContracts: contracts,
        series: MONTH_LABELS.map((m) => ({ month: m, amount: series[m] })),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getTransactions(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const txs = await Transaction.find({ user: req.user!.id })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: txs });
  } catch (err) {
    next(err);
  }
}
