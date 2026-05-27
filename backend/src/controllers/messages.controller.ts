import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { Types } from "mongoose";
import { Message } from "../models/Message.js";
import { AppError } from "../middleware/error.js";

export const sendMessageSchema = z.object({
  receiver: z.string().min(1),
  content: z.string().min(1),
});

export async function getConversations(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const uid = new Types.ObjectId(req.user!.id);

    // Latest message per conversation partner
    const conversations = await Message.aggregate([
      { $match: { $or: [{ sender: uid }, { receiver: uid }] } },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: {
            $cond: [{ $eq: ["$sender", uid] }, "$receiver", "$sender"],
          },
          lastMessage: { $first: "$$ROOT" },
          unread: {
            $sum: {
              $cond: [
                { $and: [{ $eq: ["$receiver", uid] }, { $eq: ["$read", false] }] },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "partner",
          pipeline: [{ $project: { name: 1, avatar: 1, title: 1 } }],
        },
      },
      { $unwind: "$partner" },
      { $sort: { "lastMessage.createdAt": -1 } },
    ]);

    res.json({ success: true, data: conversations });
  } catch (err) {
    next(err);
  }
}

export async function getConversation(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const uid = new Types.ObjectId(req.user!.id);
    const otherId = new Types.ObjectId(req.params.userId);

    const messages = await Message.find({
      $or: [
        { sender: uid, receiver: otherId },
        { sender: otherId, receiver: uid },
      ],
    })
      .populate("sender", "name avatar")
      .populate("receiver", "name avatar")
      .sort({ createdAt: 1 })
      .lean();

    // Mark incoming messages as read
    await Message.updateMany(
      { sender: otherId, receiver: uid, read: false },
      { $set: { read: true } }
    );

    res.json({ success: true, data: messages });
  } catch (err) {
    next(err);
  }
}

export async function sendMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { receiver, content } = req.body as z.infer<typeof sendMessageSchema>;
    const message = await Message.create({
      sender: req.user!.id,
      receiver,
      content,
    });
    await message.populate("sender", "name avatar");
    await message.populate("receiver", "name avatar");
    res.status(201).json({ success: true, data: message });
  } catch (err) {
    next(err);
  }
}

export async function markRead(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) throw new AppError(404, "Message not found");
    if (message.receiver.toString() !== req.user!.id) throw new AppError(403, "Not authorised");

    message.read = true;
    await message.save();
    res.json({ success: true, data: message });
  } catch (err) {
    next(err);
  }
}
