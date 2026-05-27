import { Request, Response, NextFunction } from "express";
import { User } from "../models/User.js";
import { Transaction } from "../models/Transaction.js";
import { AppError } from "../middleware/error.js";

const PRO_PRICE = 29;
const PRO_DURATION_DAYS = 30;

export async function getSubscriptionStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await User.findById(req.user!.id).select("isPro proExpiresAt").lean();
    if (!user) throw new AppError(404, "User not found");

    const now = new Date();
    const active = user.isPro && (!user.proExpiresAt || user.proExpiresAt > now);

    res.json({
      success: true,
      data: {
        isPro: active,
        proExpiresAt: user.proExpiresAt ?? null,
        price: PRO_PRICE,
        features: [
          "Featured profile in search results",
          "Priority ranking in AI freelancer match",
          "Unlimited proposal submissions",
          "Pro badge on your profile",
        ],
      },
    });
  } catch (err) {
    next(err);
  }
}

// Sandbox checkout — no real payment gateway
export async function subscribe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await User.findById(req.user!.id);
    if (!user) throw new AppError(404, "User not found");

    const now = new Date();
    const base = user.isPro && user.proExpiresAt && user.proExpiresAt > now
      ? user.proExpiresAt
      : now;

    const expiresAt = new Date(base);
    expiresAt.setDate(expiresAt.getDate() + PRO_DURATION_DAYS);

    user.isPro = true;
    user.proExpiresAt = expiresAt;
    await user.save();

    await Transaction.create({
      user: user._id,
      type: "Subscription",
      amount: PRO_PRICE,
      description: `Pro Freelancer subscription — 30 days (sandbox)`,
      status: "Completed",
    });

    res.json({
      success: true,
      data: {
        isPro: true,
        proExpiresAt: expiresAt,
        message: `Pro subscription active until ${expiresAt.toDateString()} (sandbox checkout)`,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function cancelSubscription(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await User.findByIdAndUpdate(
      req.user!.id,
      { $set: { isPro: false }, $unset: { proExpiresAt: "" } },
      { new: true }
    ).lean();
    if (!user) throw new AppError(404, "User not found");

    res.json({ success: true, data: { isPro: false, message: "Pro subscription cancelled" } });
  } catch (err) {
    next(err);
  }
}
