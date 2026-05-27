import { Schema, model, Document, Types } from "mongoose";
import type { MentorshipStatus } from "../types/index.js";

export interface IMentorship extends Document {
  mentor: Types.ObjectId;
  mentee?: Types.ObjectId;
  skill: string;
  title: string;
  description: string;
  sessionType: "paid" | "free";
  price: number;
  durationMinutes: number;
  status: MentorshipStatus;
  scheduledAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const mentorshipSchema = new Schema<IMentorship>(
  {
    mentor: { type: Schema.Types.ObjectId, ref: "User", required: true },
    mentee: { type: Schema.Types.ObjectId, ref: "User" },
    skill: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    sessionType: { type: String, enum: ["paid", "free"], default: "free" },
    price: { type: Number, default: 0 },
    durationMinutes: { type: Number, default: 60 },
    status: { type: String, enum: ["open", "booked", "completed", "cancelled"], default: "open" },
    scheduledAt: Date,
  },
  { timestamps: true }
);

mentorshipSchema.index({ skill: 1, status: 1 });
mentorshipSchema.index({ mentor: 1 });

export const Mentorship = model<IMentorship>("Mentorship", mentorshipSchema);
