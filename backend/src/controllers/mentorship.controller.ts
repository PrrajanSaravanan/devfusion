import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { Mentorship } from "../models/Mentorship.js";
import { AppError } from "../middleware/error.js";

export const offerSessionSchema = z.object({
  skill: z.string().min(1),
  title: z.string().min(1),
  description: z.string().default(""),
  sessionType: z.enum(["paid", "free"]).default("free"),
  price: z.number().min(0).default(0),
  durationMinutes: z.number().min(15).max(180).default(60),
});

export const bookSessionSchema = z.object({
  scheduledAt: z.string().min(1),
});

// GET /api/mentorship — browse open sessions, optionally filter by skill
export async function listSessions(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { skill, type } = req.query as { skill?: string; type?: string };
    const filter: Record<string, unknown> = { status: "open" };
    if (skill) filter.skill = { $regex: skill, $options: "i" };
    if (type === "paid" || type === "free") filter.sessionType = type;

    const sessions = await Mentorship.find(filter)
      .populate("mentor", "name avatar title rating reviews isVerified topSkills isPro")
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, data: sessions });
  } catch (err) {
    next(err);
  }
}

// GET /api/mentorship/mine — sessions where I am mentor or mentee
export async function mySessions(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const uid = req.user!.id;
    const sessions = await Mentorship.find({
      $or: [{ mentor: uid }, { mentee: uid }],
    })
      .populate("mentor", "name avatar title")
      .populate("mentee", "name avatar title")
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, data: sessions });
  } catch (err) {
    next(err);
  }
}

// POST /api/mentorship — offer a mentorship session
export async function offerSession(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { skill, title, description, sessionType, price, durationMinutes } =
      req.body as z.infer<typeof offerSessionSchema>;

    const session = await Mentorship.create({
      mentor: req.user!.id,
      skill,
      title,
      description,
      sessionType,
      price: sessionType === "free" ? 0 : price,
      durationMinutes,
    });

    const populated = await session.populate("mentor", "name avatar title");
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
}

// POST /api/mentorship/:id/book — book a session as mentee
export async function bookSession(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { scheduledAt } = req.body as z.infer<typeof bookSessionSchema>;
    const session = await Mentorship.findById(req.params.id);
    if (!session) throw new AppError(404, "Session not found");
    if (session.status !== "open") throw new AppError(400, "Session is no longer available");
    if (session.mentor.toString() === req.user!.id) {
      throw new AppError(400, "You cannot book your own session");
    }

    session.mentee = req.user!.id as unknown as typeof session.mentee;
    session.scheduledAt = new Date(scheduledAt);
    session.status = "booked";
    await session.save();

    const populated = await Mentorship.findById(session._id)
      .populate("mentor", "name avatar title")
      .populate("mentee", "name avatar title");

    res.json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/mentorship/:id/complete
export async function completeSession(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const session = await Mentorship.findById(req.params.id);
    if (!session) throw new AppError(404, "Session not found");
    if (session.mentor.toString() !== req.user!.id && session.mentee?.toString() !== req.user!.id) {
      throw new AppError(403, "Not authorised");
    }
    if (session.status !== "booked") throw new AppError(400, "Session is not in booked state");

    session.status = "completed";
    await session.save();
    res.json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/mentorship/:id — mentor cancels their open session
export async function cancelSession(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const session = await Mentorship.findById(req.params.id);
    if (!session) throw new AppError(404, "Session not found");
    if (session.mentor.toString() !== req.user!.id) throw new AppError(403, "Not authorised");
    if (session.status === "completed") throw new AppError(400, "Cannot cancel a completed session");

    session.status = "cancelled";
    await session.save();
    res.json({ success: true, data: { message: "Session cancelled" } });
  } catch (err) {
    next(err);
  }
}
