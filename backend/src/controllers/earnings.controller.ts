import { Request, Response, NextFunction } from "express";
import { Transaction } from "../models/Transaction.js";
import { Contract } from "../models/Contract.js";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export async function getEarnings(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const uid = req.user!.id;

    const [payments, commissionPaid, withdrawals, pending, contracts] = await Promise.all([
      Transaction.find({ user: uid, type: "Payment" }).lean(),
      Transaction.aggregate([
        { $match: { user: uid, type: "Commission", status: "Completed" } },
        { $group: { _id: null, sum: { $sum: "$amount" } } },
      ]),
      Transaction.aggregate([
        { $match: { user: uid, type: "Withdrawal", status: "Completed" } },
        { $group: { _id: null, sum: { $sum: "$amount" } } },
      ]),
      Transaction.aggregate([
        { $match: { user: uid, status: "Processing" } },
        { $group: { _id: null, sum: { $sum: "$amount" } } },
      ]),
      Contract.countDocuments({ freelancer: uid, status: "Active" }),
    ]);

    const year = new Date().getFullYear();
    const series: Record<string, number> = {};
    MONTH_LABELS.forEach((m) => (series[m] = 0));

    let total = 0;
    for (const tx of payments) {
      const d = new Date(tx.createdAt);
      if (d.getFullYear() === year) {
        series[MONTH_LABELS[d.getMonth()]] += tx.amount;
      }
      total += tx.amount;
    }

    const totalCommissionPaid = commissionPaid[0]?.sum ?? 0;
    const totalWithdrawn = withdrawals[0]?.sum ?? 0;

    res.json({
      success: true,
      data: {
        total,
        pending: pending[0]?.sum ?? 0,
        activeContracts: contracts,
        commissionPaid: totalCommissionPaid,
        withdrawn: totalWithdrawn,
        balance: Math.max(0, total - totalWithdrawn),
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
