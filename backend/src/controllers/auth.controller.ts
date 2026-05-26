import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { User } from "../models/User.js";
import { signPair, verifyRefresh } from "../lib/jwt.js";
import { AppError } from "../middleware/error.js";

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().min(1),
  role: z.enum(["freelancer", "client", "both"]).default("freelancer"),
  title: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function safeUser(user: InstanceType<typeof User>) {
  const obj = user.toObject();
  delete (obj as Record<string, unknown>).passwordHash;
  delete (obj as Record<string, unknown>).refreshToken;
  return obj;
}

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password, name, role, title } = req.body as z.infer<typeof registerSchema>;

    const exists = await User.findOne({ email });
    if (exists) throw new AppError(409, "Email already registered");

    const passwordHash = await bcrypt.hash(password, 10);
    const initials = name
      .split(" ")
      .slice(0, 2)
      .map((w: string) => w[0]?.toUpperCase() ?? "")
      .join("");

    const user = await User.create({
      email,
      passwordHash,
      name,
      role,
      title: title ?? "",
      avatar: initials || "U",
    });

    const payload = { id: user._id.toString(), email: user.email, role: user.role };
    const { accessToken, refreshToken } = signPair(payload);
    await User.findByIdAndUpdate(user._id, { refreshToken });

    res.status(201).json({
      success: true,
      data: { accessToken, refreshToken, user: safeUser(user) },
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body as z.infer<typeof loginSchema>;

    const user = await User.findOne({ email });
    if (!user) throw new AppError(401, "Invalid email or password");

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) throw new AppError(401, "Invalid email or password");

    const payload = { id: user._id.toString(), email: user.email, role: user.role };
    const { accessToken, refreshToken } = signPair(payload);
    user.refreshToken = refreshToken;
    await user.save();

    res.json({
      success: true,
      data: { accessToken, refreshToken, user: safeUser(user) },
    });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { refreshToken } = req.body as { refreshToken?: string };
    if (!refreshToken) throw new AppError(400, "Refresh token required");

    let payload;
    try {
      payload = verifyRefresh(refreshToken);
    } catch {
      throw new AppError(401, "Refresh token invalid or expired");
    }

    const user = await User.findById(payload.id);
    if (!user || user.refreshToken !== refreshToken) {
      throw new AppError(401, "Refresh token revoked");
    }

    const newPayload = { id: user._id.toString(), email: user.email, role: user.role };
    const { accessToken, refreshToken: newRefresh } = signPair(newPayload);
    user.refreshToken = newRefresh;
    await user.save();

    res.json({ success: true, data: { accessToken, refreshToken: newRefresh } });
  } catch (err) {
    next(err);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (req.user) {
      await User.findByIdAndUpdate(req.user.id, { $unset: { refreshToken: "" } });
    }
    res.json({ success: true, message: "Logged out" });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email } = req.body as { email?: string };
    if (!email) throw new AppError(400, "Email required");
    // In production: generate reset token, send email
    res.json({ success: true, message: "If that email exists, a reset link has been sent." });
  } catch (err) {
    next(err);
  }
}
